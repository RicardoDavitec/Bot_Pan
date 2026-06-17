import type { AlertData } from '@/contexts/AlertContext';
import { markUserAsAlertRecipient } from '@/lib/alert-poll-policy';
import { findNextUnalertedOpenEvent, isAlertHandled } from '@/lib/open-received-alerts';

type ShowAlertFn = (data: AlertData) => void;

/** Abre modal; som iniciado apenas pelo AcknowledgeAlertModal em foreground. */
export async function tryShowNextOpenAlert(showAlert: ShowAlertFn): Promise<boolean> {
  const payload = await findNextUnalertedOpenEvent();
  if (!payload) return false;
  if (await isAlertHandled(payload.eventId)) return false;

  await markUserAsAlertRecipient();
  showAlert(payload);
  return true;
}
