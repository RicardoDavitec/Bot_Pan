import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';
import { startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';
import { EMERGENCY_CHANNEL_ID } from '@/lib/panic-notification';

const PULSE_SECONDS = 5;
/** Pulso de notificacao como reforco em background; som continua ate reconhecimento. */
export const ALARM_PULSE_DURATION_MS = 3 * 60 * 1000;

export type PanicAlarmLoopOptions = {
  /** Pulso local a cada 5s — necessario em background headless (7301f1f). Nao usar em foreground. */
  backgroundReinforcement?: boolean;
};

let activeEventId: string | null = null;
let pulseNotificationIds: string[] = [];
let repeatingPulseId: string | null = null;
let pulseStopTimer: ReturnType<typeof setTimeout> | null = null;

function clearPulseStopTimer(): void {
  if (!pulseStopTimer) return;
  clearTimeout(pulseStopTimer);
  pulseStopTimer = null;
}

async function cancelPulseNotificationsOnly(): Promise<void> {
  const ids = [...pulseNotificationIds];
  pulseNotificationIds = [];

  if (repeatingPulseId) {
    ids.push(repeatingPulseId);
    repeatingPulseId = null;
  }

  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)),
  );

  if (Platform.OS === 'android') {
    await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
  }
}

async function cancelPulseNotifications(): Promise<void> {
  clearPulseStopTimer();
  await cancelPulseNotificationsOnly();
}

function schedulePulseAutoStop(): void {
  clearPulseStopTimer();
  pulseStopTimer = setTimeout(() => {
    pulseStopTimer = null;
    void cancelPulseNotificationsOnly();
  }, ALARM_PULSE_DURATION_MS);
}

async function scheduleAlarmPulses(alert: AlertData): Promise<void> {
  if (Platform.OS !== 'android') return;

  const content = {
    title: 'ALERTA DE EMERGENCIA',
    body: `${alert.ownerName} precisa de ajuda agora`,
    sound: 'emergency_alarm',
    priority: Notifications.AndroidNotificationPriority.MAX,
    sticky: true,
    autoDismiss: false,
    data: {
      type: 'alarm_pulse',
      panicEventId: alert.eventId,
    },
  };

  const nowId = await Notifications.scheduleNotificationAsync({
    content,
    trigger: null,
  });
  pulseNotificationIds.push(nowId);

  const repeatingId = await Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: PULSE_SECONDS,
      repeats: true,
      channelId: EMERGENCY_CHANNEL_ID,
    },
  });
  repeatingPulseId = repeatingId;

  const immediateId = await Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      channelId: EMERGENCY_CHANNEL_ID,
    },
  });
  pulseNotificationIds.push(immediateId);
  schedulePulseAutoStop();
}

/**
 * Foreground: som via expo-av (modal). Background: expo-av + pulsos locais (reforco headless).
 */
export async function startPanicAlarmLoop(
  alert: AlertData,
  options?: PanicAlarmLoopOptions,
): Promise<boolean> {
  if (activeEventId === alert.eventId) {
    const soundOk = await startEmergencyAlarm();
    if (options?.backgroundReinforcement) {
      await scheduleAlarmPulses(alert).catch((error) => {
        console.error('[PanicAlarmLoop] Falha ao agendar pulso:', error);
      });
    }
    return soundOk;
  }

  await stopPanicAlarmLoop();
  activeEventId = alert.eventId;

  const soundOk = await startEmergencyAlarm();
  if (options?.backgroundReinforcement) {
    await scheduleAlarmPulses(alert).catch((error) => {
      console.error('[PanicAlarmLoop] Falha ao agendar pulso:', error);
    });
  }

  return soundOk;
}

export async function stopPanicAlarmLoop(): Promise<void> {
  activeEventId = null;
  clearPulseStopTimer();
  await stopEmergencyAlarm();
  await cancelPulseNotifications();
}

export function isPanicAlarmLoopActive(eventId?: string): boolean {
  if (!activeEventId) return false;
  if (!eventId) return true;
  return activeEventId === eventId;
}
