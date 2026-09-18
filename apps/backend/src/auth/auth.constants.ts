export const USER_ROLES = ['USER', 'ADMIN', 'ADMIN_MASTER', 'CUIDADOR'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ACCOUNT_STATUSES = ['PENDING', 'ACTIVE', 'REJECTED'] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const USER_SERVICES = ['PANIC', 'HEALTH', 'BOTH'] as const;

export type UserService = (typeof USER_SERVICES)[number];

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
