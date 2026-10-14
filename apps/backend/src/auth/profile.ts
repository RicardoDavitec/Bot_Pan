import { roleHasService, type UserRole, type UserService } from './auth.constants';

export type ProfileUser = {
  role: UserRole | string;
  service?: UserService | string | null;
  contact?: boolean | null;
  accountStatus?: string | null;
};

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

/** Operador de qualquer ramo ou master (painel web). */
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

/** Conta aprovada. Quem chama precisa selecionar `accountStatus` (ausente = não ativa). */
export function isActive(u: ProfileUser | null | undefined): boolean {
  return u?.accountStatus === 'ACTIVE';
}

/** Alerta próprio (pânico/saúde): só titular ATIVO; o tipo é limitado por `service`. */
export function canTriggerOwnAlert(u: ProfileUser | null | undefined): boolean {
  return isTitular(u) && isActive(u);
}

/** Normaliza `service` conforme o perfil (CHECK user_role_service_ck). */
export function serviceForRole(
  role: UserRole | string,
  service?: UserService | string | null,
): UserService | null {
  if (!roleHasService(role)) return null;
  if (service === 'HEALTH' || service === 'BOTH' || service === 'PANIC') return service;
  return 'PANIC';
}

/** Normaliza `contact` conforme o perfil (CHECK user_contato_contact_ck). */
export function contactForRole(role: UserRole | string, contact?: boolean | null): boolean {
  if (role === 'CONTATO') return true;
  return contact === true;
}
