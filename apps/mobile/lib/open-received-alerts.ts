import AsyncStorage from '@react-native-async-storage/async-storage';
import { panicEvents } from '@/lib/api';
import type { AlertData } from '@/contexts/AlertContext';
import { isOpenReceivedEvent, toAlertData } from '@/lib/received-alert';

const HANDLED_ALERTS_KEY = '@panico_handled_alert_ids';
/** Poll so dispara alarme para eventos OPEN recentes (evita reabrir alertas de teste antigos). */
const POLL_MAX_ALERT_AGE_MS = 30 * 60 * 1000;

const sessionAlertedIds = new Set<string>();
let handledIdsCache: Set<string> | null = null;

async function getHandledIds(): Promise<Set<string>> {
  if (handledIdsCache) return handledIdsCache;
  try {
    const raw = await AsyncStorage.getItem(HANDLED_ALERTS_KEY);
    handledIdsCache = new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    handledIdsCache = new Set();
  }
  return handledIdsCache;
}

export async function markAlertHandled(eventId: string): Promise<void> {
  markAlertHandledSync(eventId);
  try {
    await AsyncStorage.setItem(HANDLED_ALERTS_KEY, JSON.stringify([...handledIdsCache ?? new Set()]));
  } catch {
    // Falha ao persistir nao deve bloquear fechamento do modal.
  }
}

/** Atualiza cache em memoria imediatamente (antes do AsyncStorage). */
export function markAlertHandledSync(eventId: string): void {
  sessionAlertedIds.add(eventId);
  if (!handledIdsCache) {
    handledIdsCache = new Set();
  }
  handledIdsCache.add(eventId);
}

export async function isAlertHandled(eventId: string): Promise<boolean> {
  const ids = await getHandledIds();
  return ids.has(eventId);
}

export function rememberAlertedEvent(eventId: string): void {
  sessionAlertedIds.add(eventId);
}

/** Retorna alerta OPEN recente ainda nao tratado (poll em background). */
export async function findNextUnalertedOpenEvent(): Promise<AlertData | null> {
  const [received, handled] = await Promise.all([panicEvents.received(), getHandledIds()]);
  const now = Date.now();

  const next = received
    .filter((event) => isOpenReceivedEvent(event.status))
    .filter((event) => !handled.has(event.id))
    .filter((event) => !sessionAlertedIds.has(event.id))
    .filter((event) => now - new Date(event.capturedAt).getTime() <= POLL_MAX_ALERT_AGE_MS)
    .sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime())[0];

  if (!next) return null;
  if (handled.has(next.id)) return null;

  sessionAlertedIds.add(next.id);
  return toAlertData(next);
}
