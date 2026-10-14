import { randomInt } from 'crypto';

/** Código público do evento: AAMMDD + sequência do dia (4) + dígito, 11 caracteres. */

const PREFIX_RE = /^\d{6}$/;
const NUM_RE = /^\d{10}$/;

export function yymmddPrefix(at: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(at)
      .map((part) => [part.type, part.value]),
  );
  const prefix = `${parts.year ?? ''}${parts.month ?? ''}${parts.day ?? ''}`;
  if (!PREFIX_RE.test(prefix)) throw new Error(`prefixo invalido: ${prefix}`);
  return prefix;
}

export function checkDigit(num10: string): number {
  if (!NUM_RE.test(num10)) return 0;
  let sum = 0;
  let mult = 2;
  for (let index = 10; index >= 1; index -= 1) {
    sum += mult * Number(num10.charAt(index - 1));
    mult = mult <= 8 ? mult + 1 : 2;
  }
  let digit = 11 - (sum % 11);
  if (digit > 9) digit = 0;
  return digit;
}

export const MAX_DAILY_SEQ = 9999;

/**
 * Código de contingência (S1.P7): AAMMDD + `X` + 4 base36 aleatórios, 11 caracteres, sem dígito
 * verificador. Só quando a sequência do dia estoura ou colide: o socorro nunca é recusado.
 */
export function contingencyPublicCode(prefix: string): string {
  const suffix = randomInt(36 ** 4).toString(36).toUpperCase().padStart(4, '0');
  return `${prefix}X${suffix}`;
}

export function isContingencyCode(code: string | null | undefined): boolean {
  return typeof code === 'string' && /^\d{6}X[0-9A-Z]{4}$/.test(code);
}

export function composePublicCode(prefix: string, seq: number): string {
  const n = Math.min(9999, Math.max(1, Math.trunc(seq)));
  const num10 = `${prefix}${String(n).padStart(4, '0')}`;
  return `${num10}${checkDigit(num10)}`;
}
