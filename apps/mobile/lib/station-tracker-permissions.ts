import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Linking, NativeModules, Platform } from 'react-native';
import { checkOverlayPermission, requestOverlayPermission } from '@/lib/permissions';

const { OverlayPermission, TrackerBubble } = NativeModules;

export type TrackerPermissionStatus = 'granted' | 'denied' | 'unavailable';

export type TrackerPermissionRow = {
  id: string;
  title: string;
  hint: string;
  status: TrackerPermissionStatus;
  configureLabel: string;
  androidOnly?: boolean;
};

function statusFromGranted(granted: boolean): TrackerPermissionStatus {
  return granted ? 'granted' : 'denied';
}

export function trackerPermissionStatusLabel(status: TrackerPermissionStatus): string {
  switch (status) {
    case 'granted':
      return 'Concedida';
    case 'denied':
      return 'Pendente';
    default:
      return 'Indisponivel';
  }
}

export function trackerPermissionStatusColor(status: TrackerPermissionStatus): string {
  switch (status) {
    case 'granted':
      return '#15803d';
    case 'denied':
      return '#b45309';
    default:
      return '#6b7280';
  }
}

export async function loadTrackerPermissionRows(): Promise<TrackerPermissionRow[]> {
  const [foreground, background, notifications, overlayGranted, batteryIgnored] = await Promise.all([
    Location.getForegroundPermissionsAsync(),
    Location.getBackgroundPermissionsAsync(),
    Notifications.getPermissionsAsync(),
    checkOverlayPermission(),
    checkBatteryOptimizationIgnored(),
  ]);

  const rows: TrackerPermissionRow[] = [
    {
      id: 'location_foreground',
      title: 'Localizacao (em uso)',
      hint: 'Necessaria para capturar coordenadas GPS do rastreador.',
      status: statusFromGranted(foreground.status === 'granted'),
      configureLabel: 'Configurar localizacao',
    },
    {
      id: 'location_background',
      title: 'Localizacao em segundo plano',
      hint: 'Permite enviar GPS com o app minimizado ou a tela bloqueada.',
      status: statusFromGranted(background.status === 'granted'),
      configureLabel: 'Configurar localizacao',
    },
    {
      id: 'notifications',
      title: 'Notificacoes',
      hint: 'Exibe a notificacao persistente "VitaGuard — Rastreador" durante o rastreio.',
      status: statusFromGranted(notifications.status === 'granted'),
      configureLabel: 'Configurar notificacoes',
    },
  ];

  if (Platform.OS === 'android') {
    rows.push({
      id: 'overlay',
      title: 'Exibir sobre outros apps (overlay)',
      hint:
        'Necessaria para a bolha flutuante. Em Xiaomi/Samsung, ative tambem "Exibir pop-ups" ou "Aparecer sobre outros apps" nas configuracoes do fabricante.',
      status: statusFromGranted(overlayGranted),
      configureLabel: 'Configurar overlay',
      androidOnly: true,
    });
    rows.push({
      id: 'battery',
      title: 'Otimizacao de bateria',
      hint:
        'Necessaria para manter GPS e bolha com tela bloqueada. Desative a otimizacao para o VitaGuard (sem restricao).',
      status: statusFromGranted(batteryIgnored),
      configureLabel: 'Configurar bateria',
      androidOnly: true,
    });
  }

  return rows;
}

async function checkBatteryOptimizationIgnored(): Promise<boolean> {
  if (Platform.OS !== 'android' || !TrackerBubble?.isBatteryOptimizationIgnored) return true;
  try {
    return await TrackerBubble.isBatteryOptimizationIgnored();
  } catch {
    return false;
  }
}

export async function configureTrackerPermission(id: string): Promise<void> {
  switch (id) {
    case 'location_foreground':
      await Location.requestForegroundPermissionsAsync();
      if ((await Location.getForegroundPermissionsAsync()).status !== 'granted') {
        await Linking.openSettings();
      }
      break;
    case 'location_background':
      await Location.requestForegroundPermissionsAsync();
      await Location.requestBackgroundPermissionsAsync();
      if ((await Location.getBackgroundPermissionsAsync()).status !== 'granted') {
        await Linking.openSettings();
      }
      break;
    case 'notifications':
      await Notifications.requestPermissionsAsync();
      if (Platform.OS === 'android' && OverlayPermission?.openNotificationSettings) {
        const current = await Notifications.getPermissionsAsync();
        if (current.status !== 'granted') {
          OverlayPermission.openNotificationSettings();
        }
      }
      break;
    case 'overlay':
      await requestOverlayPermission();
      break;
    case 'battery':
      if (TrackerBubble?.requestBatteryOptimizationExemption) {
        TrackerBubble.requestBatteryOptimizationExemption();
      } else {
        await Linking.openSettings();
      }
      break;
    default:
      await Linking.openSettings();
  }
}
