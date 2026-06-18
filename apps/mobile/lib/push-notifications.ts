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
 * Não bloqueia o fluxo: em caso de falha (ex.: sem projectId no dev), apenas não registra.
 * Chamar após login/cadastro ou no bootstrap de sessão existente.
 */
export async function registerPushTokenIfPossible(userId?: string): Promise<void> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.warn('[Push] extra.eas.projectId ausente; token Expo nao registrado');
      return;
    }

    const expoPushToken = await Notifications.getExpoPushTokenAsync({
      projectId,
    }).catch((error) => {
      console.warn('[Push] Falha ao obter Expo Push Token:', error);
      return null;
    });
    if (!expoPushToken?.data) return;

    const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
    const deviceIdentifier = userId ? await buildDeviceIdentifier(userId) : undefined;

    await deviceTokens.register({
      token: expoPushToken.data,
      platform,
      deviceIdentifier,
      appVersion: getAppVersion(),
      deviceName: getDeviceName(),
    });
  } catch {
    // Não bloqueia login/cadastro; o usuário poderá receber notificações depois
    // se configurar EAS (extra.eas.projectId) e tentar de novo
  }
}
