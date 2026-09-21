import type { AuthUser } from '../auth/types';

export type AdminBranch = 'MASTER' | 'PANIC' | 'HEALTH' | 'BOTH';

export type ManagedUser = {
  id: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  supportOnly?: boolean;
  service?: 'PANIC' | 'HEALTH' | 'BOTH';
};

export function getAdminBranch(user: { role: string; supportOnly?: boolean; service?: string } | null | undefined): AdminBranch | null {
  if (!user) return null;
  if (user.role === 'ADMIN_MASTER') return 'MASTER';
  if (user.role === 'ADMIN') {
    if (user.service === 'BOTH') return 'BOTH';
    if (user.service === 'HEALTH') return 'HEALTH';
    if (user.service === 'PANIC') return 'PANIC';
    return user.supportOnly ? 'HEALTH' : 'PANIC';
  }
  return null;
}

function resolveTitularBucket(user: ManagedUser): 'PANIC' | 'HEALTH' | 'BOTH' {
  if (user.service === 'BOTH') return 'BOTH';
  if (user.service === 'HEALTH' || user.supportOnly) return 'HEALTH';
  return 'PANIC';
}

export function getUserFunctionLabel(user: { supportOnly?: boolean; service?: string }): 'PANIC' | 'HEALTH' {
  if (user.service === 'HEALTH') return 'HEALTH';
  if (user.service === 'PANIC') return 'PANIC';
  return user.supportOnly ? 'HEALTH' : 'PANIC';
}

export function canManageAdmins(actor: AuthUser | null | undefined): boolean {
  return actor?.role === 'ADMIN_MASTER';
}

export function canAccessGlobalConfig(actor: AuthUser | null | undefined): boolean {
  return actor?.role === 'ADMIN_MASTER';
}

export function canAccessCaregiversAdmin(actor: AuthUser | null | undefined): boolean {
  if (!actor) return false;
  if (actor.role === 'ADMIN_MASTER') return true;
  const branch = getAdminBranch(actor);
  return branch === 'HEALTH' || branch === 'BOTH';
}

export function canAccessSamuChatWeb(actor: AuthUser | null | undefined): boolean {
  return actor?.role === 'ADMIN' || actor?.role === 'ADMIN_MASTER';
}

export function canEditManagedUser(actor: AuthUser | null | undefined, target: ManagedUser): boolean {
  if (!actor) return false;

  if (actor.role === 'ADMIN_MASTER') {
    return true;
  }

  if (actor.role !== 'ADMIN') {
    return false;
  }

  if (target.role === 'ADMIN' || target.role === 'ADMIN_MASTER') {
    return false;
  }

  if (target.role !== 'USER') {
    return false;
  }

  const actorBranch = getAdminBranch(actor);
  if (!actorBranch || actorBranch === 'MASTER') return true;

  const bucket = resolveTitularBucket(target);
  if (actorBranch === 'BOTH') return true;
  if (bucket === 'BOTH') return false;
  return actorBranch === bucket;
}
