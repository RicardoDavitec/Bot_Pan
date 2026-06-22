import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform } from 'react-native';
import { checkOverlayPermission, requestOverlayPermission } from '@/lib/permissions';
import { promptFullScreenIntentPermissionIfNeeded } from '@/lib/full-screen-intent-permission';

const OVERLAY_PROMPT_KEY = 'vitaguard_overlay_prompted_v1';

/**
 * Permissoes Android para alerta em background:
 * 1) FSI (Notificacoes em tela cheia) — principal para auto-abrir
 * 2) Overlay — opcional/complementar (nao substitui FSI)
 */
export async function promptEmergencyAndroidPermissionsIfNeeded(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await promptFullScreenIntentPermissionIfNeeded();

  const prompted = await AsyncStorage.getItem(OVERLAY_PROMPT_KEY);
  if (prompted === '1') return;

  const overlayGranted = await checkOverlayPermission();
  if (overlayGranted) {
    await AsyncStorage.setItem(OVERLAY_PROMPT_KEY, '1');
    return;
  }

  await AsyncStorage.setItem(OVERLAY_PROMPT_KEY, '1');

  Alert.alert(
    'Permissao complementar (opcional)',
    'Para melhorar alertas com o app em segundo plano, voce pode habilitar "Exibir sobre outros aplicativos". A permissao principal e "Notificacoes em tela cheia" (FSI), ja solicitada acima.',
    [
      {
        text: 'Configurar overlay',
        onPress: () => {
          void requestOverlayPermission();
        },
      },
      { text: 'Depois', style: 'cancel' },
    ],
  );
}
