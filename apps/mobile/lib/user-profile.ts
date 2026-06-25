import type { User } from '@/lib/api';
import { panicEvents, stations } from '@/lib/api';
import { isContactOnlyUser } from '@/lib/alert-poll-policy';

export type PostAuthRoute =
  | '/(caregiver)'
  | '/(caregiver)/alerts'
  | '/(station-tracker)'
  | '/(tabs)'
  | '/(tabs)/received';

export function isCaregiverUser(user: User | null | undefined): boolean {
  return user?.role === 'CUIDADOR';
}

export async function isStationTrackerUser(user: User | null | undefined): Promise<boolean> {
  if (!user?.id || isCaregiverUser(user)) return false;
  try {
    await stations.me();
    return true;
  } catch {
    return false;
  }
}

export async function resolvePostAuthRoute(user: User | null | undefined): Promise<PostAuthRoute> {
  if (isCaregiverUser(user)) {
    try {
      const received = await panicEvents.received();
      const openAlerts = received.filter((event) => event.status === 'OPEN');
      if (openAlerts.length > 0) {
        return '/(caregiver)/alerts';
      }
    } catch {
      // Mantem rota padrao do cuidador se a lista falhar.
    }
    return '/(caregiver)';
  }

  if (await isStationTrackerUser(user)) {
    return '/(station-tracker)';
  }

  try {
    const received = await panicEvents.received();
    const openAlerts = received.filter((event) => event.status === 'OPEN');
    if (openAlerts.length > 0) {
      if (isContactOnlyUser(user)) {
        return '/(tabs)/received';
      }
      return '/(tabs)/received';
    }
  } catch {
    // Mantem rota padrao se a lista falhar.
  }

  return '/(tabs)';
}
