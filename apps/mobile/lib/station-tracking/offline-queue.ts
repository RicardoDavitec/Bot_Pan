import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StationPositionPayload } from './send-position';

const OFFLINE_QUEUE_KEY = '@station_gps_offline_queue';

export type QueuedStationPosition = StationPositionPayload & {
  attempts: number;
  queuedAt: string;
};

export async function loadOfflineQueue(): Promise<QueuedStationPosition[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedStationPosition[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveOfflineQueue(queue: QueuedStationPosition[]): Promise<void> {
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

export async function enqueueOfflinePosition(
  payload: StationPositionPayload,
  maxItems: number,
): Promise<void> {
  const queue = await loadOfflineQueue();
  queue.push({
    ...payload,
    attempts: 0,
    queuedAt: new Date().toISOString(),
  });
  const trimmed = queue.slice(-Math.max(10, maxItems));
  await saveOfflineQueue(trimmed);
}

export async function drainOfflineQueue(
  sender: (payload: StationPositionPayload) => Promise<void>,
  maxItems: number,
): Promise<number> {
  const queue = await loadOfflineQueue();
  if (!queue.length) return 0;

  const remaining: QueuedStationPosition[] = [];
  let sent = 0;

  for (const item of queue.slice(0, maxItems)) {
    try {
      await sender({
        latitude: item.latitude,
        longitude: item.longitude,
        accuracyM: item.accuracyM,
        capturedAt: item.capturedAt,
      });
      sent += 1;
    } catch {
      remaining.push({
        ...item,
        attempts: item.attempts + 1,
      });
    }
  }

  const untouched = queue.slice(maxItems);
  await saveOfflineQueue([...remaining, ...untouched]);
  return sent;
}

export async function flushOfflineQueueBatch(
  poster: (positions: StationPositionPayload[]) => Promise<void>,
  maxItems: number,
): Promise<number> {
  const queue = await loadOfflineQueue();
  if (queue.length < 2) return 0;

  const batch = queue.slice(0, Math.min(maxItems, 50));
  try {
    await poster(
      batch.map((item) => ({
        latitude: item.latitude,
        longitude: item.longitude,
        accuracyM: item.accuracyM,
        capturedAt: item.capturedAt,
      })),
    );
    await saveOfflineQueue(queue.slice(batch.length));
    return batch.length;
  } catch {
    return 0;
  }
}
