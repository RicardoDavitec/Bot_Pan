import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getAppBuildNumber, getAppVariant } from '@/lib/device-signin';
import { APP_DOWNLOAD_URL } from '@/lib/settings';

const LAST_CHECK_KEY = '@panico_app_update_last_check';
const CHECK_INTERVAL_MS = __DEV__ ? 60 * 1000 : 6 * 60 * 60 * 1000;

export type LatestAppRelease = {
  id: string;
  platform: string;
  variant: string;
  version: string;
  buildNumber: number;
  releaseNotes?: string | null;
  publishedAt?: string | null;
  minSupportedBuild?: number | null;
};

export type AppUpdateCheckResult =
  | { status: 'up_to_date'; localBuildNumber: number; latest: LatestAppRelease }
  | { status: 'update_available'; localBuildNumber: number; latest: LatestAppRelease }
  | { status: 'update_required'; localBuildNumber: number; latest: LatestAppRelease }
  | { status: 'skipped'; reason: 'platform' | 'no_local_build' | 'throttled' | 'network' };

function getApiBaseUrl(): string {
  const PROD = 'https://api-panico.franca.sp.gov.br';
  const configured = (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? PROD;
  return /localhost|127\.0\.0\.1/i.test(configured) ? PROD : configured;
}

async function fetchLatestRelease(): Promise<LatestAppRelease | null> {
  const platform = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';
  const variant = getAppVariant();
  const url = `${getApiBaseUrl()}/app-releases/latest?platform=${platform}&variant=${encodeURIComponent(variant)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Falha ao consultar versao (${response.status})`);
  }

  return response.json() as Promise<LatestAppRelease>;
}

async function shouldThrottle(force?: boolean): Promise<boolean> {
  if (force) return false;
  try {
    const raw = await AsyncStorage.getItem(LAST_CHECK_KEY);
    if (!raw) return false;
    const last = Number(raw);
    return Number.isFinite(last) && Date.now() - last < CHECK_INTERVAL_MS;
  } catch {
    return false;
  }
}

async function markChecked(): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
  } catch {
    // Ignora falha de persistencia.
  }
}

export async function checkAppUpdate(options?: { force?: boolean }): Promise<AppUpdateCheckResult> {
  if (Platform.OS !== 'android') {
    return { status: 'skipped', reason: 'platform' };
  }

  const localBuildNumber = getAppBuildNumber();
  if (!localBuildNumber) {
    return { status: 'skipped', reason: 'no_local_build' };
  }

  if (await shouldThrottle(options?.force)) {
    return { status: 'skipped', reason: 'throttled' };
  }

  try {
    const latest = await fetchLatestRelease();

    if (latest?.minSupportedBuild && localBuildNumber < latest.minSupportedBuild) {
      return { status: 'update_required', localBuildNumber, latest };
    }

    await markChecked();

    if (!latest) {
      return { status: 'up_to_date', localBuildNumber, latest: { id: '', platform: 'ANDROID', variant: getAppVariant(), version: '', buildNumber: localBuildNumber } };
    }

    if (latest.buildNumber > localBuildNumber) {
      return { status: 'update_available', localBuildNumber, latest };
    }

    return { status: 'up_to_date', localBuildNumber, latest };
  } catch {
    return { status: 'skipped', reason: 'network' };
  }
}

export function getAppDownloadUrl(): string {
  return APP_DOWNLOAD_URL;
}
