export type TitularService = 'PANIC' | 'HEALTH' | 'BOTH';

export type UserProfileOption =
  | 'USER_PANIC'
  | 'USER_HEALTH'
  | 'USER_BOTH'
  | 'ADMIN_PANICO'
  | 'ADMIN_HEALTH'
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
    return { role: 'ADMIN', supportOnly: true, service: 'HEALTH' };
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
    if (user.service === 'HEALTH' || user.supportOnly) return 'ADMIN_HEALTH';
    return 'ADMIN_PANICO';
  }
  if (user.service === 'HEALTH') return 'USER_HEALTH';
  if (user.service === 'BOTH') return 'USER_BOTH';
  return 'USER_PANIC';
}

export const TITULAR_PROFILE_OPTIONS: Array<{ value: UserProfileOption; label: string }> = [
  { value: 'USER_PANIC', label: 'Usuário pânico' },
  { value: 'USER_HEALTH', label: 'Usuário saúde' },
  { value: 'USER_BOTH', label: 'Usuário pânico & saúde' },
  { value: 'ADMIN_PANICO', label: 'Admin Pânico' },
  { value: 'ADMIN_HEALTH', label: 'Admin Saúde' },
  { value: 'ADMIN_MASTER', label: 'Admin MASTER' },
];
