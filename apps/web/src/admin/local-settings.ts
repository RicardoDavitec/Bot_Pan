export type AlarmLocalSettings = {
  soundEnabled: boolean;
  visualEnabled: boolean;
};

const STORAGE_KEY = 'botpan.admin.local-settings.v1';

const DEFAULT_SETTINGS: AlarmLocalSettings = {
  soundEnabled: true,
  visualEnabled: true,
};

export function loadAlarmLocalSettings(): AlarmLocalSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AlarmLocalSettings>;
    return {
      soundEnabled: parsed.soundEnabled ?? DEFAULT_SETTINGS.soundEnabled,
      visualEnabled: parsed.visualEnabled ?? DEFAULT_SETTINGS.visualEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAlarmLocalSettings(next: AlarmLocalSettings) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

type ApiClient = { request: <T>(path: string, init?: RequestInit) => Promise<T> };
type PanelPreference = { alarmSoundEnabled: boolean; alarmVisualEnabled: boolean };

/** S4.P10: a preferencia do operador fica no banco; o navegador guarda so uma copia para abrir rapido. */
export async function fetchAlarmSettings(api: ApiClient): Promise<AlarmLocalSettings | null> {
  try {
    const pref = await api.request<PanelPreference>('/admin/config/me');
    const next = { soundEnabled: pref.alarmSoundEnabled, visualEnabled: pref.alarmVisualEnabled };
    saveAlarmLocalSettings(next);
    return next;
  } catch {
    return null;
  }
}

export function pushAlarmSettings(api: ApiClient, next: AlarmLocalSettings) {
  void api
    .request('/admin/config/me', {
      method: 'PUT',
      body: JSON.stringify({ alarmSoundEnabled: next.soundEnabled, alarmVisualEnabled: next.visualEnabled }),
    })
    .catch(() => {});
}
