import AsyncStorage from '@react-native-async-storage/async-storage';
import { STATION_TRACKING_STATE_KEY } from './constants';

export type StationTrackingCoords = {
  lat: number;
  lng: number;
  accuracy?: number | null;
};

export type StationTrackingState = {
  active: boolean;
  stationName?: string;
  startedAt?: string;
  lastSentAt?: string;
  lastCoords?: StationTrackingCoords;
  lastError?: string | null;
  /** Ultima amostra GPS descartada (acuracia/distancia). */
  lastRejectReason?: string | null;
  lastRejectAt?: string | null;
};

const DEFAULT_STATE: StationTrackingState = { active: false };

export async function getTrackingState(): Promise<StationTrackingState> {
  try {
    const raw = await AsyncStorage.getItem(STATION_TRACKING_STATE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as StationTrackingState;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function setTrackingState(partial: Partial<StationTrackingState>): Promise<StationTrackingState> {
  const current = await getTrackingState();
  const next: StationTrackingState = { ...current, ...partial };
  await AsyncStorage.setItem(STATION_TRACKING_STATE_KEY, JSON.stringify(next));
  return next;
}

export async function clearTrackingState(): Promise<void> {
  await AsyncStorage.removeItem(STATION_TRACKING_STATE_KEY);
}
