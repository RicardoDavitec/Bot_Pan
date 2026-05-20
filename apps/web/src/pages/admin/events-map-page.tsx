import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from '../../admin/local-settings';
import { EventsLiveMap } from '../../components/map/events-live-map';
import { EventsLiveSidebar } from '../../components/sidebar/events-live-sidebar';
import { LiveEvent } from './live-events-types';

type EventFilter = 'ALL' | 'PANIC' | 'HEALTH';

const MAX_EVENTS = 50;
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECTS = 3;
const ALARM_VISIBLE_MS = 14000;

function playAlertTone(eventType: string) {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  const ctx = new window.AudioContext();
  const base = eventType === 'HEALTH' ? 740 : 920;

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

export function EventsMapPage() {
  const { accessToken, apiClient } = useAuth();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [fallbackPolling, setFallbackPolling] = useState(false);
  const [filter, setFilter] = useState<EventFilter>('ALL');
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      if (!token) return;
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
        } catch {
          // Ignora payload invalido para manter stream vivo.
        }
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
      if (reconnectTimer) clearTimeout(reconnectTimer);
      esRef.current?.close();
    };
  }, [accessToken]);

  useEffect(() => {
    if (!fallbackPolling) return;

    const id = setInterval(async () => {
      try {
        const data = await apiClient.request<LiveEvent[]>('/panic-events');
        data.forEach((item) => ingestEvent(item));
      } catch {
        // Mantem polling tentando recuperar em background.
      }
    }, 5000);

    return () => clearInterval(id);
  }, [apiClient, fallbackPolling]);

  useEffect(() => {
    return () => {
      if (alarmHideTimerRef.current) clearTimeout(alarmHideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const filterMatch = filter === 'ALL' || event.eventType === filter;
      const unansweredMatch = !onlyUnanswered || event.status === 'OPEN';
      return filterMatch && unansweredMatch;
    });
  }, [events, filter, onlyUnanswered]);

  const selectedEventExists = selectedEventId && filteredEvents.some((event) => event.id === selectedEventId);
  const effectiveSelectedEventId = selectedEventExists ? selectedEventId : filteredEvents[0]?.id ?? null;

  useEffect(() => {
    if (hoveredEventId && !filteredEvents.some((event) => event.id === hoveredEventId)) {
      setHoveredEventId(null);
    }
  }, [filteredEvents, hoveredEventId]);

  async function recognizeSelected() {
    if (!effectiveSelectedEventId) return;
    setError(null);
    try {
      await apiClient.request(`/panic-events/${effectiveSelectedEventId}/acknowledge`, { method: 'POST' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao reconhecer evento no backend');
      return;
    }

    setEvents((prev) =>
      prev.map((event) =>
        event.id === effectiveSelectedEventId && event.status === 'OPEN'
          ? { ...event, status: 'ACKNOWLEDGED' }
          : event,
      ),
    );
    setError(null);
  }

  return (
    <div className="events-live-page">
      <div className="events-live-topbar">
        <div>
          <h2>Eventos ao Vivo</h2>
          <p>
            {fallbackPolling ? (
              <span className="badge badge-pending">Polling (SSE indisponivel)</span>
            ) : connected ? (
              <span className="badge badge-active">● Conectado em tempo real</span>
            ) : (
              <span className="badge badge-error">Reconectando stream...</span>
            )}
          </p>
        </div>

        <div className="row">
          <button
            className={`btn btn-sm ${alarmSettings.soundEnabled ? 'btn-primary' : 'btn-ghost'}`}
            type="button"
            onClick={() => updateAlarmSettings({ soundEnabled: !alarmSettings.soundEnabled })}
          >
            {alarmSettings.soundEnabled ? 'Som ligado' : 'Som desligado'}
          </button>
          <button
            className={`btn btn-sm ${alarmSettings.visualEnabled ? 'btn-danger' : 'btn-ghost'}`}
            type="button"
            onClick={() => updateAlarmSettings({ visualEnabled: !alarmSettings.visualEnabled })}
          >
            {alarmSettings.visualEnabled ? 'Alerta visual ligado' : 'Alerta visual desligado'}
          </button>
          <button className="btn btn-sm btn-success" type="button" onClick={() => void recognizeSelected()}>
            Reconhecer selecionado
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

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

      <div className="events-live-layout">
        <EventsLiveSidebar
          collapsed={collapsed}
          selectedEventId={effectiveSelectedEventId}
          hoveredEventId={hoveredEventId}
          events={filteredEvents}
          filter={filter}
          onlyUnanswered={onlyUnanswered}
          onToggleCollapsed={() => setCollapsed((prev) => !prev)}
          onSelectEvent={(id) => setSelectedEventId(id || null)}
          onHoverEvent={setHoveredEventId}
          onFilterChange={setFilter}
          onToggleOnlyUnanswered={() => setOnlyUnanswered((prev) => !prev)}
          onResolveSelected={() => void recognizeSelected()}
        />

        <section className="events-live-map-wrapper">
          <EventsLiveMap
            apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
            events={filteredEvents}
            selectedEventId={effectiveSelectedEventId}
            hoveredEventId={hoveredEventId}
            onSelectEvent={(id) => setSelectedEventId(id || null)}
            onHoverEvent={setHoveredEventId}
          />
        </section>
      </div>
    </div>
  );
}
