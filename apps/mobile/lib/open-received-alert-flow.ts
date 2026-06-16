import type { AlertData } from '@/contexts/AlertContext';
import { markUserAsAlertRecipient } from '@/lib/alert-poll-policy';
import { findNextUnalertedOpenEvent, isAlertHandled } from '@/lib/open-received-alerts';
import { startPanicAlarmLoop } from '@/lib/panic-alarm-loop';

type ShowAlertFn = (data: AlertData) => void;

export async function tryShowNextOpenAlert(showAlert: ShowAlertFn): Promise<boolean> {
  const payload = await findNextUnalertedOpenEvent();
  if (!payload) return false;
  if (await isAlertHandled(payload.eventId)) return false;

  await markUserAsAlertRecipient();
  void startPanicAlarmLoop(payload).catch(() => {});
  showAlert(payload);
  return true;
}
