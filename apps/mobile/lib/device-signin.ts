import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEVICE_SIGNIN_TOKEN_KEY = '@panico_device_signin_token';
const DEVICE_INSTALLATION_ID_KEY = '@panico_device_installation_id';

function generateInstallationId(): string {
  const random = Math.random().toString(36).slice(2);
  return `inst_${Date.now()}_${random}`;
}

export async function getDeviceSigninToken(): Promise<string | null> {
  return SecureStore.getItemAsync(DEVICE_SIGNIN_TOKEN_KEY);
}

export async function setDeviceSigninToken(token: string | null): Promise<void> {
  if (token) {
    await SecureStore.setItemAsync(DEVICE_SIGNIN_TOKEN_KEY, token);
    return;
  }
  await SecureStore.deleteItemAsync(DEVICE_SIGNIN_TOKEN_KEY);
}

export async function clearDeviceSigninToken(): Promise<void> {
  await SecureStore.deleteItemAsync(DEVICE_SIGNIN_TOKEN_KEY);
}

async function getOrCreateInstallationId(): Promise<string> {
  const existing = await SecureStore.getItemAsync(DEVICE_INSTALLATION_ID_KEY);
  if (existing) return existing;

  const created = generateInstallationId();
  await SecureStore.setItemAsync(DEVICE_INSTALLATION_ID_KEY, created);
  return created;
}

export async function buildDeviceIdentifier(userId: string): Promise<string> {
  const installationId = await getOrCreateInstallationId();
  return `${Platform.OS}:${installationId}:${userId}`;
}

export function getDevicePlatform(): 'android' | 'ios' | 'web' {
  if (Platform.OS === 'android') return 'android';
  if (Platform.OS === 'ios') return 'ios';
  return 'web';
}

export function getAppVersion(): string | undefined {
  return Constants.expoConfig?.version;
}

export function getDeviceName(): string | undefined {
  return (Constants as unknown as { deviceName?: string }).deviceName;
}
