import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { getStoredRefreshToken, setStoredRefreshToken, setStoredToken } from '@/lib/storage';
import { getDeviceSigninToken } from '@/lib/device-signin';

const TOKEN_KEY = '@panico_token';
const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';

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
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: storedRefresh, refresh_token: storedRefresh }),
      });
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
    const res = await fetch(`${API_URL}/auth/device-signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signinToken: deviceToken }),
    });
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

async function postPosition(token: string, payload: StationPositionPayload): Promise<Response> {
  return fetch(`${API_URL}/stations/me/position`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

/** Envio de posicao utilizavel em background task (sem redirect de sessao). */
export async function sendStationPosition(payload: StationPositionPayload): Promise<void> {
  let token = await readAccessToken();
  if (!token) {
    token = await refreshAccessToken();
  }
  if (!token) {
    throw new Error('Sessao expirada. Abra o app e faca login.');
  }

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
}
