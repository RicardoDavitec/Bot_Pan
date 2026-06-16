import type { AlertData } from '@/contexts/AlertContext';
import { startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';

let activeEventId: string | null = null;

/** Som continuo via expo-av; sem notificacoes locais repetidas (evita som do canal a cada 5s). */
export async function startPanicAlarmLoop(alert: AlertData): Promise<boolean> {
  if (activeEventId === alert.eventId) {
    return startEmergencyAlarm();
  }

  await stopPanicAlarmLoop();
  activeEventId = alert.eventId;
  return startEmergencyAlarm();
}

export async function stopPanicAlarmLoop(): Promise<void> {
  activeEventId = null;
  await stopEmergencyAlarm();
}

export function isPanicAlarmLoopActive(eventId?: string): boolean {
  if (!activeEventId) return false;
  if (!eventId) return true;
  return activeEventId === eventId;
}
