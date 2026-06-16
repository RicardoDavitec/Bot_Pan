/** Normaliza email para busca/armazenamento consistente entre cadastro e login. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Mantém apenas dígitos do CPF. */
export function normalizeCpf(cpf: string): string {
  return cpf.replace(/\D/g, '');
}

/** Hash bcrypt valido para comparacao segura. */
export function isBcryptHash(hash: string | null | undefined): boolean {
  return typeof hash === 'string' && /^\$2[aby]\$\d{2}\$.{53}$/.test(hash);
}
