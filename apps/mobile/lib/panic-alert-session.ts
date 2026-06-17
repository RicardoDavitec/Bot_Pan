import * as Notifications from 'expo-notifications';
import { panicEvents } from '@/lib/api';
import { stopEmergencyAlarm } from '@/lib/emergency-alarm';
import { markAlertHandled, markAlertHandledSync } from '@/lib/open-received-alerts';
import { clearPendingPanicAlert } from '@/lib/pending-panic-alert';
import { stopPanicAlarmLoop, suppressPanicAlarmForEvent } from '@/lib/panic-alarm-loop';

/** Marca como tratado e bloqueia reinicio do alarme (antes de chamadas de rede). */
export function suppressPanicAlertImmediately(eventId: string): void {
  markAlertHandledSync(eventId);
  suppressPanicAlarmForEvent(eventId);
  void stopEmergencyAlarm();
}

export async function stopPanicAlertAudio(eventId?: string): Promise<void> {
  await stopPanicAlarmLoop(eventId);
  await clearPendingPanicAlert();
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

/** Fluxo completo de reconhecimento do contato. */
export async function acknowledgePanicAlert(eventId: string): Promise<void> {
  suppressPanicAlertImmediately(eventId);
  await stopPanicAlertAudio(eventId);

  await panicEvents.acknowledgeAlert(eventId, 'ACKNOWLEDGED').catch((error) => {
    console.error('[PanicAlert] Erro ao reconhecer alerta:', error);
  });
  await panicEvents.markRead(eventId).catch((error) => {
    console.error('[PanicAlert] Erro ao marcar leitura:', error);
  });

  await markAlertHandled(eventId);
}
