import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AlertData } from '@/contexts/AlertContext';
import { isAlertHandled } from '@/lib/open-received-alerts';

const PENDING_ALERT_KEY = '@panico_pending_alert';

export async function savePendingPanicAlert(alert: AlertData): Promise<void> {
  try {
    await AsyncStorage.setItem(PENDING_ALERT_KEY, JSON.stringify(alert));
  } catch {
    // Falha ao persistir nao deve bloquear o alarme em background.
  }
}

export async function clearPendingPanicAlert(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PENDING_ALERT_KEY);
  } catch {
    // Ignora falha ao limpar alerta pendente.
  }
}

export async function consumePendingPanicAlert(): Promise<AlertData | null> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_ALERT_KEY);
    if (!raw) return null;
    const alert = JSON.parse(raw) as AlertData;
    await clearPendingPanicAlert();
    if (await isAlertHandled(alert.eventId)) return null;
    return alert;
  } catch {
    await clearPendingPanicAlert();
    return null;
  }
}
