import type { AuthUser } from '../auth/types';

export type AdminBranch = 'MASTER' | 'PANIC' | 'HEALTH';

export type ManagedUser = {
  id: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  supportOnly?: boolean;
};

export function getAdminBranch(user: { role: string; supportOnly?: boolean } | null | undefined): AdminBranch | null {
  if (!user) return null;
  if (user.role === 'ADMIN_MASTER') return 'MASTER';
  if (user.role === 'ADMIN') return user.supportOnly ? 'HEALTH' : 'PANIC';
  return null;
}

export function getUserFunctionLabel(user: { supportOnly?: boolean }): 'PANIC' | 'HEALTH' {
  return user.supportOnly ? 'HEALTH' : 'PANIC';
}

export function canManageAdmins(actor: AuthUser | null | undefined): boolean {
  return actor?.role === 'ADMIN_MASTER';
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

  const actorBranch = getAdminBranch(actor);
  const targetBranch = target.supportOnly ? 'HEALTH' : 'PANIC';

  return actorBranch === targetBranch;
}
