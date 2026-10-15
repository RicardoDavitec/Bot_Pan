import { Audio } from 'expo-av';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Linking, NativeModules, Platform } from 'react-native';
import { isPermissionGranted } from '@/lib/permission-result';

const { OverlayPermission } = NativeModules;

export type PermissionStatus = 'granted' | 'denied' | 'unavailable';

export type AlertPermissionRow = {
  id: string;
  title: string;
  hint: string;
  status: PermissionStatus;
  configureLabel: string;
  androidOnly?: boolean;
  iosOnly?: boolean;
};

async function checkOverlayGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return await OverlayPermission.isGranted();
  } catch {
    return false;
  }
}

async function checkFullScreenIntentGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  if (typeof Platform.Version === 'number' && Platform.Version < 34) return true;
  try {
    return await OverlayPermission.isFullScreenIntentGranted();
  } catch {
    return false;
  }
}

export async function loadAlertPermissionRows(): Promise<AlertPermissionRow[]> {
  const [notif, location, microphone, overlay, fsi] = await Promise.all([
    Notifications.getPermissionsAsync(),
    Location.getForegroundPermissionsAsync(),
    Audio.getPermissionsAsync(),
    checkOverlayGranted(),
    checkFullScreenIntentGranted(),
  ]);

  const notifGranted = notif.status === 'granted';
  const locationGranted = location.status === 'granted';
  const micGranted = isPermissionGranted(microphone);

  const rows: AlertPermissionRow[] = [
    {
      id: 'notifications',
      title: 'Notificacoes push',
      hint: 'Necessaria para receber alertas de panico dos seus contatos.',
      status: notifGranted ? 'granted' : 'denied',
      configureLabel: notifGranted ? 'Revisar' : 'Permitir',
    },
  ];

  if (Platform.OS === 'android') {
    rows.push({
      id: 'fsi',
      title: 'Notificacoes em tela cheia (FSI)',
      hint: 'Principal permissao para abrir o alerta automaticamente com app fechado ou tela bloqueada (Android 14+).',
      status: fsi ? 'granted' : 'denied',
      configureLabel: fsi ? 'Revisar' : 'Configurar',
      androidOnly: true,
    });
    rows.push({
      id: 'overlay',
      title: 'Exibir sobre outros apps',
      hint: 'Complementar ao FSI. Habilite se o alerta ainda nao abrir sozinho em segundo plano.',
      status: overlay ? 'granted' : 'denied',
      configureLabel: overlay ? 'Revisar' : 'Configurar',
      androidOnly: true,
    });
  }

  rows.push(
    {
      id: 'location',
      title: 'Localizacao (GPS)',
      hint: 'Usada ao reconhecer alertas e em funcoes de emergencia do titular.',
      status: locationGranted ? 'granted' : 'denied',
      configureLabel: locationGranted ? 'Revisar' : 'Permitir',
    },
    {
      id: 'microphone',
      title: 'Microfone / gravacao de audio',
      hint: 'Permite gravar audio ao disparar um evento de panico (titular).',
      status: micGranted ? 'granted' : 'denied',
      configureLabel: micGranted ? 'Revisar' : 'Permitir',
    },
  );

  return rows;
}

export async function configureAlertPermission(id: string): Promise<void> {
  switch (id) {
    case 'notifications':
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
      if (Platform.OS === 'android') {
        try {
          OverlayPermission.openNotificationSettings();
        } catch {
          await Linking.openSettings();
        }
      }
      return;
    case 'fsi':
      if (Platform.OS === 'android') {
        OverlayPermission.openFullScreenIntentSettings();
      }
      return;
    case 'overlay':
      if (Platform.OS === 'android') {
        OverlayPermission.openOverlaySettings();
      }
      return;
    case 'location':
      await Location.requestForegroundPermissionsAsync();
      await Linking.openSettings().catch(() => undefined);
      return;
    case 'microphone':
      await Audio.requestPermissionsAsync();
      await Linking.openSettings().catch(() => undefined);
      return;
    default:
      await Linking.openSettings().catch(() => undefined);
  }
}

export function permissionStatusLabel(status: PermissionStatus): string {
  if (status === 'granted') return 'Concedida';
  if (status === 'denied') return 'Negada ou pendente';
  return 'Indisponivel';
}

export function permissionStatusColor(status: PermissionStatus): string {
  if (status === 'granted') return '#2e7d32';
  if (status === 'denied') return '#c53030';
  return '#666666';
}
