import type { AuthUser } from '../auth/types';

export type AdminBranch = 'MASTER' | 'PANIC' | 'HEALTH';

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
    if (user.service === 'HEALTH') return 'HEALTH';
    if (user.service === 'PANIC') return 'PANIC';
    // fallback legado via supportOnly
    return user.supportOnly ? 'HEALTH' : 'PANIC';
  }
  return null;
}

export function getUserFunctionLabel(user: { supportOnly?: boolean; service?: string }): 'PANIC' | 'HEALTH' {
  if (user.service === 'HEALTH') return 'HEALTH';
  if (user.service === 'PANIC') return 'PANIC';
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
  const targetBranch =
    target.service === 'BOTH'
      ? actorBranch
      : target.service === 'HEALTH'
        ? 'HEALTH'
        : target.service === 'PANIC'
          ? 'PANIC'
          : target.supportOnly
            ? 'HEALTH'
            : 'PANIC';

  return actorBranch === targetBranch;
}
