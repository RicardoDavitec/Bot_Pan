import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useAuth } from '../../auth/auth-context';
import {
  loadAlarmLocalSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from '../../admin/local-settings';
import { EventsLiveMap } from '../../components/map/events-live-map';
import { EventsLiveSidebar } from '../../components/sidebar/events-live-sidebar';
import { LiveEvent } from './live-events-types';

// ── UserDetailModal ──────────────────────────────────────────────────────────
type UserInfo = { id: string; name: string; email: string; cpf: string; phone: string | null };
type ContactInfo = { id: string; name: string; phone: string | null; email: string | null; contactUserId: string | null };
type ApiClient = { request: <T>(path: string, init?: RequestInit) => Promise<T> };

function UserDetailModal({ userId, apiClient, onClose }: { userId: string; apiClient: ApiClient; onClose: () => void }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [contacts, setContacts] = useState<ContactInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiClient.request<UserInfo>(`/users/${userId}`),
      apiClient.request<ContactInfo[]>(`/contacts/for-user/${userId}`),
    ])
      .then(([u, c]) => {
        setUser(u);
        setContacts(c);
        setEditName(u.name ?? '');
        setEditPhone(u.phone ?? '');
      })
      .catch((e) => setFetchError(e instanceof Error ? e.message : 'Falha ao carregar dados'))
      .finally(() => setLoading(false));
  }, [userId, apiClient]);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    setSaveError(null);
    try {
      await apiClient.request(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editName, phone: editPhone || null }),
      });
      setUser((prev) => prev ? { ...prev, name: editName, phone: editPhone || null } : null);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Falha ao salvar');
    } finally {
      setSaving(false);
    }
  }

  const hasChanges = user && (editName !== user.name || editPhone !== (user.phone ?? ''));

  return (
    <div className="user-detail-overlay" onClick={onClose}>
      <div className="user-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="user-detail-header">
          <h3>Detalhes do Usuário</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        {loading && <div className="user-detail-loading">Carregando...</div>}
        {fetchError && <div className="alert alert-error">{fetchError}</div>}
        {user && !loading && (
          <>
            <div className="user-detail-section">
              <label className="user-detail-field">
                Nome
                <input className="user-detail-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </label>
              <label className="user-detail-field">
                Telefone
                <input
                  className="user-detail-input"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </label>
              <div className="user-detail-readonly"><span className="user-detail-label">Email: </span>{user.email}</div>
              <div className="user-detail-readonly"><span className="user-detail-label">CPF: </span>{user.cpf}</div>
            </div>
            {saveError && <div className="alert alert-error">{saveError}</div>}
            {hasChanges && (
              <button className="btn btn-primary btn-sm" type="button" disabled={saving} onClick={() => void handleSave()}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            )}
            <div className="user-detail-contacts">
              <h4>Contatos de Emergência ({contacts.length})</h4>
              {contacts.length === 0 && <p className="small" style={{ color: 'var(--muted)' }}>Sem contatos cadastrados.</p>}
              {contacts.map((c) => (
                <div key={c.id} className="user-detail-contact-item">
                  <strong>{c.name}</strong>
                  {c.phone && <span> · {c.phone}</span>}
                  {c.email && <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}> · {c.email}</span>}
                  {c.contactUserId && <span className="badge badge-active" style={{ fontSize: '0.72rem' }}>App</span>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type EventFilter = 'ALL' | 'PANIC' | 'HEALTH';
type HistoryFilter = 'live' | '20' | '50' | '2h' | '24h' | '7d';
type RadiusFilter = 'ANY' | '10' | '25' | '50' | '100';

type PersistedLiveEventsUiState = {
  filter: EventFilter;
  onlyUnanswered: boolean;
  selectedEventId: string | null;
  collapsed: boolean;
  historyFilter: HistoryFilter;
  radiusFilter: RadiusFilter;
  listScrollTop: number;
};

const MAX_EVENTS = 50;
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECTS = 3;
const ALARM_VISIBLE_MS = 14000;
const REF_CENTER = { lat: -20.5386, lng: -47.4008 };
const UI_STATE_SESSION_KEY = 'events_live_ui_state_v1';

function loadPersistedUiState(): PersistedLiveEventsUiState {
  if (typeof window === 'undefined') {
    return {
      filter: 'ALL',
      onlyUnanswered: false,
      selectedEventId: null,
      collapsed: false,
      historyFilter: 'live',
      radiusFilter: 'ANY',
      listScrollTop: 0,
    };
  }

  try {
    const raw = window.sessionStorage.getItem(UI_STATE_SESSION_KEY);
    if (!raw) throw new Error('no state');
    const parsed = JSON.parse(raw) as Partial<PersistedLiveEventsUiState>;
    return {
      filter: parsed.filter === 'PANIC' || parsed.filter === 'HEALTH' ? parsed.filter : 'ALL',
      onlyUnanswered: Boolean(parsed.onlyUnanswered),
      selectedEventId: typeof parsed.selectedEventId === 'string' ? parsed.selectedEventId : null,
      collapsed: Boolean(parsed.collapsed),
      radiusFilter:
        parsed.radiusFilter === '10' ||
        parsed.radiusFilter === '25' ||
        parsed.radiusFilter === '50' ||
        parsed.radiusFilter === '100'
          ? parsed.radiusFilter
          : 'ANY',
      historyFilter:
        parsed.historyFilter === '20' ||
        parsed.historyFilter === '50' ||
        parsed.historyFilter === '2h' ||
        parsed.historyFilter === '24h' ||
        parsed.historyFilter === '7d'
          ? parsed.historyFilter
          : 'live',
      listScrollTop: typeof parsed.listScrollTop === 'number' ? parsed.listScrollTop : 0,
    };
  } catch {
    return {
      filter: 'ALL',
      onlyUnanswered: false,
      selectedEventId: null,
      collapsed: false,
      historyFilter: 'live',
      radiusFilter: 'ANY',
      listScrollTop: 0,
    };
  }
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * r * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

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
  const persistedUiState = useMemo(() => loadPersistedUiState(), []);
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [fallbackPolling, setFallbackPolling] = useState(false);
  const [filter, setFilter] = useState<EventFilter>(persistedUiState.filter);
  const [onlyUnanswered, setOnlyUnanswered] = useState(persistedUiState.onlyUnanswered);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(persistedUiState.selectedEventId);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(persistedUiState.collapsed);
  const [error, setError] = useState<string | null>(null);
  const [alarmSettings, setAlarmSettings] = useState<AlarmLocalSettings>(() => loadAlarmLocalSettings());
  const [activeAlarmEvent, setActiveAlarmEvent] = useState<LiveEvent | null>(null);
  const [alarmVisible, setAlarmVisible] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>(persistedUiState.historyFilter);
  const [radiusFilter, setRadiusFilter] = useState<RadiusFilter>(persistedUiState.radiusFilter);
  const [listScrollTop, setListScrollTop] = useState<number>(persistedUiState.listScrollTop);
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const [pendingRecognition, setPendingRecognition] = useState<LiveEvent | null>(null);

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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const payload: PersistedLiveEventsUiState = {
      filter,
      onlyUnanswered,
      selectedEventId,
      collapsed,
      historyFilter,
      radiusFilter,
      listScrollTop,
    };
    window.sessionStorage.setItem(UI_STATE_SESSION_KEY, JSON.stringify(payload));
  }, [filter, onlyUnanswered, selectedEventId, collapsed, historyFilter, radiusFilter, listScrollTop]);

  const loadHistory = useCallback(() => {
    if (historyFilter === 'live') return;
    const now = new Date();
    const params = new URLSearchParams();
    if (historyFilter === '20') { params.set('limit', '20'); }
    else if (historyFilter === '50') { params.set('limit', '50'); }
    else if (historyFilter === '2h') { params.set('since', new Date(now.getTime() - 2 * 3600 * 1000).toISOString()); params.set('limit', '200'); }
    else if (historyFilter === '24h') { params.set('since', new Date(now.getTime() - 24 * 3600 * 1000).toISOString()); params.set('limit', '500'); }
    else if (historyFilter === '7d') { params.set('since', new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString()); params.set('limit', '500'); }

    apiClient.request<LiveEvent[]>(`/panic-events/admin?${params.toString()}`)
      .then((data) => {
        setEvents(data);
        knownEventIdsRef.current = new Set(data.map((e) => e.id));
      })
      .catch(() => {});
  }, [historyFilter, apiClient]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const filterMatch = filter === 'ALL' || event.eventType === filter;
      const unansweredMatch = !onlyUnanswered || event.status === 'OPEN';
      const radiusMatch =
        radiusFilter === 'ANY' ||
        (Number.isFinite(event.latitude) && Number.isFinite(event.longitude)
          ? haversineKm(
              { lat: REF_CENTER.lat, lng: REF_CENTER.lng },
              { lat: event.latitude as number, lng: event.longitude as number },
            ) <= Number(radiusFilter)
          : false);

      return filterMatch && unansweredMatch && radiusMatch;
    });
  }, [events, filter, onlyUnanswered, radiusFilter]);

  const selectedEventExists = selectedEventId && filteredEvents.some((event) => event.id === selectedEventId);
  const effectiveSelectedEventId = selectedEventExists ? selectedEventId : filteredEvents[0]?.id ?? null;
  const selectedEvent = effectiveSelectedEventId
    ? events.find((event) => event.id === effectiveSelectedEventId) ?? null
    : null;
  const canResolveSelected = !!selectedEvent && selectedEvent.status === 'OPEN';

  useEffect(() => {
    if (hoveredEventId && !filteredEvents.some((event) => event.id === hoveredEventId)) {
      setHoveredEventId(null);
    }
  }, [filteredEvents, hoveredEventId]);

  useEffect(() => {
    if (pendingRecognition && !events.some((event) => event.id === pendingRecognition.id)) {
      setPendingRecognition(null);
    }
  }, [events, pendingRecognition]);

  async function recognizeSelected() {
    if (!selectedEvent) return;
    if (selectedEvent.status !== 'OPEN') {
      setError('Apenas eventos em aberto podem ser reconhecidos.');
      return;
    }

    setPendingRecognition(selectedEvent);
  }

  async function confirmRecognizeSelected() {
    if (!pendingRecognition) return;
    setError(null);
    try {
      await apiClient.request(`/panic-events/${pendingRecognition.id}/acknowledge`, { method: 'POST' });
      setEvents((prev) =>
        prev.map((event) =>
          event.id === pendingRecognition.id && event.status === 'OPEN'
            ? { ...event, status: 'ACKNOWLEDGED' }
            : event,
        ),
      );
      setPendingRecognition(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao reconhecer evento no backend');
    }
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
          <button
            className="btn btn-sm btn-success"
            type="button"
            onClick={() => void recognizeSelected()}
            disabled={!canResolveSelected}
            title={!canResolveSelected ? 'Selecione um evento em aberto para reconhecer' : 'Reconhecer selecionado'}
          >
            Reconhecer selecionado
          </button>
          <select
            className="select-sm"
            value={historyFilter}
            title="Exibir eventos"
            onChange={(e) => {
              const v = e.target.value as typeof historyFilter;
              setHistoryFilter(v);
              if (v === 'live') {
                // Volta para modo ao vivo — SSE recarregará eventos novos
                setEvents([]);
                knownEventIdsRef.current = new Set();
              }
            }}
          >
            <option value="live">Ao vivo</option>
            <option value="20">Últimos 20</option>
            <option value="50">Últimos 50</option>
            <option value="2h">Últimas 2h</option>
            <option value="24h">Últimas 24h</option>
            <option value="7d">Últimos 7 dias</option>
          </select>
          <select
            className="select-sm"
            value={radiusFilter}
            title="Abrangência geográfica em km a partir do centro de Franca"
            onChange={(e) => setRadiusFilter(e.target.value as RadiusFilter)}
          >
            <option value="ANY">Sem raio</option>
            <option value="10">Até 10 km</option>
            <option value="25">Até 25 km</option>
            <option value="50">Até 50 km</option>
            <option value="100">Até 100 km</option>
          </select>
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
          canResolveSelected={canResolveSelected}
          onViewUser={(userId) => setViewUserId(userId)}
          listScrollTop={listScrollTop}
          onListScroll={setListScrollTop}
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
      {viewUserId && (
        <UserDetailModal
          userId={viewUserId}
          apiClient={apiClient}
          onClose={() => setViewUserId(null)}
        />
      )}

      {pendingRecognition && (
        <div className="recognize-overlay" onClick={() => setPendingRecognition(null)}>
          <div className="recognize-modal" onClick={(e) => e.stopPropagation()}>
            <div className="recognize-modal-header">
              <h3>Confirmar reconhecimento</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPendingRecognition(null)}>
                ✕
              </button>
            </div>
            <p>
              Confirme apenas se deseja reconhecer o evento abaixo.
            </p>
            <div className="recognize-summary">
              <strong>{pendingRecognition.eventType === 'PANIC' ? 'Panico' : 'Saude'}</strong>
              <span className={`badge ${pendingRecognition.status === 'OPEN' ? 'badge-error' : 'badge-pending'}`}>
                {pendingRecognition.status}
              </span>
              <div>{pendingRecognition.user?.name ?? pendingRecognition.userId}</div>
              <div>{new Date(pendingRecognition.createdAt).toLocaleString('pt-BR')}</div>
            </div>
            <div className="recognize-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setPendingRecognition(null)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-success" onClick={() => void confirmRecognizeSelected()}>
                Confirmar reconhecimento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
