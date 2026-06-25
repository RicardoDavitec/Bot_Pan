import type { User } from '@/lib/api';
import { panicEvents } from '@/lib/api';
import { isContactOnlyUser } from '@/lib/alert-poll-policy';

export type PostAuthRoute = '/(caregiver)' | '/(caregiver)/alerts' | '/(tabs)' | '/(tabs)/received';

export function isCaregiverUser(user: User | null | undefined): boolean {
  return user?.role === 'CUIDADOR';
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
