import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { deviceTokens } from '@/lib/api';
import {
  buildDeviceIdentifier,
  getAppVersion,
  getDeviceName,
} from '@/lib/device-signin';

/**
 * Solicita permissão de notificação, obtém o Expo Push Token e registra no backend.
 * Chamar após login/cadastro, no bootstrap e ao voltar ao foreground.
 */
export async function registerPushTokenIfPossible(userId?: string): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.warn('[Push] Permissao de notificacao negada');
      return false;
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.warn('[Push] extra.eas.projectId ausente; token Expo nao registrado');
      return false;
    }

    const expoPushToken = await Notifications.getExpoPushTokenAsync({
      projectId,
    }).catch((error) => {
      console.warn('[Push] Falha ao obter Expo Push Token:', error);
      return null;
    });
    if (!expoPushToken?.data) return false;

    const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
    const deviceIdentifier = userId ? await buildDeviceIdentifier(userId) : undefined;

    await deviceTokens.register({
      token: expoPushToken.data,
      platform,
      deviceIdentifier,
      appVersion: getAppVersion(),
      deviceName: getDeviceName(),
    });

    console.log('[Push] Token registrado no backend:', expoPushToken.data.slice(0, 32) + '...');
    return true;
  } catch (error) {
    console.warn('[Push] Falha ao registrar token no backend:', error);
    return false;
  }
}
