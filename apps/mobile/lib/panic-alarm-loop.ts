import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import type { AlertData } from '@/contexts/AlertContext';
import { startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';
import { EMERGENCY_CHANNEL_ID } from '@/lib/panic-notification';

const PULSE_SECONDS = 3;
const MAX_PULSES = 40;
const PULSE_TAG = 'panic-alarm-pulse';

let activeEventId: string | null = null;
let pulseNotificationIds: string[] = [];
let repeatingPulseId: string | null = null;

async function cancelPulseNotifications(): Promise<void> {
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

  // Pulso repetido enquanto o alerta estiver ativo.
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

  // Pulso inicial imediato para nao esperar o primeiro intervalo.
  const immediateId = await Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      channelId: EMERGENCY_CHANNEL_ID,
    },
  });
  pulseNotificationIds.push(immediateId);

  // Reforco com agendamentos pontuais caso o trigger repetido seja limitado pelo SO.
  for (let i = 2; i <= MAX_PULSES; i += 1) {
    const id = await Notifications.scheduleNotificationAsync({
      content: { ...content, data: { ...content.data, pulseIndex: i, tag: PULSE_TAG } },
      trigger: {
        type: SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: i * PULSE_SECONDS,
        channelId: EMERGENCY_CHANNEL_ID,
      },
    });
    pulseNotificationIds.push(id);
  }
}

function runWhenAppActive(task: () => Promise<void>): void {
  if (AppState.currentState === 'active') {
    void task();
    return;
  }

  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      subscription.remove();
      void task();
    }
  });
}

export async function startPanicAlarmLoop(alert: AlertData): Promise<void> {
  if (activeEventId === alert.eventId) return;
  await stopPanicAlarmLoop();

  activeEventId = alert.eventId;

  runWhenAppActive(async () => {
    await startEmergencyAlarm();
    await scheduleAlarmPulses(alert);
  });
}

export async function stopPanicAlarmLoop(): Promise<void> {
  activeEventId = null;
  await stopEmergencyAlarm();
  await cancelPulseNotifications();
}

export function isPanicAlarmLoopActive(eventId?: string): boolean {
  if (!activeEventId) return false;
  if (!eventId) return true;
  return activeEventId === eventId;
}
