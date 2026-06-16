import * as Linking from 'expo-linking';
import { panicEvents } from '@/lib/api';
import type { AlertData } from '@/contexts/AlertContext';
import { toAlertData } from '@/lib/received-alert';

const RECEIVED_PATH = /^\/?received\/([^/?#]+)/i;

export function parsePanicEventIdFromUrl(url: string): string | null {
  try {
    const parsed = Linking.parse(url);
    const path = parsed.path ?? '';
    const match = path.match(RECEIVED_PATH);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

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
