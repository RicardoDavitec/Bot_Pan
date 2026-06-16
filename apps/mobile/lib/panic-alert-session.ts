import * as Notifications from 'expo-notifications';
import { panicEvents } from '@/lib/api';
import { markAlertHandled, markAlertHandledSync } from '@/lib/open-received-alerts';
import { clearPendingPanicAlert } from '@/lib/pending-panic-alert';
import { stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';

/** Marca como tratado e para alarme imediatamente (antes de chamadas de rede). */
export function suppressPanicAlertImmediately(eventId: string): void {
  markAlertHandledSync(eventId);
}

export async function stopPanicAlertAudio(): Promise<void> {
  await stopPanicAlarmLoop();
  await clearPendingPanicAlert();
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

/** Fluxo completo de reconhecimento do contato. */
export async function acknowledgePanicAlert(eventId: string): Promise<void> {
  suppressPanicAlertImmediately(eventId);
  await stopPanicAlertAudio();

  await panicEvents.acknowledgeAlert(eventId, 'ACKNOWLEDGED').catch((error) => {
    console.error('[PanicAlert] Erro ao reconhecer alerta:', error);
  });
  await panicEvents.markRead(eventId).catch((error) => {
    console.error('[PanicAlert] Erro ao marcar leitura:', error);
  });

  await markAlertHandled(eventId);
}
