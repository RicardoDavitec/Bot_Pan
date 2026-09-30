import type { User } from '@/lib/api';
import { panicEvents, stations } from '@/lib/api';

/** Módulo único de perfil do APK (espelha `apps/backend/src/auth/profile.ts`). */
export type UserRole = 'TITULAR' | 'CONTATO' | 'CUIDADOR' | 'OPERADOR' | 'ADMIN_MASTER';
export type UserService = 'PANIC' | 'HEALTH' | 'BOTH';

type ProfileUser = Pick<User, 'role' | 'service' | 'contact'> | null | undefined;

function roleHasService(role: string | undefined): boolean {
  return role === 'TITULAR' || role === 'OPERADOR';
}

export function isTitular(user: ProfileUser): boolean {
  return user?.role === 'TITULAR';
}

export function isContatoOnly(user: ProfileUser): boolean {
  return user?.role === 'CONTATO';
}

export function canBeContact(user: ProfileUser): boolean {
  return user?.contact === true || isContatoOnly(user);
}

export function isCuidador(user: ProfileUser): boolean {
  return user?.role === 'CUIDADOR';
}

export function isOperador(user: ProfileUser): boolean {
  return user?.role === 'OPERADOR';
}

export function isMaster(user: ProfileUser): boolean {
  return user?.role === 'ADMIN_MASTER';
}

export function hasPanic(user: ProfileUser): boolean {
  if (!user || !roleHasService(user.role)) return false;
  return user.service === 'PANIC' || user.service === 'BOTH';
}

export function hasHealth(user: ProfileUser): boolean {
  if (!user || !roleHasService(user.role)) return false;
  return user.service === 'HEALTH' || user.service === 'BOTH';
}

/** Alerta próprio (pânico/saúde): só titular; tipo limitado por `service`. */
export function canTriggerOwnAlert(user: ProfileUser): boolean {
  return isTitular(user);
}

/** Aba do botão (pânico/saúde): só titular. */
export function showsAlertHome(user: ProfileUser): boolean {
  return canTriggerOwnAlert(user);
}

/** Aba «Alerta» (recebidos): só quem é contato. */
export function showsReceivedAlerts(user: ProfileUser): boolean {
  return canBeContact(user);
}

/** Aba «Quem eu apoio»: contato ou quem tem convite pendente para aceitar. */
export function showsSupportTab(user: ProfileUser, pendingInvites: number): boolean {
  return canBeContact(user) || pendingInvites > 0;
}

export type PostAuthRoute =
  | '/(caregiver)'
  | '/(caregiver)/alerts'
  | '/(station-tracker)'
  | '/(tabs)'
  | '/(tabs)/received';

export async function isStationTrackerUser(user: User | null | undefined): Promise<boolean> {
  if (isCuidador(user)) return false;
  try {
    await stations.me();
    return true;
  } catch {
    return false;
  }
}

async function hasOpenReceivedAlerts(): Promise<boolean> {
  try {
    const received = await panicEvents.received();
    return received.some((event) => event.status === 'OPEN');
  } catch {
    return false;
  }
}

export async function resolvePostAuthRoute(user: User | null | undefined): Promise<PostAuthRoute> {
  if (isCuidador(user)) {
    return (await hasOpenReceivedAlerts()) ? '/(caregiver)/alerts' : '/(caregiver)';
  }

  if (await isStationTrackerUser(user)) {
    return '/(station-tracker)';
  }

  if (isContatoOnly(user)) {
    return '/(tabs)/received';
  }

  return (await hasOpenReceivedAlerts()) ? '/(tabs)/received' : '/(tabs)';
}
