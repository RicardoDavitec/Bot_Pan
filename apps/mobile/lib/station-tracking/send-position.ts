import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { AppState, type AppStateStatus } from 'react-native';
import { fetchWithRetry, isLikelyNetworkError } from '@/lib/fetch-with-timeout';
import { registerOfflineDrainHandler } from '@/lib/network-connectivity';
import { getStoredRefreshToken, setStoredRefreshToken, setStoredToken } from '@/lib/storage';
import { getDeviceSigninToken } from '@/lib/device-signin';
import {
  drainOfflineQueue,
  enqueueOfflinePosition,
  flushOfflineQueueBatch,
} from './offline-queue';
import { getCachedGpsTrackingConfig, fetchGpsTrackingConfig } from './tracking-config';

const TOKEN_KEY = '@panico_token';
const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';
const REQUEST_TIMEOUT_MS = 15_000;

const configuredApiUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? PROD_API_URL;
const API_URL = /localhost|127\.0\.0\.1/i.test(configuredApiUrl)
  ? PROD_API_URL
  : configuredApiUrl;

export type StationPositionPayload = {
  latitude: number;
  longitude: number;
  accuracyM?: number;
  capturedAt: string;
};

let drainScheduled = false;

async function readAccessToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const storedRefresh = await getStoredRefreshToken();
  if (storedRefresh) {
    try {
      const res = await fetchWithRetry(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: storedRefresh, refresh_token: storedRefresh }),
      }, { timeoutMs: REQUEST_TIMEOUT_MS });
      const data = (await res.json().catch(() => ({}))) as Record<string, string | undefined>;
      const access = data.access_token ?? data.accessToken;
      const refresh = data.refresh_token ?? data.refreshToken;
      if (res.ok && access) {
        await setStoredToken(access);
        if (refresh) await setStoredRefreshToken(refresh);
        return access;
      }
    } catch {}
  }

  try {
    const deviceToken = await getDeviceSigninToken();
    if (!deviceToken) return null;
    const res = await fetchWithRetry(`${API_URL}/auth/device-signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signinToken: deviceToken }),
    }, { timeoutMs: REQUEST_TIMEOUT_MS });
    const data = (await res.json().catch(() => ({}))) as Record<string, string | undefined>;
    const access = data.access_token ?? data.accessToken;
    const refresh = data.refresh_token ?? data.refreshToken;
    if (res.ok && access) {
      await setStoredToken(access);
      if (refresh) await setStoredRefreshToken(refresh);
      return access;
    }
  } catch {}

  return null;
}

async function resolveToken(): Promise<string> {
  let token = await readAccessToken();
  if (!token) token = await refreshAccessToken();
  if (!token) throw new Error('Sessao expirada. Abra o app e faca login.');
  return token;
}

async function postPosition(token: string, payload: StationPositionPayload): Promise<Response> {
  return fetchWithRetry(`${API_URL}/stations/me/position`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  }, { timeoutMs: REQUEST_TIMEOUT_MS });
}

async function postPositionsBatch(token: string, positions: StationPositionPayload[]): Promise<Response> {
  return fetchWithRetry(`${API_URL}/stations/me/positions/batch`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ positions }),
  }, { timeoutMs: REQUEST_TIMEOUT_MS });
}

export async function drainStationOfflineQueue(): Promise<void> {
  const config = getCachedGpsTrackingConfig();
  const maxItems = config.gpsOfflineQueueMaxItems;

  const batchSent = await flushOfflineQueueBatch(async (positions) => {
    let token = await resolveToken();
    let res = await postPositionsBatch(token, positions);
    if (res.status === 401) {
      const renewed = await refreshAccessToken();
      if (!renewed) throw new Error('Sessao expirada');
      token = renewed;
      res = await postPositionsBatch(token, positions);
    }
    if (!res.ok) {
      const err = (await res.json().catch(() => ({ message: res.statusText }))) as { message?: string };
      throw new Error(err.message || `Erro HTTP ${res.status}`);
    }
  }, maxItems);

  if (batchSent > 0) return;

  await drainOfflineQueue(async (payload) => {
    await sendStationPosition(payload, { fromDrain: true });
  }, maxItems);
}

function scheduleOfflineDrain() {
  if (drainScheduled) return;
  drainScheduled = true;
  setTimeout(() => {
    drainScheduled = false;
    void drainStationOfflineQueue();
  }, 1_500);
}

if (typeof AppState?.addEventListener === 'function') {
  AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') scheduleOfflineDrain();
  });
}

registerOfflineDrainHandler(() => {
  scheduleOfflineDrain();
});

/** Envio de posicao utilizavel em background task (sem redirect de sessao). */
export async function sendStationPosition(
  payload: StationPositionPayload,
  options?: { fromDrain?: boolean },
): Promise<void> {
  const config = getCachedGpsTrackingConfig();

  try {
    let token = await resolveToken();
    let res = await postPosition(token, payload);
    if (res.status === 401) {
      const renewed = await refreshAccessToken();
      if (renewed) {
        res = await postPosition(renewed, payload);
      }
    }

    if (!res.ok) {
      const err = (await res.json().catch(() => ({ message: res.statusText }))) as { message?: string };
      throw new Error(err.message || `Erro HTTP ${res.status}`);
    }

    if (!options?.fromDrain) {
      scheduleOfflineDrain();
    }
  } catch (error) {
    if (!options?.fromDrain && isLikelyNetworkError(error)) {
      await enqueueOfflinePosition(payload, config.gpsOfflineQueueMaxItems);
    }
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function warmStationTrackingTransport(): Promise<void> {
  await fetchGpsTrackingConfig(true);
  scheduleOfflineDrain();
}
