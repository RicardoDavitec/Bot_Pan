import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  AndroidAudioContentType,
  AndroidAudioUsage,
  AndroidImportance,
} from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';
import { isAlertHandled } from '@/lib/open-received-alerts';

/** Novo ID para forcar canal com som de alarme (canais Android sao imutaveis). */
export const EMERGENCY_CHANNEL_ID = 'emergency-alerts-v2';
const LEGACY_EMERGENCY_CHANNEL_ID = 'emergency-alerts';

export async function ensureEmergencyNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;

  const channelConfig: Notifications.NotificationChannelInput = {
    name: 'Alertas de emergencia',
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 500, 250, 500, 250, 800, 250, 800],
    lightColor: '#FF3B30',
    sound: 'emergency_alarm',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: true,
    enableVibrate: true,
    audioAttributes: {
      usage: AndroidAudioUsage.ALARM,
      contentType: AndroidAudioContentType.SONIFICATION,
      flags: {
        enforceAudibility: true,
        requestHardwareAudioVideoSynchronization: false,
      },
    },
  };

  await Notifications.setNotificationChannelAsync(EMERGENCY_CHANNEL_ID, channelConfig);
  // Mantem canal legado para instalacoes antigas que ainda recebem push nele.
  await Notifications.setNotificationChannelAsync(LEGACY_EMERGENCY_CHANNEL_ID, channelConfig);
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

export function parsePanicDataRecord(data: Record<string, unknown>): AlertData | null {
  if (data.type === 'read_receipt' || data.type === 'alarm_pulse') {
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

/** Payload FCM recebido pela task headless (formato diferente de Notifications.Notification). */
export function parsePanicTaskPayload(taskData: unknown): AlertData | null {
  if (!taskData || typeof taskData !== 'object') return null;

  if ('actionIdentifier' in taskData) {
    return parsePanicNotification(
      (taskData as Notifications.NotificationResponse).notification,
    );
  }

  const remote = taskData as {
    data?: Record<string, unknown>;
  };

  if (remote.data && typeof remote.data === 'object') {
    return parsePanicDataRecord(remote.data);
  }

  return null;
}

export async function presentEmergencyLocalNotification(alert: AlertData): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'ALERTA DE EMERGENCIA',
      body: `${alert.ownerName} precisa de ajuda agora`,
      sound: 'emergency_alarm',
      priority: Notifications.AndroidNotificationPriority.MAX,
      sticky: true,
      autoDismiss: false,
      data: {
        panicEventId: alert.eventId,
        ownerName: alert.ownerName,
        ownerPhone: alert.ownerPhone ?? '',
        latitude: alert.latitude?.toString() ?? '',
        longitude: alert.longitude?.toString() ?? '',
        address: alert.address ?? '',
      },
    },
    trigger: null,
  });
}

export function parsePanicNotification(
  notification: Notifications.Notification,
): AlertData | null {
  const data = notification.request.content.data ?? {};
  return parsePanicDataRecord(data as Record<string, unknown>);
}

export function configureForegroundNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = notification.request.content.data ?? {};
      const notificationType = typeof data.type === 'string' ? data.type : '';

      if (notificationType === 'read_receipt' || notificationType === 'alarm_pulse') {
        return {
          shouldShowAlert: false,
          shouldShowBanner: false,
          shouldShowList: false,
          shouldPlaySound: false,
          shouldSetBadge: false,
          priority: Notifications.AndroidNotificationPriority.LOW,
        };
      }

      const isPanic = parsePanicNotification(notification) !== null;
      return {
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: isPanic,
        shouldSetBadge: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      };
    },
  });
}

/** Reconfigura canal e handler; chamar ao receber push com app ativo. */
export async function bootstrapEmergencyNotifications(): Promise<void> {
  await ensureEmergencyNotificationChannel();
  configureForegroundNotificationHandler();
}

const INITIAL_NOTIFICATION_MAX_AGE_MS = 30 * 60 * 1000;

export async function getInitialPanicNotification(): Promise<AlertData | null> {
  const lastResponse = await Notifications.getLastNotificationResponseAsync();
  if (!lastResponse) return null;

  const receivedAtMs = lastResponse.notification.date
    ? lastResponse.notification.date * 1000
    : Date.now();
  if (Date.now() - receivedAtMs > INITIAL_NOTIFICATION_MAX_AGE_MS) {
    return null;
  }

  const payload = parsePanicNotification(lastResponse.notification);
  if (!payload) return null;
  if (await isAlertHandled(payload.eventId)) return null;

  return payload;
}
