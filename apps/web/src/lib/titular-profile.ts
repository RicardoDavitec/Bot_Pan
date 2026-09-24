export type TitularService = 'PANIC' | 'HEALTH' | 'BOTH';

import { operatorProfilesEnabled } from './operator-profiles';

export type UserProfileOption =
  | 'USER_PANIC'
  | 'USER_HEALTH'
  | 'USER_BOTH'
  | 'ADMIN_PANICO'
  | 'ADMIN_HEALTH'
  | 'ADMIN_BOTH'
  | 'ADMIN_MASTER';

export function serviceRequiresSigs(service?: string | null): boolean {
  return service === 'HEALTH' || service === 'BOTH';
}

export function profileToPayload(profile: UserProfileOption): {
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  supportOnly: boolean;
  service: TitularService;
} {
  if (profile === 'ADMIN_MASTER') {
    return { role: 'ADMIN_MASTER', supportOnly: false, service: 'PANIC' };
  }
  if (profile === 'ADMIN_HEALTH') {
    return { role: 'ADMIN', supportOnly: false, service: 'HEALTH' };
  }
  if (profile === 'ADMIN_BOTH') {
    return { role: 'ADMIN', supportOnly: false, service: 'BOTH' };
  }
  if (profile === 'ADMIN_PANICO') {
    return { role: 'ADMIN', supportOnly: false, service: 'PANIC' };
  }
  if (profile === 'USER_HEALTH') {
    return { role: 'USER', supportOnly: false, service: 'HEALTH' };
  }
  if (profile === 'USER_BOTH') {
    return { role: 'USER', supportOnly: false, service: 'BOTH' };
  }
  return { role: 'USER', supportOnly: false, service: 'PANIC' };
}

export function userToProfileOption(user: {
  role: string;
  service?: string | null;
  supportOnly?: boolean;
}): UserProfileOption {
  if (user.role === 'ADMIN_MASTER') return 'ADMIN_MASTER';
  if (user.role === 'ADMIN') {
    if (user.service === 'BOTH') return 'ADMIN_BOTH';
    if (user.service === 'HEALTH' || user.supportOnly) return 'ADMIN_HEALTH';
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
  { value: 'ADMIN_PANICO', label: adminProfileLabel('panic') },
  { value: 'ADMIN_HEALTH', label: adminProfileLabel('health') },
  { value: 'ADMIN_BOTH', label: adminProfileLabel('both') },
  { value: 'ADMIN_MASTER', label: adminProfileLabel('master') },
];

/** Perfis que o ator pode atribuir ao criar/editar usuário (CO1.P2). */
export function profileOptionsForActor(actor: {
  role: string;
  supportOnly?: boolean;
  service?: string;
} | null): Array<{ value: UserProfileOption; label: string }> {
  const all = TITULAR_PROFILE_OPTIONS;
  if (!actor) return [];
  if (actor.role === 'ADMIN_MASTER') return all;

  const branch =
    actor.service === 'BOTH'
      ? 'BOTH'
      : actor.service === 'HEALTH' || actor.supportOnly
        ? 'HEALTH'
        : 'PANIC';

  const allowed = new Set<UserProfileOption>(['USER_PANIC', 'USER_HEALTH', 'USER_BOTH']);
  if (branch === 'PANIC' || branch === 'BOTH') allowed.add('ADMIN_PANICO');
  if (branch === 'HEALTH' || branch === 'BOTH') allowed.add('ADMIN_HEALTH');
  if (branch === 'BOTH') allowed.add('ADMIN_BOTH');

  return all.filter((opt) => allowed.has(opt.value));
}

/** Perfis que o operador pode atribuir ao aprovar um cadastro pendente. */
export function approvalProfileOptionsForActor(actor: {
  role: string;
  supportOnly?: boolean;
  service?: string;
} | null): Array<{ value: UserProfileOption; label: string }> {
  if (!actor) return [];
  if (actor.role === 'ADMIN_MASTER') return TITULAR_PROFILE_OPTIONS;

  const branch =
    actor.service === 'BOTH'
      ? 'BOTH'
      : actor.service === 'HEALTH' || actor.supportOnly
        ? 'HEALTH'
        : actor.role === 'ADMIN'
          ? 'PANIC'
          : null;
  if (!branch) return [];

  const allowed = new Set<UserProfileOption>();
  if (branch === 'PANIC' || branch === 'BOTH') allowed.add('USER_PANIC');
  if (branch === 'HEALTH' || branch === 'BOTH') allowed.add('USER_HEALTH');
  if (branch === 'BOTH') allowed.add('USER_BOTH');

  return TITULAR_PROFILE_OPTIONS.filter((opt) => allowed.has(opt.value));
}
