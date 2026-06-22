import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Linking, NativeModules, Platform } from 'react-native';

const STORAGE_KEY = 'vitaguard_fsi_settings_prompted_v1';
const { OverlayPermission } = NativeModules;

function getAndroidPackage(): string {
  return Constants.expoConfig?.android?.package ?? 'br.gov.sp.franca.vitaguard';
}

/** Abre configuracao de FSI (Android 14+) ou notificacoes do app. */
export async function openFullScreenIntentSettings(): Promise<void> {
  if (Platform.OS !== 'android') return;

  if (OverlayPermission?.openFullScreenIntentSettings) {
    OverlayPermission.openFullScreenIntentSettings();
    return;
  }

  const pkg = getAndroidPackage();
  try {
    await Linking.sendIntent('android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT', [
      { key: 'android.provider.extra.APP_PACKAGE', value: pkg },
    ]);
  } catch {
    await Linking.openSettings().catch(() => undefined);
  }
}

/**
 * Android 14+ — redireciona uma vez ao bootstrap; reconfigurar via menu Permissoes de alerta.
 */
export async function promptFullScreenIntentPermissionIfNeeded(): Promise<void> {
  if (Platform.OS !== 'android') return;
  if (typeof Platform.Version !== 'number' || Platform.Version < 34) return;

  const prompted = await AsyncStorage.getItem(STORAGE_KEY);
  if (prompted === '1') return;

  await AsyncStorage.setItem(STORAGE_KEY, '1');
  await openFullScreenIntentSettings();
}
