import * as Notifications from 'expo-notifications';
import { markAlertHandled, markAlertHandledSync } from '@/lib/open-received-alerts';
import { clearPendingPanicAlert } from '@/lib/pending-panic-alert';
import { stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';

/**
 * Encerra sessao de alerta: para alarme, marca como tratado e limpa estado pendente.
 * Chamar de forma sincrona no inicio do reconhecimento para evitar reabertura por corrida.
 */
export async function dismissPanicAlertSession(eventId: string): Promise<void> {
  markAlertHandledSync(eventId);
  await stopPanicAlarmLoop();
  await clearPendingPanicAlert();
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
  await markAlertHandled(eventId);
}
