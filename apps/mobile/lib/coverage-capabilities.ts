import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

const CACHE_KEY = '@botpan_coverage_capabilities';

export type CoverageLevel = 1 | 2 | 3 | 4;

export type CoverageCapabilitiesFlags = {
  panic: boolean;
  camouflage: boolean;
  chat: boolean;
  health: boolean;
  portal: {
    minimal: boolean;
    activeManagement: boolean;
    full: boolean;
  };
  samu: boolean;
};

export type CoverageCapabilitiesResponse = {
  version: 1;
  level: CoverageLevel;
  capabilities: CoverageCapabilitiesFlags;
  warnings: string[];
};

export const FAIL_CLOSED_COVERAGE: CoverageCapabilitiesResponse = {
  version: 1,
  level: 4,
  capabilities: {
    panic: true,
    camouflage: true,
    chat: true,
    health: true,
    portal: { minimal: true, activeManagement: true, full: true },
    samu: false,
  },
  warnings: [],
};

export const CAMOUFLAGE_CHAT_OPT_IN_COPY =
  'Em modo camuflado, participar do chat pode expor que você está em emergência. Só continue se compreende esse risco.';

let memoryCache: CoverageCapabilitiesResponse | null = null;

export async function readCachedCoverage(): Promise<CoverageCapabilitiesResponse> {
  if (memoryCache) return memoryCache;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return FAIL_CLOSED_COVERAGE;
    memoryCache = JSON.parse(raw) as CoverageCapabilitiesResponse;
    return memoryCache;
  } catch {
    return FAIL_CLOSED_COVERAGE;
  }
}

export async function fetchCoverageCapabilities(): Promise<CoverageCapabilitiesResponse> {
  try {
    const body = await api<CoverageCapabilitiesResponse>('/coverage/capabilities');
    memoryCache = body;
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(body));
    return body;
  } catch {
    return readCachedCoverage();
  }
}

export async function clearCoverageCache(): Promise<void> {
  memoryCache = null;
  await AsyncStorage.removeItem(CACHE_KEY).catch(() => {});
}
