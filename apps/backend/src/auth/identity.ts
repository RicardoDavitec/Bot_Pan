import { BadRequestException } from '@nestjs/common';
import { normalizePhoneDigits } from '../common/phone.util';
import { normalizeCpf, normalizeEmail } from './auth-credentials.util';

/** S3.P3 (SUG-012): normaliza e-mail opcional (vazio vira null). */
export function optionalEmail(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  return value ? normalizeEmail(value) : null;
}

/** S3.P3: normaliza CPF opcional (vazio vira null). */
export function optionalCpf(raw: string | null | undefined): string | null {
  const digits = raw ? normalizeCpf(raw) : '';
  return digits ? digits : null;
}

/**
 * Identificacao minima: TITULAR exige CPF (cruzamento SIGS, CHECK user_titular_cpf_ck);
 * todos exigem e-mail ou telefone (CHECK user_email_or_phone_ck).
 */
export function assertMinimumIdentity(u: {
  role: string;
  email: string | null;
  cpf: string | null;
  phone: string | null | undefined;
}): void {
  if (u.role === 'TITULAR' && !u.cpf) {
    throw new BadRequestException('CPF é obrigatório para o titular.');
  }
  if (!u.email && !u.phone) {
    throw new BadRequestException('Informe e-mail ou telefone celular.');
  }
}

export type LoginLookup =
  | { by: 'email'; email: string }
  | { by: 'cpf-or-phone'; cpf: string; phone: string }
  | { by: 'phone'; phone: string }
  | { by: 'invalid' };

/** Login/recuperacao: e-mail, CPF (11 digitos) ou telefone (10-11 digitos, so se unico). */
export function parseLoginIdentifier(raw: string): LoginLookup {
  const value = raw.trim();
  if (value.includes('@')) return { by: 'email', email: normalizeEmail(value) };
  const digits = value.replace(/\D/g, '');
  if (digits.length === 11) return { by: 'cpf-or-phone', cpf: digits, phone: normalizePhoneDigits(digits) };
  if (digits.length >= 10 && digits.length <= 13) return { by: 'phone', phone: normalizePhoneDigits(digits) };
  return { by: 'invalid' };
}

type UserFinder = {
  user: {
    findFirst: (args: any) => Promise<any>;
    findUnique: (args: any) => Promise<any>;
    findMany: (args: any) => Promise<any[]>;
  };
};

/** Resolve o usuario do identificador; telefone compartilhado (mais de uma conta) nao autentica. */
export async function findUserByLoginIdentifier<T = any>(
  prisma: UserFinder,
  raw: string,
  select?: Record<string, boolean>,
): Promise<T | null> {
  const lookup = parseLoginIdentifier(raw);
  const opts = select ? { select } : {};
  if (lookup.by === 'invalid') return null;
  if (lookup.by === 'email') {
    const exact = await prisma.user.findUnique({ where: { email: lookup.email }, ...opts });
    if (exact) return exact;
    return prisma.user.findFirst({ where: { email: { equals: lookup.email, mode: 'insensitive' } }, ...opts });
  }
  if (lookup.by === 'cpf-or-phone') {
    const byCpf = await prisma.user.findUnique({ where: { cpf: lookup.cpf }, ...opts });
    if (byCpf) return byCpf;
  }
  const byPhone = await prisma.user.findMany({ where: { phone: lookup.phone }, take: 2, ...opts });
  return byPhone.length === 1 ? byPhone[0] : null;
}
