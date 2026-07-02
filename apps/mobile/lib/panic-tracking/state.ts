import AsyncStorage from '@react-native-async-storage/async-storage';
import { PANIC_TRACKING_STATE_KEY } from './constants';

export type PanicTrackingCoords = {
  lat: number;
  lng: number;
  accuracy?: number | null;
};

export type PanicTrackingState = {
  active: boolean;
  eventId?: string;
  startedAt?: string;
  lastSentAt?: string;
  lastCoords?: PanicTrackingCoords;
  lastError?: string | null;
  lastRejectReason?: string | null;
  lastRejectAt?: string | null;
  subEventsSent?: number;
};

const DEFAULT_STATE: PanicTrackingState = { active: false };

export async function getPanicTrackingState(): Promise<PanicTrackingState> {
  try {
    const raw = await AsyncStorage.getItem(PANIC_TRACKING_STATE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as PanicTrackingState;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function setPanicTrackingState(partial: Partial<PanicTrackingState>): Promise<PanicTrackingState> {
  const current = await getPanicTrackingState();
  const next: PanicTrackingState = { ...current, ...partial };
  await AsyncStorage.setItem(PANIC_TRACKING_STATE_KEY, JSON.stringify(next));
  return next;
}

export async function clearPanicTrackingState(): Promise<void> {
  await AsyncStorage.removeItem(PANIC_TRACKING_STATE_KEY);
}
