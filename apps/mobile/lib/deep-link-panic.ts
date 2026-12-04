import * as Linking from 'expo-linking';
import { panicEvents } from '@/lib/api';
import type { AlertData } from '@/contexts/AlertContext';
import { parsePanicEventIdFromUrl } from '@/lib/panic-alert-url';
import { toAlertData } from '@/lib/received-alert';

export { parsePanicEventIdFromUrl };

export async function resolveAlertFromDeepLink(url: string): Promise<AlertData | null> {
  const eventId = parsePanicEventIdFromUrl(url);
  if (!eventId) return null;

  try {
    const event = await panicEvents.getReceived(eventId);
    return toAlertData(event);
  } catch {
    return { eventId, ownerName: 'Pessoa' };
  }
}

export async function getInitialPanicDeepLink(): Promise<string | null> {
  const url = await Linking.getInitialURL();
  if (!url || !parsePanicEventIdFromUrl(url)) return null;
  return url;
}

export function setupPanicDeepLinkListener(onUrl: (url: string) => void): () => void {
  const subscription = Linking.addEventListener('url', ({ url }) => {
    if (parsePanicEventIdFromUrl(url)) onUrl(url);
  });
  return () => subscription.remove();
}
