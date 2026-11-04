/** Preferência local de camuflagem na PWA (UI do titular). Contatos veem RN-044 no backend. */
import { PWA_CAMOUFLAGE_APP_NAME } from './pwa-camouflage-copy';

export const PWA_CAMOUFLAGE_STORAGE_KEY = 'pwa.camouflageEnabled';
export const PWA_DEFAULT_APP_TITLE = 'VitaGuard';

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

/**
 * Título da janela/aba: VitaGuard normal; "Calorias Fácil" no modo camuflado
 * (evita expor "Botão do Pânico" / Safe Vida na barra do navegador ou PWA standalone).
 */
export function applyPwaDocumentTitle(
  enabled?: boolean,
  doc: Pick<Document, 'title' | 'querySelector'> = typeof document !== 'undefined'
    ? document
    : ({ title: '', querySelector: () => null } as Pick<Document, 'title' | 'querySelector'>),
): string {
  const on = enabled ?? readPwaCamouflageEnabled();
  const title = on ? PWA_CAMOUFLAGE_APP_NAME : PWA_DEFAULT_APP_TITLE;
  doc.title = title;
  const apple = doc.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (apple) apple.setAttribute('content', title);
  return title;
}

export function isCamouflageTriggerMode(mode?: string | null): boolean {
  return mode === 'CAMOUFLAGE';
}

/** Rótulo para contato / cuidador / operador (RN-044). */
export function camouflageResponderLabel(mode?: string | null): string | null {
  return isCamouflageTriggerMode(mode) ? 'Modo camuflado' : null;
}
