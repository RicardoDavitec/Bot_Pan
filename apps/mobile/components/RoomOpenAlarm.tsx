import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { panicEvents } from '@/lib/api';
import { isEmergencyAlarmActive, startEmergencyAlarm, stopEmergencyAlarm } from '@/lib/emergency-alarm';

/** Ouve salas abertas por outra pessoa e toca o alarme curto. */
export function RoomOpenAlarm() {
  const router = useRouter();
  const since = useRef(new Date().toISOString());
  const owned = useRef(false);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const rows = await panicEvents.pendingRooms(since.current);
        if (stop || rows.length === 0) return;
        const last = rows[rows.length - 1];
        if (last?.roomOpenedAt) since.current = last.roomOpenedAt;
        const room = rows[0];
        if (!room) return;
        if (!isEmergencyAlarmActive()) {
          owned.current = true;
          await startEmergencyAlarm();
          setTimeout(() => {
            if (!owned.current) return;
            owned.current = false;
            void stopEmergencyAlarm();
          }, 8000);
        }
        router.push({ pathname: '/evento-sala', params: { id: room.id } });
      } catch {
        /* sem sessao ou rede: tenta de novo no proximo ciclo */
      }
    };
    const timer = setInterval(() => void tick(), 4000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [router]);

  return null;
}
