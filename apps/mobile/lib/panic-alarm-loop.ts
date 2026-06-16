import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';
import { startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';
import { EMERGENCY_CHANNEL_ID } from '@/lib/panic-notification';

const PULSE_SECONDS = 5;
/** Pulso de notificacao como reforco; som continua ate reconhecimento. */
export const ALARM_PULSE_DURATION_MS = 3 * 60 * 1000;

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

  const content: Notifications.NotificationContentInput = {
    title: 'ALERTA DE EMERGENCIA',
    body: `${alert.ownerName} precisa de ajuda agora`,
    priority: Notifications.AndroidNotificationPriority.HIGH,
    sticky: true,
    autoDismiss: false,
    data: {
      type: 'alarm_pulse',
      panicEventId: alert.eventId,
    },
  };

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

/** Mesmo fluxo validado no app alarm-test: som + vibracao imediatos, pulso como reforco limitado. */
export async function startPanicAlarmLoop(alert: AlertData): Promise<boolean> {
  if (activeEventId === alert.eventId) {
    return startEmergencyAlarm();
  }

  await stopPanicAlarmLoop();
  activeEventId = alert.eventId;

  const soundOk = await startEmergencyAlarm();
  await scheduleAlarmPulses(alert).catch((error) => {
    console.error('[PanicAlarmLoop] Falha ao agendar pulso:', error);
  });

  return soundOk;
}

export async function stopPanicAlarmLoop(): Promise<void> {
  activeEventId = null;
  clearPulseStopTimer();
  await stopEmergencyAlarm();
  await cancelPulseNotifications();
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

export function isPanicAlarmLoopActive(eventId?: string): boolean {
  if (!activeEventId) return false;
  if (!eventId) return true;
  return activeEventId === eventId;
}
