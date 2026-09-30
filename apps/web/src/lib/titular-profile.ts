export type TitularService = 'PANIC' | 'HEALTH' | 'BOTH';

import { operatorProfilesEnabled } from './operator-profiles';
import { adminBranch, isMaster, type UserRole, type UserService } from './profile';

export type UserProfileOption =
  | 'USER_PANIC'
  | 'USER_HEALTH'
  | 'USER_BOTH'
  | 'CONTATO'
  | 'CUIDADOR'
  | 'ADMIN_PANICO'
  | 'ADMIN_HEALTH'
  | 'ADMIN_BOTH'
  | 'ADMIN_MASTER';

export type ProfilePayload = {
  role: UserRole;
  service: UserService | null;
};

export function serviceRequiresSigs(service?: string | null): boolean {
  return service === 'HEALTH' || service === 'BOTH';
}

export function isStaffProfileOption(profile: UserProfileOption): boolean {
  return profile.startsWith('ADMIN');
}

export function profileToPayload(profile: UserProfileOption): ProfilePayload {
  switch (profile) {
    case 'ADMIN_MASTER':
      return { role: 'ADMIN_MASTER', service: null };
    case 'ADMIN_HEALTH':
      return { role: 'OPERADOR', service: 'HEALTH' };
    case 'ADMIN_BOTH':
      return { role: 'OPERADOR', service: 'BOTH' };
    case 'ADMIN_PANICO':
      return { role: 'OPERADOR', service: 'PANIC' };
    case 'CONTATO':
      return { role: 'CONTATO', service: null };
    case 'CUIDADOR':
      return { role: 'CUIDADOR', service: null };
    case 'USER_HEALTH':
      return { role: 'TITULAR', service: 'HEALTH' };
    case 'USER_BOTH':
      return { role: 'TITULAR', service: 'BOTH' };
    default:
      return { role: 'TITULAR', service: 'PANIC' };
  }
}

export function userToProfileOption(user: {
  role: string;
  service?: string | null;
}): UserProfileOption {
  if (user.role === 'ADMIN_MASTER') return 'ADMIN_MASTER';
  if (user.role === 'CONTATO') return 'CONTATO';
  if (user.role === 'CUIDADOR') return 'CUIDADOR';
  if (user.role === 'OPERADOR') {
    if (user.service === 'BOTH') return 'ADMIN_BOTH';
    if (user.service === 'HEALTH') return 'ADMIN_HEALTH';
    return 'ADMIN_PANICO';
  }
  if (user.service === 'HEALTH') return 'USER_HEALTH';
  if (user.service === 'BOTH') return 'USER_BOTH';
  return 'USER_PANIC';
}

function adminProfileLabel(base: 'panic' | 'health' | 'both' | 'master'): string {
  if (base === 'master') return 'Admin MASTER';
  if (!operatorProfilesEnabled()) {
    if (base === 'panic') return 'Admin Pânico';
    if (base === 'health') return 'Admin Saúde';
    return 'Admin pânico & saúde';
  }
  if (base === 'panic') return 'Operador pânico';
  if (base === 'health') return 'Operador saúde';
  return 'Operador pânico & saúde';
}

export const TITULAR_PROFILE_OPTIONS: Array<{ value: UserProfileOption; label: string }> = [
  { value: 'USER_PANIC', label: 'Usuário pânico' },
  { value: 'USER_HEALTH', label: 'Usuário saúde' },
  { value: 'USER_BOTH', label: 'Usuário pânico & saúde' },
  { value: 'CONTATO', label: 'Contato' },
  { value: 'CUIDADOR', label: 'Cuidador' },
  { value: 'ADMIN_PANICO', label: adminProfileLabel('panic') },
  { value: 'ADMIN_HEALTH', label: adminProfileLabel('health') },
  { value: 'ADMIN_BOTH', label: adminProfileLabel('both') },
  { value: 'ADMIN_MASTER', label: adminProfileLabel('master') },
];

type Actor = { role: string; service?: string | null } | null;

/** Perfis que o ator pode atribuir ao criar/editar usuário (CO1.P2). */
export function profileOptionsForActor(actor: Actor): Array<{ value: UserProfileOption; label: string }> {
  if (!actor) return [];
  if (isMaster(actor)) return TITULAR_PROFILE_OPTIONS;
  const branch = adminBranch(actor);
  if (!branch) return [];

  const allowed = new Set<UserProfileOption>(['USER_PANIC', 'USER_HEALTH', 'USER_BOTH', 'CONTATO', 'CUIDADOR']);
  if (branch === 'PANIC' || branch === 'BOTH') allowed.add('ADMIN_PANICO');
  if (branch === 'HEALTH' || branch === 'BOTH') allowed.add('ADMIN_HEALTH');
  if (branch === 'BOTH') allowed.add('ADMIN_BOTH');

  return TITULAR_PROFILE_OPTIONS.filter((opt) => allowed.has(opt.value));
}

/** Perfis que o operador pode atribuir ao aprovar um cadastro pendente. */
export function approvalProfileOptionsForActor(actor: Actor): Array<{ value: UserProfileOption; label: string }> {
  if (!actor) return [];
  if (isMaster(actor)) return TITULAR_PROFILE_OPTIONS;
  const branch = adminBranch(actor);
  if (!branch) return [];

  const allowed = new Set<UserProfileOption>(['CONTATO']);
  if (branch === 'PANIC' || branch === 'BOTH') allowed.add('USER_PANIC');
  if (branch === 'HEALTH' || branch === 'BOTH') {
    allowed.add('USER_HEALTH');
    allowed.add('CUIDADOR');
  }
  if (branch === 'BOTH') allowed.add('USER_BOTH');

  return TITULAR_PROFILE_OPTIONS.filter((opt) => allowed.has(opt.value));
}
