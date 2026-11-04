import type { ApiClient } from './api-client';
import { getBestEffortPosition } from './pwa-geo';
import { createPanicSubEvent } from './pwa-panic-api';

const TRACK_INTERVAL_MS = 30_000;

export type PanicTrackControllers = {
  stop: () => void;
};

/**
 * GPS em primeiro plano enquanto o evento estiver aberto e a aba visivel (F2.S106.P4).
 * Ponto GPS cru apenas — sem APIs cobradas de mapa em loop.
 */
export function startPanicForegroundTrack(
  api: ApiClient,
  eventId: string,
  onNotice: (msg: string) => void,
): PanicTrackControllers {
  let timer: ReturnType<typeof setInterval> | null = null;
  let stopped = false;
  let sent = 0;

  const stop = () => {
    stopped = true;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const tick = async () => {
    if (stopped) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      onNotice('Rastreio GPS pausado (aba em segundo plano). O alerta permanece.');
      return;
    }
    const geo = await getBestEffortPosition(5000);
    if (stopped) return;
    if (geo.source !== 'gps') {
      onNotice(
        geo.warning ||
          'Sem GPS. Rastreio pausado; o alerta permanece. Reabra a aba ou permita localizacao.',
      );
      return;
    }
    try {
      await createPanicSubEvent(api, eventId, geo);
      sent += 1;
      onNotice(`Rastreio GPS ativo (${sent} atualizacao(oes)). Funciona com a PWA aberta.`);
    } catch {
      onNotice('Falha ao enviar posicao. Tentando de novo. O alerta permanece.');
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible') void tick();
    else onNotice('Rastreio GPS pausado (aba em segundo plano). O alerta permanece.');
  };

  void tick();
  timer = setInterval(() => void tick(), TRACK_INTERVAL_MS);
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility);
  }

  return {
    stop: () => {
      stop();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
    },
  };
}
