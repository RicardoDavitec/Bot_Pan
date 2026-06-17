import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import type { AlertData } from '@/contexts/AlertContext';
import {
  bootstrapEmergencyNotifications,
  parsePanicNotification,
} from '@/lib/panic-notification';
import { isAlertHandled, rememberAlertedEvent } from '@/lib/open-received-alerts';
import { savePendingPanicAlert } from '@/lib/pending-panic-alert';
import { markUserAsAlertRecipient } from '@/lib/alert-poll-policy';
import { startPanicAlarmLoop } from '@/lib/panic-alarm-loop';

export const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-PANIC-NOTIFICATION-TASK';

function extractNotification(data: unknown): Notifications.Notification | null {
  if (!data || typeof data !== 'object') return null;

  if ('notification' in data) {
    const nested = (data as Notifications.NotificationResponse).notification;
    return nested ?? null;
  }

  if ('request' in data) {
    return data as Notifications.Notification;
  }

  return null;
}

async function handlePanicPayload(payload: AlertData): Promise<void> {
  if (await isAlertHandled(payload.eventId)) return;

  rememberAlertedEvent(payload.eventId);
  await markUserAsAlertRecipient();
  await savePendingPanicAlert(payload);
  await startPanicAlarmLoop(payload, { backgroundReinforcement: true }).catch((error) => {
    console.error('[BackgroundNotification] Falha ao iniciar alarme:', error);
  });
}

TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('[BackgroundNotification] Erro na task:', error);
    return;
  }

  const notification = extractNotification(data);
  if (!notification) return;

  await bootstrapEmergencyNotifications().catch(() => undefined);

  const payload = parsePanicNotification(notification);
  if (!payload) return;

  await handlePanicPayload(payload);
});

export async function registerBackgroundNotificationTask(): Promise<void> {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_NOTIFICATION_TASK);
    if (!registered) {
      await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
    }
  } catch (error) {
    console.error('[BackgroundNotification] Falha ao registrar task:', error);
  }
}
