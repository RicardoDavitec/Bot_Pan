import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { ensureEmergencyAlarmAudio, startEmergencyAlarm } from '../../admin/emergency-alarm';
import { useLiveEventAlarm } from '../../admin/use-live-event-alarm';
import { EmergencyAlarmBanner } from '../../components/admin/emergency-alarm-banner';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { uiGlyph } from '../../lib/ui-glyphs';
import { shouldAlarmOnReconcile } from './live-events-types';
import { AjudaIcone } from '../../components/ajuda-icone';

type LiveEvent = {
  id: string;
  userId: string;
  eventType: string;
  status: string;
  triggerMode?: string;
  healthRiskProfile?: string;
  addressCity?: string;
  addressState?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
};

const MAX_EVENTS = 50;
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECTS = 3;
const RECONCILE_INTERVAL_MS = 30_000;

function eventTypeLabel(type: string) {
  if (type === 'HEALTH') return { label: 'Saúde', cls: 'badge-pending' };
  return { label: 'Pânico', cls: 'badge-error' };
}

function statusLabel(status: string) {
  if (status === 'OPEN') return { label: 'Aberto', cls: 'badge-error' };
  if (status === 'ACKNOWLEDGED') return { label: 'Em atendimento', cls: 'badge-pending' };
  if (status === 'RESOLVED') return { label: 'Resolvido', cls: 'badge-active' };
  return { label: status, cls: '' };
}

export function AdminEventsPage() {
  const { accessToken } = useAuth();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [fallbackPolling, setFallbackPolling] = useState(false);
  const {
    alarmSettings,
    activeAlarmEvent,
    alarmVisible,
    audioReady,
    updateAlarmSettings,
    triggerAlarm,
    dismissAlarm,
  } = useLiveEventAlarm();
  const reconnectCount = useRef(0);
  const esRef = useRef<EventSource | null>(null);
  /** S2.P7: replay do que chegou enquanto o stream estava caido. */
  const lastEventIdRef = useRef<string | null>(null);
  const knownEventIdsRef = useRef<Set<string>>(new Set());

  function reconcile(data: LiveEvent[]) {
    for (const item of data) {
      if (!knownEventIdsRef.current.has(item.id) && !shouldAlarmOnReconcile(item)) {
        knownEventIdsRef.current.add(item.id);
      }
      ingestEvent(item);
    }
  }

  function ingestEvent(event: LiveEvent) {
    const alreadyKnown = knownEventIdsRef.current.has(event.id);
    knownEventIdsRef.current.add(event.id);
    setEvents((prev) => {
      const index = prev.findIndex((item) => item.id === event.id);
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...next[index], ...event };
        return next;
      }
      return [event, ...prev].slice(0, MAX_EVENTS);
    });

    if (!alreadyKnown) {
      triggerAlarm(event);
    }
  }

  useEffect(() => {
    if (!accessToken) return;

    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      if (esRef.current) {
        esRef.current.close();
      }
      const token = accessToken;
      if (!token) {
        return;
      }
      const resume = lastEventIdRef.current ? `&lastEventId=${encodeURIComponent(lastEventIdRef.current)}` : '';
      const url = `/api/panic-events/stream?token=${encodeURIComponent(token)}${resume}`;
      const es = new EventSource(url);
      esRef.current = es;

      es.onopen = () => {
        setConnected(true);
        setFallbackPolling(false);
        reconnectCount.current = 0;
      };

      es.onmessage = (e) => {
        try {
          if (e.lastEventId) lastEventIdRef.current = e.lastEventId;
          const data = JSON.parse(e.data as string) as LiveEvent;
          ingestEvent(data);
        } catch (_) {}
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        reconnectCount.current += 1;
        if (reconnectCount.current >= MAX_RECONNECTS) {
          setFallbackPolling(true);
        }

        reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
      };
    }

    connect();

    return () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      esRef.current?.close();
    };
  }, [accessToken]);

  // S2.P7 (SUG-009): reconciliacao de 30 s mesmo com SSE ativo; evento perdido entra e dispara alarme.
  useEffect(() => {
    if (!accessToken) return;
    const id = setInterval(async () => {
      try {
        const res = await fetch('/api/panic-events/admin?limit=50', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.ok) {
          const data = (await res.json()) as LiveEvent[];
          reconcile(data);
        }
      } catch (_) {}
    }, RECONCILE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [accessToken]);

  useEffect(() => {
    if (!fallbackPolling) return;
    const id = setInterval(async () => {
      try {
        const res = await fetch('/api/panic-events?limit=10', {
          headers: { Authorization: `Bearer ${accessToken ?? ''}` },
        });
        if (res.ok) {
          const data = (await res.json()) as LiveEvent[];
          data.forEach((item) => ingestEvent(item));
        }
      } catch (_) {}
    }, 5000);
    return () => clearInterval(id);
  }, [fallbackPolling, accessToken]);

  return (
    <>
      <div className="page-header">
        <h2>EVENTOS: <AjudaIcone id="operador-fila" /></h2>
        <div className="row wrap">
          <p>
            {fallbackPolling ? (
              <span className="badge badge-pending">Polling (SSE indisponível)</span>
            ) : connected ? (
              <span className="badge badge-active">{uiGlyph('live')} Conectado</span>
            ) : (
              <span className="badge badge-error">Reconectando...</span>
            )}
          </p>
          <div className="row">
            <button
              className={`btn btn-sm ${alarmSettings.soundEnabled ? 'btn-primary' : 'btn-ghost'}`}
              type="button"
              onClick={() => updateAlarmSettings({ soundEnabled: !alarmSettings.soundEnabled })}
              title="Alarme sonoro"
            >
              {alarmSettings.soundEnabled ? `${uiGlyph('audioOn')} Som ligado` : `${uiGlyph('audioOff')} Som desligado`}
            </button>
            <button
              className={`btn btn-sm ${alarmSettings.visualEnabled ? 'btn-danger' : 'btn-ghost'}`}
              type="button"
              onClick={() => updateAlarmSettings({ visualEnabled: !alarmSettings.visualEnabled })}
              title="Alarme visual"
            >
              {alarmSettings.visualEnabled ? `${uiGlyph('alarm')} Alerta visual ligado` : `${uiGlyph('alarmOff')} Alerta visual desligado`}
            </button>
          </div>
        </div>
      </div>

      {activeAlarmEvent && (
        <EmergencyAlarmBanner
          visible={alarmVisible}
          eventType={activeAlarmEvent.eventType}
          createdAt={activeAlarmEvent.createdAt}
          audioReady={audioReady}
          soundEnabled={alarmSettings.soundEnabled}
          onDismiss={dismissAlarm}
          onUnlockAudio={() => {
            void ensureEmergencyAlarmAudio().then((ctx) => {
              if (ctx && activeAlarmEvent) {
                void startEmergencyAlarm(activeAlarmEvent.eventType);
              }
            });
          }}
        />
      )}

      {events.length === 0 ? (
        <div className="empty-state">Nenhum evento recebido ainda.</div>
      ) : (
        <CrudTableWrap>
          <table className="data-table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Usuário</th>
                <th>Perfil de Risco</th>
                <th>Localização</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => {
                const et = eventTypeLabel(ev.eventType);
                const st = statusLabel(ev.status);
                return (
                  <tr key={ev.id}>
                    <td>{new Date(ev.createdAt).toLocaleTimeString('pt-BR')}</td>
                    <td><span className={`badge ${et.cls}`}>{et.label}</span></td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{ev.userId}</td>
                    <td>{ev.healthRiskProfile ?? '—'}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {ev.addressCity ? `${ev.addressCity}/${ev.addressState}` : (ev.latitude ? `${ev.latitude.toFixed(4)}, ${ev.longitude?.toFixed(4)}` : '—')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CrudTableWrap>
      )}
    </>
  );
}
