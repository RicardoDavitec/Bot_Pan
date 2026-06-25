import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@/lib/api';
import { getStoredUser } from '@/lib/storage';
import { isCaregiverUser } from '@/lib/user-profile';

const RECIPIENT_FLAG_KEY = '@panico_alert_recipient';

/** Intervalo do poll com app aberto (fallback quando push falha). */
export const OPEN_ALERT_POLL_INTERVAL_MS = 60_000;

export async function markUserAsAlertRecipient(): Promise<void> {
  try {
    await AsyncStorage.setItem(RECIPIENT_FLAG_KEY, '1');
  } catch {
    // Falha ao persistir nao bloqueia recebimento de alertas.
  }
}

export async function clearAlertRecipientFlag(): Promise<void> {
  try {
    await AsyncStorage.removeItem(RECIPIENT_FLAG_KEY);
  } catch {
    // Ignora falha ao limpar flag.
  }
}

export function isContactOnlyUser(user: User | null | undefined): boolean {
  return user?.supportOnly === true;
}

export async function isAlertRecipientUser(user: User | null | undefined): Promise<boolean> {
  if (isContactOnlyUser(user)) return true;
  if (isCaregiverUser(user)) return true;
  try {
    return (await AsyncStorage.getItem(RECIPIENT_FLAG_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function resolveStoredUser(): Promise<User | null> {
  try {
    const raw = await getStoredUser();
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

/** Poll de eventos OPEN so faz sentido para quem recebe alertas de terceiros. */
export async function shouldPollForOpenAlerts(): Promise<boolean> {
  const user = await resolveStoredUser();
  if (!user?.id) return false;
  return isAlertRecipientUser(user);
}
