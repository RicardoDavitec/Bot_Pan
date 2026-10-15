import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { AppState, type AppStateStatus } from 'react-native';
import { fetchWithRetry, isLikelyNetworkError } from '@/lib/fetch-with-timeout';
import { registerOfflineDrainHandler } from '@/lib/network-connectivity';
import { getStoredRefreshToken, setStoredRefreshToken, setStoredToken } from '@/lib/storage';
import { getDeviceSigninToken } from '@/lib/device-signin';
import {
  drainSubEventQueue,
  enqueueSubEvent,
  type SubEventPayload,
} from './offline-queue';

const TOKEN_KEY = '@panico_token';
const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';
const REQUEST_TIMEOUT_MS = 15_000;

const configuredApiUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? PROD_API_URL;
const API_URL = /localhost|127\.0\.0\.1/i.test(configuredApiUrl)
  ? PROD_API_URL
  : configuredApiUrl;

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

async function postSubEvent(token: string, eventId: string, payload: SubEventPayload): Promise<Response> {
  return fetchWithRetry(`${API_URL}/panic-events/${eventId}/sub-event`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  }, { timeoutMs: REQUEST_TIMEOUT_MS });
}

export async function drainPanicSubEventQueue(eventId?: string): Promise<number> {
  return drainSubEventQueue(async (id, payload) => {
    await sendPanicSubEvent(id, payload, { fromDrain: true });
  }, eventId);
}

function scheduleOfflineDrain(eventId?: string) {
  if (drainScheduled) return;
  drainScheduled = true;
  setTimeout(() => {
    drainScheduled = false;
    void drainPanicSubEventQueue(eventId);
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

export async function sendPanicSubEvent(
  eventId: string,
  payload: SubEventPayload,
  options?: { fromDrain?: boolean },
): Promise<void> {
  const body: SubEventPayload = { ...payload, source: options?.fromDrain ? 'OFFLINE_SYNC' : 'LIVE' };
  try {
    let token = await resolveToken();
    let res = await postSubEvent(token, eventId, body);
    if (res.status === 401) {
      const renewed = await refreshAccessToken();
      if (renewed) {
        res = await postSubEvent(renewed, eventId, body);
      }
    }

    if (!res.ok) {
      const err = (await res.json().catch(() => ({ message: res.statusText }))) as { message?: string };
      throw new Error(err.message || `Erro HTTP ${res.status}`);
    }

    if (!options?.fromDrain) {
      scheduleOfflineDrain(eventId);
    }
  } catch (error) {
    if (!options?.fromDrain && isLikelyNetworkError(error)) {
      await enqueueSubEvent(eventId, payload);
    }
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function warmPanicTrackingTransport(eventId?: string): Promise<void> {
  scheduleOfflineDrain(eventId);
}

export type { SubEventPayload };
