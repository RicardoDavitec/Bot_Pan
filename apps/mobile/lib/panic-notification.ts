import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';

const EMERGENCY_CHANNEL_ID = 'emergency-alerts';

export async function ensureEmergencyNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(EMERGENCY_CHANNEL_ID, {
    name: 'Alertas de emergencia',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 500, 250, 500, 250, 800],
    lightColor: '#FF3B30',
    sound: 'emergency_alarm',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: true,
    enableVibrate: true,
  });
}

function readString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readCoordinate(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

export function parsePanicNotification(
  notification: Notifications.Notification,
): AlertData | null {
  const data = notification.request.content.data ?? {};

  if (data.type === 'read_receipt') {
    return null;
  }

  const panicEventId = readString(data.panicEventId);
  if (!panicEventId) {
    return null;
  }

  return {
    eventId: panicEventId,
    ownerName: readString(data.ownerName) ?? 'Pessoa',
    ownerPhone: readString(data.ownerPhone),
    latitude: readCoordinate(data.latitude),
    longitude: readCoordinate(data.longitude),
    address: readString(data.address),
  };
}

export function configureForegroundNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const isPanic = parsePanicNotification(notification) !== null;
      return {
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: isPanic,
        shouldSetBadge: true,
      };
    },
  });
}

export async function getInitialPanicNotification(): Promise<AlertData | null> {
  const lastResponse = await Notifications.getLastNotificationResponseAsync();
  if (!lastResponse) return null;
  return parsePanicNotification(lastResponse.notification);
}
