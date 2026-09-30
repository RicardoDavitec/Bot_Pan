/** Dias de validade da senha; vazio ou 0 desliga a rotação periódica. */
export function passwordMaxAgeDays(): number {
  const days = Number(process.env.PASSWORD_MAX_AGE_DAYS);
  return Number.isFinite(days) && days > 0 ? days : 0;
}

/** Senha vencida pela rotação. Sem `passwordChangedAt` (legado) não força a troca. */
export function isPasswordExpired(passwordChangedAt: Date | null | undefined, now = new Date()): boolean {
  const days = passwordMaxAgeDays();
  if (!days || !passwordChangedAt) return false;
  return now.getTime() - new Date(passwordChangedAt).getTime() > days * 24 * 60 * 60 * 1000;
}

export function requiresPasswordChange(user: {
  mustChangePassword?: boolean | null;
  passwordChangedAt?: Date | null;
}): boolean {
  return Boolean(user.mustChangePassword) || isPasswordExpired(user.passwordChangedAt);
}

export const PASSWORD_CHANGE_REQUIRED = 'PASSWORD_CHANGE_REQUIRED';

/** Rotas liberadas enquanto a troca está pendente. */
const ALLOWED_WHILE_PENDING: ReadonlyArray<[string, RegExp]> = [
  ['POST', /\/auth\/change-password\/?$/],
  ['POST', /\/auth\/logout\/?$/],
  ['GET', /\/auth\/me\/?$/],
  ['GET', /\/auth\/client-info\/?$/],
];

export function isAllowedWhilePasswordChangePending(method: string, path: string): boolean {
  const clean = path.split('?')[0];
  return ALLOWED_WHILE_PENDING.some(([m, re]) => m === method.toUpperCase() && re.test(clean));
}
