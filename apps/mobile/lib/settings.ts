import AsyncStorage from '@react-native-async-storage/async-storage';

const DISGUISE_MODE_KEY = '@panico_disguise_mode';
const EMERGENCY_ENABLED_KEY = '@vitaguard_emergency_enabled';
const PRIORITY_MODE_KEY = '@vitaguard_priority_mode';
const PANIC_CAMOUFLAGE_KEY = '@vitaguard_panic_camouflage';

type BoolListener = (enabled: boolean) => void;
type PriorityListener = (mode: PriorityMode) => void;
type CamouflageListener = (kind: PanicCamouflageKind) => void;

const disguiseListeners = new Set<BoolListener>();
const emergencyListeners = new Set<BoolListener>();
const priorityListeners = new Set<PriorityListener>();
const camouflageListeners = new Set<CamouflageListener>();

const WEB_BASE_URL = process.env.EXPO_PUBLIC_WEB_URL || 'https://seu-dominio-web-aqui';

export const PRIVACY_POLICY_URL = `${WEB_BASE_URL}/politica-de-uso`;
export const UNSUBSCRIBE_URL = `${WEB_BASE_URL}/descadastramento`;
export const CSAE_STANDARDS_URL = `${WEB_BASE_URL}/padroes-csae`;

/** Qual tab/modulo o app destaca ao abrir (fase posterior: redirect inicial). */
export type PriorityMode = 'panic' | 'emergency';

/** Fachada do pânico camuflado (hoje só `pizza` está ligada à UI; `imc` reservado à proposta). */
export type PanicCamouflageKind = 'pizza' | 'imc';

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
  disguiseListeners.forEach((fn) => {
    try {
      fn(enabled);
    } catch {}
  });
}

export function subscribeDisguiseMode(listener: BoolListener): () => void {
  disguiseListeners.add(listener);
  return () => disguiseListeners.delete(listener);
}

export async function getEmergencyEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(EMERGENCY_ENABLED_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function setEmergencyEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(EMERGENCY_ENABLED_KEY, enabled ? '1' : '0');
  } catch {}
  emergencyListeners.forEach((fn) => {
    try {
      fn(enabled);
    } catch {}
  });
}

export function subscribeEmergencyEnabled(listener: BoolListener): () => void {
  emergencyListeners.add(listener);
  return () => emergencyListeners.delete(listener);
}

export async function getPriorityMode(): Promise<PriorityMode> {
  try {
    const v = await AsyncStorage.getItem(PRIORITY_MODE_KEY);
    return v === 'emergency' ? 'emergency' : 'panic';
  } catch {
    return 'panic';
  }
}

export async function setPriorityMode(mode: PriorityMode): Promise<void> {
  try {
    await AsyncStorage.setItem(PRIORITY_MODE_KEY, mode);
  } catch {}
  priorityListeners.forEach((fn) => {
    try {
      fn(mode);
    } catch {}
  });
}

export function subscribePriorityMode(listener: PriorityListener): () => void {
  priorityListeners.add(listener);
  return () => priorityListeners.delete(listener);
}

export async function getPanicCamouflageKind(): Promise<PanicCamouflageKind> {
  try {
    const v = await AsyncStorage.getItem(PANIC_CAMOUFLAGE_KEY);
    return v === 'imc' ? 'imc' : 'pizza';
  } catch {
    return 'pizza';
  }
}

export async function setPanicCamouflageKind(kind: PanicCamouflageKind): Promise<void> {
  try {
    await AsyncStorage.setItem(PANIC_CAMOUFLAGE_KEY, kind);
  } catch {}
  camouflageListeners.forEach((fn) => {
    try {
      fn(kind);
    } catch {}
  });
}

export function subscribePanicCamouflageKind(listener: CamouflageListener): () => void {
  camouflageListeners.add(listener);
  return () => camouflageListeners.delete(listener);
}
