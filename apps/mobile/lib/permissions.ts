import { Linking, Alert, Platform, NativeModules } from 'react-native';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';

const { OverlayPermission } = NativeModules;

export async function checkOverlayPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return await OverlayPermission.isGranted();
  } catch (error) {
    console.warn('[OverlayPermission] Erro ao verificar permissao:', error);
    return false;
  }
}

export async function requestOverlayPermission(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    if (OverlayPermission.openOverlaySettings) {
      OverlayPermission.openOverlaySettings();
    } else {
      OverlayPermission.requestPermission();
    }
  } catch (error) {
    console.warn('[OverlayPermission] Erro ao solicitar permissao:', error);
    await Linking.openSettings().catch(() => undefined);
  }
}

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status === 'granted') return true;
  if (status === 'denied') {
    const canAskAgain = await Location.getForegroundPermissionsAsync().then((p) => p.canAskAgain);
    if (!canAskAgain) {
      Alert.alert(
        'Permissão negada',
        'Abra as configurações do app para permitir o uso da localização.',
        [
          { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
      return false;
    }
  }
  return false;
}

export async function requestMicrophonePermission(): Promise<boolean> {
  const result = await Audio.requestPermissionsAsync();
  const status = result.status ?? (result as { granted?: boolean }).granted ? 'granted' : 'denied';
  if (status === 'granted') return true;
  const canAskAgain = (result as { canAskAgain?: boolean }).canAskAgain !== false;
  if (status === 'denied') {
    Alert.alert(
      'Permissão negada',
      canAskAgain
        ? 'O app precisa do microfone para gravar audio em caso de emergencia. Voce pode tentar novamente ou abrir as configuracoes.'
        : 'Abra as configurações do app para permitir o uso do microfone.',
      [
        { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
    return false;
  }
  return false;
}
