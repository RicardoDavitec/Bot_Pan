import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { isPwaAlarmPlaying, startPwaAlarm, stopPwaAlarm, unlockPwaAlarm } from '../../lib/pwa-alarm';
import { listReceivedEvents } from '../../lib/pwa-panic-api';

type AlarmMessage = { type?: string; eventId?: string };

/**
 * Com a PWA aberta, toca alarme quando chega um alerta de outra pessoa.
 * RN-043: o titular NUNCA recebe alarme do próprio acionamento (qualquer modo).
 * A API `/received` e o filtro `userId !== user.id` reforçam isso.
 */
export function PwaAlarmWatcher() {
  const { apiClient, user } = useAuth();
  const [eventId, setEventId] = useState<string | null>(null);
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    const unlock = () => unlockPwaAlarm();
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent<AlarmMessage>) => {
      if (event.data?.type !== 'pwa-panic-alarm') return;
      const id = event.data.eventId;
      if (!id) return;
      if (startPwaAlarm()) setEventId(id);
    };
    navigator.serviceWorker?.addEventListener('message', onMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!user) return;
    let stop = false;

    const tick = async () => {
      try {
        const rows = await listReceivedEvents(apiClient);
        if (stop) return;
        const openIds = rows
          .filter((row) => row.status === 'OPEN' && row.userId !== user.id)
          .map((row) => row.id);
        if (seen.current === null) {
          seen.current = new Set(openIds);
          return;
        }
        const fresh = openIds.find((id) => !seen.current?.has(id));
        for (const id of openIds) seen.current.add(id);
        if (fresh && !isPwaAlarmPlaying()) {
          if (startPwaAlarm()) setEventId(fresh);
        }
      } catch {
        /* sem rede: tenta de novo */
      }
    };

    void tick();
    const timer = window.setInterval(() => void tick(), 15_000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [apiClient, user]);

  if (!eventId) return null;

  return (
    <div className="pwa-alarm-banner" role="alert">
      <p>Alerta de socorro. O alarme toca enquanto esta tela está aberta.</p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          stopPwaAlarm();
          setEventId(null);
        }}
      >
        Parar alarme
      </button>
    </div>
  );
}
