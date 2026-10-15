import AsyncStorage from '@react-native-async-storage/async-storage';

const DISGUISE_MODE_KEY = '@panico_disguise_mode';
const HEALTH_MODE_KEY = '@panico_health_mode';
const HEALTH_RISK_PROFILE_KEY = '@panico_health_risk_profile';
type Listener = (enabled: boolean) => void;
const listeners = new Set<Listener>();
type HealthModeListener = (enabled: boolean) => void;
const healthModeListeners = new Set<HealthModeListener>();
type HealthRiskProfile = 'LOW' | 'MEDIUM' | 'HIGH';
type HealthRiskListener = (profile: HealthRiskProfile) => void;
const healthRiskListeners = new Set<HealthRiskListener>();

const WEB_BASE_URL = process.env.EXPO_PUBLIC_WEB_URL || 'https://panico.franca.sp.gov.br';

export const APP_DOWNLOAD_URL = `${WEB_BASE_URL}/portal/app`;
export const PRIVACY_POLICY_URL = `${WEB_BASE_URL}/politicas/privacidade/`;
/** Versao dos termos aceitos no checkbox de login/cadastro; o backend grava consentAt/consentIp. */
export const TERMS_VERSION = '2026-10';
/** RN-014 (S4.P8): versao do termo especifico de gravacao de audio no alerta. */
export const AUDIO_CONSENT_VERSION = '2026-10-audio';
export const UNSUBSCRIBE_URL = `${WEB_BASE_URL}/politicas/exclusao-conta/`;
export const CSAE_STANDARDS_URL = `${WEB_BASE_URL}/politicas/csae/`;

export async function getDisguiseMode(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(DISGUISE_MODE_KEY);
    return value === '1';
  } catch {
    return false;
  }
}

export async function setDisguiseMode(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(DISGUISE_MODE_KEY, enabled ? '1' : '0');
  } catch {}
  listeners.forEach((fn) => {
    try {
      fn(enabled);
    } catch {}
  });
}

export function subscribeDisguiseMode(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function getHealthModeEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(HEALTH_MODE_KEY);
    return value === '1';
  } catch {
    return false;
  }
}

export async function setHealthModeEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(HEALTH_MODE_KEY, enabled ? '1' : '0');
  } catch {}
  healthModeListeners.forEach((fn) => {
    try {
      fn(enabled);
    } catch {}
  });
}

export function subscribeHealthMode(listener: HealthModeListener): () => void {
  healthModeListeners.add(listener);
  return () => healthModeListeners.delete(listener);
}

export async function getHealthRiskProfile(): Promise<HealthRiskProfile> {
  try {
    const value = await AsyncStorage.getItem(HEALTH_RISK_PROFILE_KEY);
    if (value === 'LOW' || value === 'MEDIUM' || value === 'HIGH') {
      return value;
    }
  } catch {}
  return 'HIGH';
}

export async function setHealthRiskProfile(profile: HealthRiskProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(HEALTH_RISK_PROFILE_KEY, profile);
  } catch {}
  healthRiskListeners.forEach((fn) => {
    try {
      fn(profile);
    } catch {}
  });
}

export function subscribeHealthRiskProfile(listener: HealthRiskListener): () => void {
  healthRiskListeners.add(listener);
  return () => healthRiskListeners.delete(listener);
}

