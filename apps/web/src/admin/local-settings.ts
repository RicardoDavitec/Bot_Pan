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
