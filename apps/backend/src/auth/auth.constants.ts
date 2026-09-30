export const USER_ROLES = ['TITULAR', 'CONTATO', 'CUIDADOR', 'OPERADOR', 'ADMIN_MASTER'] as const;

export type UserRole = (typeof USER_ROLES)[number];

/** Perfis que o cadastro público pode pedir (web «Solicitar cadastro» e APK). */
export const PUBLIC_SIGNUP_ROLES = ['TITULAR', 'CONTATO', 'CUIDADOR'] as const;

export const ACCOUNT_STATUSES = ['PENDING', 'ACTIVE', 'REJECTED', 'INACTIVE'] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const USER_SERVICES = ['PANIC', 'HEALTH', 'BOTH'] as const;

export type UserService = (typeof USER_SERVICES)[number];

/** `service` só existe para estes perfis (CHECK user_role_service_ck). */
export const ROLES_WITH_SERVICE: readonly UserRole[] = ['TITULAR', 'OPERADOR'];

export function roleHasService(role: UserRole | string): boolean {
  return (ROLES_WITH_SERVICE as readonly string[]).includes(role);
}

export function serviceRequiresSigs(service?: string | null): boolean {
  return service === 'HEALTH' || service === 'BOTH';
}

export function normalizeSigsMatricula(raw?: string | null): string {
  return (raw ?? '').replace(/\D/g, '');
}

export function patientServiceForSos(service?: string | null): 'PANIC' | 'HEALTH' | 'BOTH' {
  if (service === 'HEALTH' || service === 'BOTH') return service;
  return 'PANIC';
}

export function clampEventTypeToService(
  service: string | null | undefined,
  hinted: 'PANIC' | 'HEALTH',
): 'PANIC' | 'HEALTH' {
  if (service === 'BOTH') return hinted;
  if (service === 'HEALTH') return 'HEALTH';
  return 'PANIC';
}
