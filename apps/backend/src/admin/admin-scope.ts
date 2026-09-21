export type AdminBranch = 'MASTER' | 'PANIC' | 'HEALTH' | 'BOTH';

export type ScopedUser = {
  role: string;
  supportOnly?: boolean | null;
  service?: string | null;
};

export function getAdminBranch(user: ScopedUser | null | undefined): AdminBranch | null {
  if (!user) return null;
  if (user.role === 'ADMIN_MASTER') return 'MASTER';
  if (user.role !== 'ADMIN') return null;
  if (user.service === 'BOTH') return 'BOTH';
  if (user.service === 'HEALTH') return 'HEALTH';
  if (user.service === 'PANIC') return 'PANIC';
  return user.supportOnly ? 'HEALTH' : 'PANIC';
}

export function resolveTitularBucket(user: ScopedUser): 'PANIC' | 'HEALTH' | 'BOTH' {
  if (user.service === 'BOTH') return 'BOTH';
  if (user.service === 'HEALTH' || user.supportOnly) return 'HEALTH';
  return 'PANIC';
}

/** Titular USER que o operador web pode gerenciar (CO1.P2). */
export function canActorManageTitular(actor: ScopedUser, target: ScopedUser): boolean {
  if (target.role !== 'USER') return false;
  if (actor.role === 'ADMIN_MASTER') return true;
  if (actor.role !== 'ADMIN') return false;

  const branch = getAdminBranch(actor);
  if (!branch || branch === 'MASTER') return true;

  const bucket = resolveTitularBucket(target);
  if (branch === 'BOTH') return true;
  if (bucket === 'BOTH') return false;
  return branch === bucket;
}

export function canActorManageCaregivers(actor: ScopedUser): boolean {
  if (actor.role === 'ADMIN_MASTER') return true;
  const branch = getAdminBranch(actor);
  return branch === 'HEALTH' || branch === 'BOTH';
}

export function canActorAccessGlobalConfig(actor: ScopedUser): boolean {
  return actor.role === 'ADMIN_MASTER';
}
