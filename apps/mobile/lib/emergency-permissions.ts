import { NativeModules, Platform } from 'react-native';
import { checkOverlayPermission, requestOverlayPermission } from '@/lib/permissions';
import { openFullScreenIntentSettings } from '@/lib/full-screen-intent-permission';

const { OverlayPermission } = NativeModules;

async function isFullScreenIntentGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  if (typeof Platform.Version === 'number' && Platform.Version < 34) return true;
  try {
    return await OverlayPermission.isFullScreenIntentGranted();
  } catch {
    return false;
  }
}

/**
 * Bootstrap silencioso — configuracao completa em Configuracoes → Permissoes de alerta.
 */
export async function promptEmergencyAndroidPermissionsIfNeeded(): Promise<void> {
  if (Platform.OS !== 'android') return;

  const fsiGranted = await isFullScreenIntentGranted();
  if (!fsiGranted) {
    await openFullScreenIntentSettings();
    return;
  }

  const overlayGranted = await checkOverlayPermission();
  if (!overlayGranted) {
    await requestOverlayPermission();
  }
}
