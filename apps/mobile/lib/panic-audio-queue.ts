import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, type AppStateStatus } from 'react-native';
import { updatePanicEventAudio } from '@/lib/api';
import { registerOfflineDrainHandler } from '@/lib/network-connectivity';

/**
 * S4.P5 (SUG-019): o alerta sai primeiro (JSON); o audio sobe depois. Se o envio falhar
 * (rede ruim), o arquivo entra nesta fila persistente e e reenviado quando a rede volta
 * ou o app fica ativo. Nunca bloqueia nem cancela o alerta.
 */
const QUEUE_KEY = '@panic_audio_upload_queue';
const MAX_ATTEMPTS = 8;
const MAX_ITEMS = 20;

export type QueuedAudio = {
  eventId: string;
  uri: string;
  name: string;
  type: string;
  attempts: number;
  queuedAt: string;
};

let draining = false;

async function load(): Promise<QueuedAudio[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    const parsed = raw ? (JSON.parse(raw) as QueuedAudio[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function save(queue: QueuedAudio[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_ITEMS)));
}

export async function enqueuePanicAudio(item: Omit<QueuedAudio, 'attempts' | 'queuedAt'>): Promise<void> {
  const queue = (await load()).filter((q) => q.eventId !== item.eventId);
  queue.push({ ...item, attempts: 0, queuedAt: new Date().toISOString() });
  await save(queue);
}

export async function drainPanicAudioQueue(): Promise<number> {
  if (draining) return 0;
  draining = true;
  let sent = 0;
  try {
    const queue = await load();
    const remaining: QueuedAudio[] = [];
    for (const item of queue) {
      try {
        await updatePanicEventAudio(item.eventId, { uri: item.uri, name: item.name, type: item.type });
        sent += 1;
      } catch (err) {
        const attempts = item.attempts + 1;
        if (attempts < MAX_ATTEMPTS) {
          remaining.push({ ...item, attempts });
        } else {
          console.warn(`Audio do evento ${item.eventId} descartado apos ${attempts} tentativas:`, err);
        }
      }
    }
    await save(remaining);
  } finally {
    draining = false;
  }
  return sent;
}

/** Envia agora; se falhar, enfileira para reenvio. */
export async function uploadPanicAudioOrQueue(item: Omit<QueuedAudio, 'attempts' | 'queuedAt'>): Promise<boolean> {
  try {
    await updatePanicEventAudio(item.eventId, { uri: item.uri, name: item.name, type: item.type });
    return true;
  } catch (err) {
    console.warn('Falha ao enviar audio; reenvio enfileirado:', err instanceof Error ? err.message : String(err));
    await enqueuePanicAudio(item);
    return false;
  }
}

if (typeof AppState?.addEventListener === 'function') {
  AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') void drainPanicAudioQueue();
  });
}

registerOfflineDrainHandler(() => {
  void drainPanicAudioQueue();
});
