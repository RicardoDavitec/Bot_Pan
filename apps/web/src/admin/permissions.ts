import type { AuthUser } from '../auth/types';
import {
  adminBranch,
  isContatoOnly,
  isCuidador,
  isMaster,
  isOperador,
  isStaff,
  isTitular,
  titularService,
  type AdminBranch,
  type UserRole,
  type UserService,
} from '../lib/profile';

export type { AdminBranch };

export type ManagedUser = {
  id: string;
  role: UserRole;
  service?: UserService | null;
  contact?: boolean;
};

export function getAdminBranch(
  user: { role?: string | null; service?: string | null } | null | undefined,
): AdminBranch | null {
  return adminBranch(user);
}

export function getUserFunctionLabel(user: { service?: string | null }): 'PANIC' | 'HEALTH' {
  return user.service === 'HEALTH' ? 'HEALTH' : 'PANIC';
}

export function canManageAdmins(actor: AuthUser | null | undefined): boolean {
  return isMaster(actor);
}

export function canAccessGlobalConfig(actor: AuthUser | null | undefined): boolean {
  return isMaster(actor);
}

/** Upload/gestão de releases (API: OPERADOR + ADMIN_MASTER); independente de portal.full. */
export function canAccessAppReleasesAdmin(actor: AuthUser | null | undefined): boolean {
  return isMaster(actor) || isOperador(actor);
}

export function canAccessCaregiversAdmin(actor: AuthUser | null | undefined): boolean {
  const branch = adminBranch(actor);
  return branch === 'MASTER' || branch === 'HEALTH' || branch === 'BOTH';
}

export function canAccessSamuChatWeb(actor: AuthUser | null | undefined): boolean {
  return isStaff(actor);
}

/** Mesma regra de `canActorManageTitular` no backend (`admin-scope.ts`). */
export function canEditManagedUser(actor: AuthUser | null | undefined, target: ManagedUser): boolean {
  if (isMaster(actor)) return true;
  if (!isOperador(actor)) return false;
  if (isStaff(target)) return false;
  if (isContatoOnly(target) || isCuidador(target)) return true;
  if (!isTitular(target)) return false;

  const branch = adminBranch(actor);
  if (branch === 'BOTH') return true;
  const bucket = titularService(target);
  if (bucket === 'BOTH') return false;
  return branch === bucket;
}
