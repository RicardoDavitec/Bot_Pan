/** Preferência local de camuflagem na PWA (UI do titular). Contatos veem RN-044 no backend. */
export const PWA_CAMOUFLAGE_STORAGE_KEY = 'pwa.camouflageEnabled';

export function readPwaCamouflageEnabled(storage?: Pick<Storage, 'getItem'> | null): boolean {
  if (!storage && typeof localStorage === 'undefined') return false;
  try {
    const raw = (storage ?? localStorage).getItem(PWA_CAMOUFLAGE_STORAGE_KEY);
    return raw === '1' || raw === 'true';
  } catch {
    return false;
  }
}

export function writePwaCamouflageEnabled(
  enabled: boolean,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  if (!storage && typeof localStorage === 'undefined') return;
  try {
    (storage ?? localStorage).setItem(PWA_CAMOUFLAGE_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    /* ignore quota / private mode */
  }
}

export function isCamouflageTriggerMode(mode?: string | null): boolean {
  return mode === 'CAMOUFLAGE';
}

/** Rótulo para contato / cuidador / operador (RN-044). */
export function camouflageResponderLabel(mode?: string | null): string | null {
  return isCamouflageTriggerMode(mode) ? 'Modo camuflado' : null;
}
