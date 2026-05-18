import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from '../../admin/local-settings';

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
const ALARM_VISIBLE_MS = 14000;

function playAlertTone(eventType: string) {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  const ctx = new window.AudioContext();
  const base = eventType === 'HEALTH' ? 740 : 920;

  // Sequencia curta para alarmar sem manter audio continuo.
  [0, 0.22, 0.46].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
    osc.frequency.value = base + idx * 70;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const start = ctx.currentTime + offset;
    gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
    osc.start(start);
    osc.stop(start + 0.2);
  });

  setTimeout(() => {
    void ctx.close();
  }, 1200);
}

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
  const [alarmSettings, setAlarmSettings] = useState<AlarmLocalSettings>(() => loadAlarmLocalSettings());
  const [activeAlarmEvent, setActiveAlarmEvent] = useState<LiveEvent | null>(null);
  const [alarmVisible, setAlarmVisible] = useState(false);
  const alarmSettingsRef = useRef<AlarmLocalSettings>(alarmSettings);
  const reconnectCount = useRef(0);
  const esRef = useRef<EventSource | null>(null);
  const knownEventIdsRef = useRef<Set<string>>(new Set());
  const alarmHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    alarmSettingsRef.current = alarmSettings;
  }, [alarmSettings]);

  function updateAlarmSettings(patch: Partial<AlarmLocalSettings>) {
    setAlarmSettings((prev) => {
      const next = { ...prev, ...patch };
      saveAlarmLocalSettings(next);
      return next;
    });
  }

  function triggerAlarm(event: LiveEvent) {
    if (event.eventType !== 'PANIC' && event.eventType !== 'HEALTH') return;

    if (alarmSettingsRef.current.soundEnabled) {
      playAlertTone(event.eventType);
    }

    if (alarmSettingsRef.current.visualEnabled) {
      setActiveAlarmEvent(event);
      setAlarmVisible(true);
      if (alarmHideTimerRef.current) {
        clearTimeout(alarmHideTimerRef.current);
      }
      alarmHideTimerRef.current = setTimeout(() => {
        setAlarmVisible(false);
      }, ALARM_VISIBLE_MS);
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
      // EventSource does not support headers natively; use query param for token
      const url = `/api/panic-events/stream?token=${encodeURIComponent(token)}`;
      const es = new EventSource(url);
      esRef.current = es;

      es.onopen = () => {
        setConnected(true);
        setFallbackPolling(false);
        reconnectCount.current = 0;
      };

      es.onmessage = (e) => {
        try {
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

        // Continua tentando SSE mesmo em fallback para retornar ao modo em tempo real.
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

  // Fallback: polling a cada 5s se SSE falhou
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

  useEffect(() => {
    return () => {
      if (alarmHideTimerRef.current) {
        clearTimeout(alarmHideTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Eventos ao Vivo</h2>
        <div className="row wrap">
          <p>
            {fallbackPolling ? (
              <span className="badge badge-pending">Polling (SSE indisponível)</span>
            ) : connected ? (
              <span className="badge badge-active">● Conectado</span>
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
              {alarmSettings.soundEnabled ? '🔊 Som ligado' : '🔇 Som desligado'}
            </button>
            <button
              className={`btn btn-sm ${alarmSettings.visualEnabled ? 'btn-danger' : 'btn-ghost'}`}
              type="button"
              onClick={() => updateAlarmSettings({ visualEnabled: !alarmSettings.visualEnabled })}
              title="Alarme visual"
            >
              {alarmSettings.visualEnabled ? '🚨 Alerta visual ligado' : '🚫 Alerta visual desligado'}
            </button>
          </div>
        </div>
      </div>

      {alarmVisible && activeAlarmEvent && (
        <div className={`alarm-banner ${activeAlarmEvent.eventType === 'PANIC' ? 'alarm-banner-panic' : 'alarm-banner-health'}`}>
          <div>
            <strong>ALERTA IMEDIATO: {activeAlarmEvent.eventType === 'PANIC' ? 'PANICO' : 'SAUDE'}</strong>
            <div className="small">Novo evento em {new Date(activeAlarmEvent.createdAt).toLocaleTimeString('pt-BR')}</div>
          </div>
          <button className="btn btn-sm btn-ghost" type="button" onClick={() => setAlarmVisible(false)}>
            Dispensar
          </button>
        </div>
      )}

      {events.length === 0 ? (
        <div className="empty-state">Nenhum evento recebido ainda.</div>
      ) : (
        <div className="table-wrapper">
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
        </div>
      )}
    </>
  );
}
