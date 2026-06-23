import * as Application from 'expo-application';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEVICE_SIGNIN_TOKEN_KEY = 'panico_device_signin_token';
const DEVICE_INSTALLATION_ID_KEY = 'panico_device_installation_id';

async function readSecureValue(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeSecureValue(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value);
}

async function deleteSecureValue(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {}
}

function generateInstallationId(): string {
  const random = Math.random().toString(36).slice(2);
  return `inst_${Date.now()}_${random}`;
}

export async function getDeviceSigninToken(): Promise<string | null> {
  return readSecureValue(DEVICE_SIGNIN_TOKEN_KEY);
}

export async function setDeviceSigninToken(token: string | null): Promise<void> {
  if (token) {
    await writeSecureValue(DEVICE_SIGNIN_TOKEN_KEY, token);
    return;
  }
  await deleteSecureValue(DEVICE_SIGNIN_TOKEN_KEY);
}

export async function clearDeviceSigninToken(): Promise<void> {
  await deleteSecureValue(DEVICE_SIGNIN_TOKEN_KEY);
}

async function getOrCreateInstallationId(): Promise<string> {
  const existing = await readSecureValue(DEVICE_INSTALLATION_ID_KEY);
  if (existing) return existing;

  const created = generateInstallationId();
  await writeSecureValue(DEVICE_INSTALLATION_ID_KEY, created);
  return created;
}

async function getStableDeviceBaseId(): Promise<string> {
  try {
    if (Platform.OS === 'android') {
      const androidId = Application.getAndroidId();
      if (androidId) return `android-id:${androidId}`;
    }

    if (Platform.OS === 'ios') {
      const iosVendorId = await Application.getIosIdForVendorAsync();
      if (iosVendorId) return `ios-idfv:${iosVendorId}`;
    }
  } catch {
    // fallback abaixo
  }

  const installationId = await getOrCreateInstallationId();
  return `install:${installationId}`;
}

export async function buildDeviceIdentifier(userId: string): Promise<string> {
  const baseId = await getStableDeviceBaseId();
  return `${Platform.OS}:${baseId}:${userId}`;
}

export function getDevicePlatform(): 'android' | 'ios' | 'web' {
  if (Platform.OS === 'android') return 'android';
  if (Platform.OS === 'ios') return 'ios';
  return 'web';
}

export function getAppVersion(): string | undefined {
  return Constants.expoConfig?.version;
}

export function getAppBuildNumber(): number | undefined {
  const androidCode = Constants.expoConfig?.android?.versionCode;
  if (typeof androidCode === 'number') return androidCode;

  const iosBuild = Constants.expoConfig?.ios?.buildNumber;
  if (iosBuild) {
    const parsed = Number.parseInt(String(iosBuild), 10);
    if (Number.isFinite(parsed)) return parsed;
  }

  return undefined;
}

export function getAppVariant(): string {
  const variant = Constants.expoConfig?.extra?.appVariant;
  return typeof variant === 'string' && variant.trim() ? variant : 'vitaguard';
}

export function getDeviceName(): string | undefined {
  return (Constants as unknown as { deviceName?: string }).deviceName;
}
