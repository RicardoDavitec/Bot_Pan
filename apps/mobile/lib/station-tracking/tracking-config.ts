import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { getStoredRefreshToken, setStoredRefreshToken, setStoredToken } from '@/lib/storage';
import { getDeviceSigninToken } from '@/lib/device-signin';

const TOKEN_KEY = '@panico_token';
const CONFIG_CACHE_KEY = '@station_gps_tracking_config';
const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';

const configuredApiUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? PROD_API_URL;
const API_URL = /localhost|127\.0\.0\.1/i.test(configuredApiUrl)
  ? PROD_API_URL
  : configuredApiUrl;

export type GpsTrackingConfig = {
  gpsTrackingEnabled: boolean;
  gpsSendIntervalSeconds: number;
  gpsMinDistanceMeters: number;
  gpsMaxAccuracyMeters: number;
  gpsGeofenceRadiusMeters: number;
  gpsStopMinDurationSeconds: number;
  gpsStopMaxSpeedKmh: number;
  gpsOfflineQueueMaxItems: number;
  gpsBackgroundTrackingEnabled: boolean;
  gpsSnapToRoadsEnabled: boolean;
};

const DEFAULT_CONFIG: GpsTrackingConfig = {
  gpsTrackingEnabled: true,
  gpsSendIntervalSeconds: 30,
  gpsMinDistanceMeters: 15,
  gpsMaxAccuracyMeters: 80,
  gpsGeofenceRadiusMeters: 120,
  gpsStopMinDurationSeconds: 120,
  gpsStopMaxSpeedKmh: 8,
  gpsOfflineQueueMaxItems: 200,
  gpsBackgroundTrackingEnabled: true,
  gpsSnapToRoadsEnabled: false,
};

let memoryCache: GpsTrackingConfig = DEFAULT_CONFIG;
let memoryCacheAt = 0;
const CACHE_TTL_MS = 5 * 60_000;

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

function normalizeConfig(raw: Partial<GpsTrackingConfig> | null | undefined): GpsTrackingConfig {
  return {
    gpsTrackingEnabled: raw?.gpsTrackingEnabled ?? DEFAULT_CONFIG.gpsTrackingEnabled,
    gpsSendIntervalSeconds: raw?.gpsSendIntervalSeconds ?? DEFAULT_CONFIG.gpsSendIntervalSeconds,
    gpsMinDistanceMeters: raw?.gpsMinDistanceMeters ?? DEFAULT_CONFIG.gpsMinDistanceMeters,
    gpsMaxAccuracyMeters: raw?.gpsMaxAccuracyMeters ?? DEFAULT_CONFIG.gpsMaxAccuracyMeters,
    gpsGeofenceRadiusMeters: raw?.gpsGeofenceRadiusMeters ?? DEFAULT_CONFIG.gpsGeofenceRadiusMeters,
    gpsStopMinDurationSeconds: raw?.gpsStopMinDurationSeconds ?? DEFAULT_CONFIG.gpsStopMinDurationSeconds,
    gpsStopMaxSpeedKmh: raw?.gpsStopMaxSpeedKmh ?? DEFAULT_CONFIG.gpsStopMaxSpeedKmh,
    gpsOfflineQueueMaxItems: raw?.gpsOfflineQueueMaxItems ?? DEFAULT_CONFIG.gpsOfflineQueueMaxItems,
    gpsBackgroundTrackingEnabled:
      raw?.gpsBackgroundTrackingEnabled ?? DEFAULT_CONFIG.gpsBackgroundTrackingEnabled,
    gpsSnapToRoadsEnabled: raw?.gpsSnapToRoadsEnabled ?? DEFAULT_CONFIG.gpsSnapToRoadsEnabled,
  };
}

async function loadCachedConfig(): Promise<GpsTrackingConfig | null> {
  try {
    const raw = await AsyncStorage.getItem(CONFIG_CACHE_KEY);
    if (!raw) return null;
    return normalizeConfig(JSON.parse(raw) as Partial<GpsTrackingConfig>);
  } catch {
    return null;
  }
}

async function saveCachedConfig(config: GpsTrackingConfig): Promise<void> {
  try {
    await AsyncStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(config));
  } catch {}
}

export function getCachedGpsTrackingConfig(): GpsTrackingConfig {
  return memoryCache;
}

export async function fetchGpsTrackingConfig(force = false): Promise<GpsTrackingConfig> {
  if (!force && Date.now() - memoryCacheAt < CACHE_TTL_MS) {
    return memoryCache;
  }

  const cached = await loadCachedConfig();
  if (cached && !force && Date.now() - memoryCacheAt < CACHE_TTL_MS) {
    memoryCache = cached;
    return cached;
  }

  let token = await readAccessToken();
  if (!token) token = await refreshAccessToken();

  if (!token) {
    memoryCache = cached ?? DEFAULT_CONFIG;
    memoryCacheAt = Date.now();
    return memoryCache;
  }

  try {
    const res = await fetch(`${API_URL}/stations/tracking-config`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const body = (await res.json()) as Partial<GpsTrackingConfig>;
    const normalized = normalizeConfig(body);
    memoryCache = normalized;
    memoryCacheAt = Date.now();
    await saveCachedConfig(normalized);
    return normalized;
  } catch {
    memoryCache = cached ?? DEFAULT_CONFIG;
    memoryCacheAt = Date.now();
    return memoryCache;
  }
}

export function getSendIntervalMs(config?: GpsTrackingConfig): number {
  const seconds = config?.gpsSendIntervalSeconds ?? memoryCache.gpsSendIntervalSeconds;
  return Math.max(10, seconds) * 1000;
}

function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const dLat = lat2 - lat1;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function shouldAcceptGpsSample(
  config: GpsTrackingConfig,
  sample: { latitude: number; longitude: number; accuracyM?: number },
  lastCoords?: { lat: number; lng: number } | null,
): { accept: boolean; reason?: string } {
  if (!config.gpsTrackingEnabled) {
    return { accept: false, reason: 'Rastreio GPS desabilitado' };
  }

  if (
    sample.accuracyM != null &&
    Number.isFinite(sample.accuracyM) &&
    sample.accuracyM > config.gpsMaxAccuracyMeters
  ) {
    return {
      accept: false,
      reason: `Acuracia ${Math.round(sample.accuracyM)}m acima do limite`,
    };
  }

  if (lastCoords && config.gpsMinDistanceMeters > 0) {
    const moved = distanceMeters(lastCoords, { lat: sample.latitude, lng: sample.longitude });
    if (moved < config.gpsMinDistanceMeters) {
      return {
        accept: false,
        reason: `Deslocamento ${Math.round(moved)}m abaixo do minimo`,
      };
    }
  }

  return { accept: true };
}
