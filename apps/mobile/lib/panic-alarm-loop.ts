import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';
import { startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';
import { EMERGENCY_CHANNEL_ID } from '@/lib/panic-notification';

const PULSE_SECONDS = 5;
export const ALARM_PULSE_DURATION_MS = 3 * 60 * 1000;

export type PanicAlarmLoopOptions = {
  /** Pulso local so em background headless; modal/foreground nao usa. */
  enablePulses?: boolean;
  /** expo-av no processo UI; desligado na task headless para evitar som fantasma. */
  enableAvAlarm?: boolean;
};

let activeEventId: string | null = null;
const suppressedEventIds = new Set<string>();
let pulseNotificationIds: string[] = [];
let repeatingPulseId: string | null = null;
let pulseStopTimer: ReturnType<typeof setTimeout> | null = null;

export function suppressPanicAlarmForEvent(eventId: string): void {
  suppressedEventIds.add(eventId);
}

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
 * Modal (UI): expo-av sem pulsos. Headless: pulsos sem expo-av.
 */
export async function startPanicAlarmLoop(
  alert: AlertData,
  options?: PanicAlarmLoopOptions,
): Promise<boolean> {
  if (suppressedEventIds.has(alert.eventId)) {
    return false;
  }

  const enablePulses = options?.enablePulses ?? true;
  const enableAvAlarm = options?.enableAvAlarm ?? true;

  if (activeEventId === alert.eventId) {
    let soundOk = false;
    if (enableAvAlarm) {
      soundOk = await startEmergencyAlarm();
    }
    if (enablePulses) {
      await scheduleAlarmPulses(alert).catch((error) => {
        console.error('[PanicAlarmLoop] Falha ao agendar pulso:', error);
      });
    }
    return enableAvAlarm ? soundOk : enablePulses;
  }

  await stopPanicAlarmLoop();
  activeEventId = alert.eventId;

  let soundOk = false;
  if (enableAvAlarm) {
    soundOk = await startEmergencyAlarm();
  }
  if (enablePulses) {
    await scheduleAlarmPulses(alert).catch((error) => {
      console.error('[PanicAlarmLoop] Falha ao agendar pulso:', error);
    });
  }

  return enableAvAlarm ? soundOk : enablePulses;
}

export async function stopPanicAlarmLoop(eventId?: string): Promise<void> {
  if (eventId) {
    suppressedEventIds.add(eventId);
  } else if (activeEventId) {
    suppressedEventIds.add(activeEventId);
  }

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
