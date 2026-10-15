import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUB_EVENT_QUEUE_KEY } from './constants';

export type SubEventPayload = {
  latitude: number;
  longitude: number;
  accuracyM: number;
  capturedAt: string;
  addressStreet?: string;
  addressNeighborhood?: string;
  addressCity?: string;
  addressState?: string;
  /** S4.P4: LIVE ou OFFLINE_SYNC (fila); o servidor nao move a posicao corrente para ponto atrasado. */
  source?: 'LIVE' | 'OFFLINE_SYNC' | 'MANUAL';
};

export type QueuedSubEvent = {
  eventId: string;
  payload: SubEventPayload;
  attempts: number;
  queuedAt: string;
};

export async function loadSubEventQueue(): Promise<QueuedSubEvent[]> {
  try {
    const raw = await AsyncStorage.getItem(SUB_EVENT_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedSubEvent[] | { eventId: string; payload: SubEventPayload }[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      eventId: item.eventId,
      payload: item.payload,
      attempts: 'attempts' in item && typeof item.attempts === 'number' ? item.attempts : 0,
      queuedAt: 'queuedAt' in item && typeof item.queuedAt === 'string' ? item.queuedAt : new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

async function saveSubEventQueue(queue: QueuedSubEvent[]): Promise<void> {
  await AsyncStorage.setItem(SUB_EVENT_QUEUE_KEY, JSON.stringify(queue));
}

export async function enqueueSubEvent(eventId: string, payload: SubEventPayload): Promise<void> {
  const queue = await loadSubEventQueue();
  queue.push({
    eventId,
    payload,
    attempts: 0,
    queuedAt: new Date().toISOString(),
  });
  await saveSubEventQueue(queue.slice(-200));
}

export async function drainSubEventQueue(
  sender: (eventId: string, payload: SubEventPayload) => Promise<void>,
  eventId?: string,
): Promise<number> {
  const queue = await loadSubEventQueue();
  if (!queue.length) return 0;

  const remaining: QueuedSubEvent[] = [];
  let sent = 0;

  for (const item of queue) {
    if (eventId && item.eventId !== eventId) {
      remaining.push(item);
      continue;
    }
    try {
      await sender(item.eventId, item.payload);
      sent += 1;
    } catch {
      remaining.push({ ...item, attempts: item.attempts + 1 });
    }
  }

  if (remaining.length === 0) {
    await AsyncStorage.removeItem(SUB_EVENT_QUEUE_KEY);
  } else {
    await saveSubEventQueue(remaining);
  }

  return sent;
}

export async function getPendingSubEventCount(eventId?: string): Promise<number> {
  const queue = await loadSubEventQueue();
  if (!eventId) return queue.length;
  return queue.filter((item) => item.eventId === eventId).length;
}
