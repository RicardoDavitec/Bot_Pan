import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import type { AlertData } from '@/contexts/AlertContext';
import {
  bootstrapEmergencyNotifications,
  parsePanicTaskPayload,
  presentEmergencyLocalNotification,
} from '@/lib/panic-notification';
import { isAlertHandled, rememberAlertedEvent } from '@/lib/open-received-alerts';
import { savePendingPanicAlert } from '@/lib/pending-panic-alert';
import { markUserAsAlertRecipient } from '@/lib/alert-poll-policy';
import { startPanicAlarmLoop } from '@/lib/panic-alarm-loop';

export const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-PANIC-NOTIFICATION-TASK';

async function handlePanicPayload(payload: AlertData): Promise<void> {
  if (await isAlertHandled(payload.eventId)) return;

  rememberAlertedEvent(payload.eventId);
  await markUserAsAlertRecipient();
  await savePendingPanicAlert(payload);
  await presentEmergencyLocalNotification(payload).catch((error) => {
    console.error('[BackgroundNotification] Falha ao exibir notificacao local:', error);
  });
  await startPanicAlarmLoop(payload, { backgroundReinforcement: true }).catch((error) => {
    console.error('[BackgroundNotification] Falha ao iniciar alarme:', error);
  });
}

TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('[BackgroundNotification] Erro na task:', error);
    return;
  }

  await bootstrapEmergencyNotifications().catch(() => undefined);

  const payload = parsePanicTaskPayload(data);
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
