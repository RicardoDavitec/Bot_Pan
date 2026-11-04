/** Módulo único de perfil do web (espelha `apps/backend/src/auth/profile.ts`). */
export type UserRole = 'TITULAR' | 'CONTATO' | 'CUIDADOR' | 'OPERADOR' | 'ADMIN_MASTER';
export type UserService = 'PANIC' | 'HEALTH' | 'BOTH';
export type AdminBranch = 'MASTER' | 'PANIC' | 'HEALTH' | 'BOTH';

export type ProfileUser = {
  role?: UserRole | string | null;
  service?: UserService | string | null;
  contact?: boolean | null;
};

export const ROLES_WITH_SERVICE: readonly UserRole[] = ['TITULAR', 'OPERADOR'];

export function roleHasService(role: string | null | undefined): boolean {
  return role === 'TITULAR' || role === 'OPERADOR';
}

export function isTitular(u: ProfileUser | null | undefined): boolean {
  return u?.role === 'TITULAR';
}

export function isContatoOnly(u: ProfileUser | null | undefined): boolean {
  return u?.role === 'CONTATO';
}

export function canBeContact(u: ProfileUser | null | undefined): boolean {
  return u?.contact === true || isContatoOnly(u);
}

export function isCuidador(u: ProfileUser | null | undefined): boolean {
  return u?.role === 'CUIDADOR';
}

export function isOperador(u: ProfileUser | null | undefined): boolean {
  return u?.role === 'OPERADOR';
}

export function isMaster(u: ProfileUser | null | undefined): boolean {
  return u?.role === 'ADMIN_MASTER';
}

/** Operador de qualquer ramo ou master (painel). */
export function isStaff(u: ProfileUser | null | undefined): boolean {
  return isOperador(u) || isMaster(u);
}

export function hasPanic(u: ProfileUser | null | undefined): boolean {
  if (!u || !roleHasService(u.role)) return false;
  return u.service === 'PANIC' || u.service === 'BOTH';
}

export function hasHealth(u: ProfileUser | null | undefined): boolean {
  if (!u || !roleHasService(u.role)) return false;
  return u.service === 'HEALTH' || u.service === 'BOTH';
}

export function canTriggerOwnAlert(u: ProfileUser | null | undefined): boolean {
  return isTitular(u);
}

/** Aba Saude: so titular. Espelha o APK. */
export function showsAlertHome(u: ProfileUser | null | undefined): boolean {
  return canTriggerOwnAlert(u);
}

/** Aba Alerta: contato ou cuidador (alertas HEALTH do titular). */
export function showsReceivedAlerts(u: ProfileUser | null | undefined): boolean {
  return canBeContact(u) || isCuidador(u);
}

/** Aba Apoio: contato ou quem tem convite pendente. */
export function showsSupportTab(u: ProfileUser | null | undefined, pendingInvites: number): boolean {
  return canBeContact(u) || pendingInvites > 0;
}

/** Aba Chat: titular, contato ou cuidador (F2.S109 — mesma API de salas do APK). */
export function showsChatTab(u: ProfileUser | null | undefined): boolean {
  return isTitular(u) || canBeContact(u) || isCuidador(u);
}

/** Perfil Contato sempre tem `contact`; os demais seguem a chave «Também é contato». */
export function contactForRole(role: string | null | undefined, requested: boolean | null | undefined): boolean {
  return role === 'CONTATO' || requested === true;
}

/** Ramo do painel: master ou `service` do operador. */
export function adminBranch(u: ProfileUser | null | undefined): AdminBranch | null {
  if (isMaster(u)) return 'MASTER';
  if (!isOperador(u)) return null;
  if (u?.service === 'BOTH' || u?.service === 'HEALTH') return u.service;
  return 'PANIC';
}

/** Escopo do titular (para filtro por ramo). */
export function titularService(u: ProfileUser | null | undefined): UserService {
  if (u?.service === 'BOTH' || u?.service === 'HEALTH') return u.service;
  return 'PANIC';
}

export function roleLabel(u: ProfileUser | null | undefined): string {
  switch (u?.role) {
    case 'TITULAR':
      return 'Titular';
    case 'CONTATO':
      return 'Contato';
    case 'CUIDADOR':
      return 'Cuidador';
    case 'OPERADOR':
      return 'Operador';
    case 'ADMIN_MASTER':
      return 'Master';
    default:
      return String(u?.role ?? '');
  }
}
