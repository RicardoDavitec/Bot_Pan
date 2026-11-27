import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useAuth } from '../../auth/auth-context';
import { ensureEmergencyAlarmAudio, startEmergencyAlarm, stopEmergencyAlarm } from '../../admin/emergency-alarm';
import { useLiveEventAlarm } from '../../admin/use-live-event-alarm';
import { EmergencyAlarmBanner } from '../../components/admin/emergency-alarm-banner';
import { OperatorCloseModal } from '../../components/admin/operator-close-modal';
import { EventsLiveMap, type LiveMapStation } from '../../components/map/events-live-map';
import { EventsMapControls } from '../../components/map/events-map-controls';
import { EventsLiveSidebar } from '../../components/sidebar/events-live-sidebar';
import { useBreakpoint, useFinePointerHover } from '../../hooks/use-breakpoint';
import { groupLiveEvents } from '../../lib/group-live-events';
import {
  DEFAULT_STATION_VISIBILITY,
  DEFAULT_TRAIL_VISIBILITY,
  filterMapStations,
  type StationVisibility,
  type TrailVisibility,
} from '../../lib/events-map-filters';
import { normalizeLocationTrail } from '../../lib/location-trail';
import { uiGlyph } from '../../lib/ui-glyphs';
import {
  DEFAULT_MAP_POI_FLAGS,
  mapPoiFlagsFromSettings,
  type MapPoiFlags,
} from '../../lib/google-map-poi-styles';
import { LiveEvent, canAdminAcknowledgeStatus, shouldAlarmOnReconcile, statusLabel } from './live-events-types';
import { EventsLiveSamuColumn } from '../../components/samu/events-live-samu-column';
import { useCoverageCapabilities } from '../../hooks/use-coverage-capabilities';
import { useSamuCapabilities } from '../../hooks/use-samu-capabilities';

// ── UserDetailModal ──────────────────────────────────────────────────────────
type UserInfo = { id: string; name: string; email: string; cpf: string; phone: string | null };
type ContactInfo = { id: string; name: string; phone: string | null; email: string | null; contactUserId: string | null; status?: string };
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
        setContacts(c.filter((contact) => contact.status !== 'ENCERRADO'));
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
    <div className="user-detail-overlay elemento" onClick={onClose} data-maint-id="musua1">
      <span className="maint-tag">musua1</span>
      <div className="user-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="user-detail-header">
          <h3>Detalhes do Usuário</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>{uiGlyph('close')}</button>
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
  samuColumnCollapsed: boolean;
  historyFilter: HistoryFilter;
  radiusFilter: RadiusFilter;
  listScrollTop: number;
  trailVisibility: TrailVisibility;
  stationVisibility: StationVisibility;
};

const MAX_EVENTS = 50;
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECTS = 3;
const RECONCILE_INTERVAL_MS = 30_000;
const REF_CENTER = { lat: -20.5386, lng: -47.4008 };
const UI_STATE_SESSION_KEY = 'events_live_ui_state_v3';

type SheetSnap = 'half' | 'full';

function loadPersistedUiState(isDesktop: boolean): PersistedLiveEventsUiState {
  const defaults: PersistedLiveEventsUiState = {
    filter: 'ALL',
    onlyUnanswered: false,
    selectedEventId: null,
    collapsed: isDesktop ? false : true,
    samuColumnCollapsed: isDesktop ? false : true,
    historyFilter: 'live',
    radiusFilter: 'ANY',
    listScrollTop: 0,
    trailVisibility: { ...DEFAULT_TRAIL_VISIBILITY },
    stationVisibility: { ...DEFAULT_STATION_VISIBILITY },
  };

  if (typeof window === 'undefined') {
    return defaults;
  }

  try {
    const raw = window.sessionStorage.getItem(UI_STATE_SESSION_KEY);
    if (!raw) throw new Error('no state');
    const parsed = JSON.parse(raw) as Partial<PersistedLiveEventsUiState>;
    const trail = parsed.trailVisibility;
    const stationVis = parsed.stationVisibility;
    return {
      filter: parsed.filter === 'PANIC' || parsed.filter === 'HEALTH' ? parsed.filter : 'ALL',
      onlyUnanswered: Boolean(parsed.onlyUnanswered),
      selectedEventId: typeof parsed.selectedEventId === 'string' ? parsed.selectedEventId : null,
      collapsed: isDesktop ? Boolean(parsed.collapsed) : true,
      samuColumnCollapsed: isDesktop ? Boolean(parsed.samuColumnCollapsed) : true,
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
      trailVisibility: {
        healthStations: trail?.healthStations !== false,
        panicStations: trail?.panicStations !== false,
        users: trail?.users !== false,
      },
      stationVisibility: {
        showAtOperationalBase: stationVis?.showAtOperationalBase !== false,
        showInGarage: stationVis?.showInGarage !== false,
      },
    };
  } catch {
    return defaults;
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

export function EventsMapPage() {
  const { accessToken, apiClient } = useAuth();
  const [closingEventId, setClosingEventId] = useState<string | null>(null);
  const breakpoint = useBreakpoint();
  const enableHover = useFinePointerHover();
  const isDesktop = breakpoint === 'desktop';
  const isMobile = breakpoint === 'mobile';
  const isTablet = breakpoint === 'tablet';
  const persistedUiState = useMemo(() => loadPersistedUiState(isDesktop), [isDesktop]);
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [fallbackPolling, setFallbackPolling] = useState(false);
  const [filter, setFilter] = useState<EventFilter>(persistedUiState.filter);
  const [onlyUnanswered, setOnlyUnanswered] = useState(persistedUiState.onlyUnanswered);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(persistedUiState.selectedEventId);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(persistedUiState.collapsed);
  const [samuColumnCollapsed, setSamuColumnCollapsed] = useState(persistedUiState.samuColumnCollapsed);
  const samuCaps = useSamuCapabilities();
  const { data: coverage } = useCoverageCapabilities(accessToken ?? null);
  const panicChatEnabled = coverage.capabilities.chat;
  const samuChatEnabled = coverage.capabilities.samu;
  const [error, setError] = useState<string | null>(null);
  const {
    alarmSettings,
    activeAlarmEvent,
    alarmVisible,
    audioReady,
    updateAlarmSettings,
    triggerAlarm,
    dismissAlarm,
  } = useLiveEventAlarm();
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>(persistedUiState.historyFilter);
  const [radiusFilter, setRadiusFilter] = useState<RadiusFilter>(persistedUiState.radiusFilter);
  const [listScrollTop, setListScrollTop] = useState<number>(persistedUiState.listScrollTop);
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const [pendingRecognition, setPendingRecognition] = useState<LiveEvent | null>(null);
  const [roomEventId, setRoomEventId] = useState<string | null>(null);
  const roomAlarmSince = useRef(new Date().toISOString());
  useEffect(() => {
    if (!accessToken) return;
    let stop = false;
    const tick = async () => {
      try {
        const rows = await apiClient.request<{ id: string; roomOpenedAt: string }[]>(
          `/panic-events/rooms/pending?since=${encodeURIComponent(roomAlarmSince.current)}`,
        );
        if (stop || rows.length === 0) return;
        const last = rows[rows.length - 1];
        if (last?.roomOpenedAt) roomAlarmSince.current = last.roomOpenedAt;
        const room = rows[0];
        if (!room) return;
        void startEmergencyAlarm('PANIC');
        window.setTimeout(() => stopEmergencyAlarm(false), 8000);
        setRoomEventId(room.id);
        setSamuColumnCollapsed(false);
        if (!isDesktop) setSamuOverlayOpen(true);
      } catch {
        /* sem sala nova */
      }
    };
    const timer = window.setInterval(() => void tick(), 4000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [accessToken, apiClient, isDesktop]);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [mapStations, setMapStations] = useState<LiveMapStation[]>([]);
  const [mapPoiFlags, setMapPoiFlags] = useState<MapPoiFlags>(DEFAULT_MAP_POI_FLAGS);
  const [trailVisibility, setTrailVisibility] = useState<TrailVisibility>(
    persistedUiState.trailVisibility,
  );
  const [stationVisibility, setStationVisibility] = useState<StationVisibility>(
    persistedUiState.stationVisibility,
  );
  const [overlayPanelOpen, setOverlayPanelOpen] = useState(false);
  const [samuOverlayOpen, setSamuOverlayOpen] = useState(false);
  const [sheetSnap, setSheetSnap] = useState<SheetSnap>('half');

  const reconnectCount = useRef(0);
  const esRef = useRef<EventSource | null>(null);
  /** S2.P7: replay do que chegou enquanto o stream estava caido. */
  const lastEventIdRef = useRef<string | null>(null);
  const stationsEsRef = useRef<EventSource | null>(null);
  const [stationsSseConnected, setStationsSseConnected] = useState(false);
  const knownEventIdsRef = useRef<Set<string>>(new Set());

  function reconcile(data: LiveEvent[]) {
    for (const item of data) {
      if (!knownEventIdsRef.current.has(item.id) && !shouldAlarmOnReconcile(item)) {
        knownEventIdsRef.current.add(item.id);
      }
      ingestEvent(item);
    }
  }

  function ingestEvent(rawEvent: LiveEvent) {
    const event: LiveEvent = {
      ...rawEvent,
      locationTrail: normalizeLocationTrail(rawEvent.locationTrail),
    };
    const alreadyKnown = knownEventIdsRef.current.has(event.id);
    knownEventIdsRef.current.add(event.id);

    setEvents((prev) => {
      const index = prev.findIndex((item) => item.id === event.id);
      if (index >= 0) {
        const next = [...prev];
        const incomingTrail = normalizeLocationTrail(event.locationTrail);
        const existingTrail = normalizeLocationTrail(next[index].locationTrail);
        const mergedTrail = incomingTrail.length >= existingTrail.length ? incomingTrail : existingTrail;
        next[index] = { ...next[index], ...event, locationTrail: mergedTrail };
        return next;
      }
      return [event, ...prev].slice(0, MAX_EVENTS);
    });

    if (!alreadyKnown) {
      triggerAlarm(event);
    }
  }

  useEffect(() => {
    if (!accessToken || historyFilter !== 'live') return;

    apiClient
      .request<LiveEvent[]>('/panic-events/admin?limit=50')
      .then((data) => {
        // Marca como conhecidos antes de ingerir para nao disparar alarme retroativo.
        data.forEach((item) => knownEventIdsRef.current.add(item.id));
        data.forEach((item) => ingestEvent(item));
      })
      .catch(() => {
        // Mantem SSE/polling como fallback se a carga inicial falhar.
      });
  }, [accessToken, apiClient, historyFilter]);

  useEffect(() => {
    if (!accessToken) return;
    const headers: HeadersInit = { Authorization: `Bearer ${accessToken}` };
    fetch('/api/admin/config', { credentials: 'include', headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg) setMapPoiFlags(mapPoiFlagsFromSettings(cfg));
      })
      .catch(() => undefined);
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let sseWatch: ReturnType<typeof setTimeout> | null = null;

    async function loadStations() {
      try {
        const data = await apiClient.request<LiveMapStation[]>('/stations/map');
        if (!cancelled) setMapStations(data);
      } catch {
        // Mapa de eventos continua mesmo se estacoes falharem.
      }
    }

    function startPollingFallback() {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        void loadStations();
      }, 15000);
    }

    function stopPollingFallback() {
      if (!pollTimer) return;
      clearInterval(pollTimer);
      pollTimer = null;
    }

    void loadStations();

    const token = accessToken;
    if (token) {
      const url = `/api/stations/stream?token=${encodeURIComponent(token)}`;
      const es = new EventSource(url);
      stationsEsRef.current = es;

      es.onopen = () => {
        setStationsSseConnected(true);
        if (sseWatch) {
          clearTimeout(sseWatch);
          sseWatch = null;
        }
        stopPollingFallback();
      };

      es.onmessage = (event) => {
        try {
          const update = JSON.parse(event.data as string) as LiveMapStation;
          setMapStations((current) => {
            const index = current.findIndex((row) => row.id === update.id);
            if (index === -1) return [...current, update];
            const next = current.slice();
            next[index] = { ...next[index], ...update };
            return next;
          });
        } catch {
          // Ignora payload invalido.
        }
      };

      es.onerror = () => {
        setStationsSseConnected(false);
        es.close();
        stationsEsRef.current = null;
        startPollingFallback();
      };

      sseWatch = setTimeout(() => {
        if (!cancelled) startPollingFallback();
      }, 8000);
    } else {
      startPollingFallback();
    }

    return () => {
      cancelled = true;
      if (sseWatch) clearTimeout(sseWatch);
      stopPollingFallback();
      stationsEsRef.current?.close();
      stationsEsRef.current = null;
    };
  }, [accessToken, apiClient]);

  useEffect(() => {
    if (!accessToken) return;

    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      if (esRef.current) {
        esRef.current.close();
      }

      const token = accessToken;
      if (!token) return;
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

  // S2.P7 (SUG-009): reconciliacao de 30 s mesmo com SSE ativo; evento perdido entra e dispara alarme.
  useEffect(() => {
    if (!accessToken || historyFilter !== 'live') return;
    const id = setInterval(() => {
      apiClient
        .request<LiveEvent[]>('/panic-events/admin?limit=50')
        .then((data) => reconcile(data))
        .catch(() => undefined);
    }, RECONCILE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [accessToken, apiClient, historyFilter]);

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
      samuColumnCollapsed,
      historyFilter,
      radiusFilter,
      listScrollTop,
      trailVisibility,
      stationVisibility,
    };
    window.sessionStorage.setItem(UI_STATE_SESSION_KEY, JSON.stringify(payload));
  }, [
    filter,
    onlyUnanswered,
    selectedEventId,
    collapsed,
    samuColumnCollapsed,
    historyFilter,
    radiusFilter,
    listScrollTop,
    trailVisibility,
    stationVisibility,
  ]);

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
    const filtered = events.filter((event) => {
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

    return groupLiveEvents(filtered);
  }, [events, filter, onlyUnanswered, radiusFilter]);

  const filteredMapStations = useMemo(
    () => filterMapStations(mapStations, filter, stationVisibility),
    [mapStations, filter, stationVisibility],
  );

  const openEventsCount = useMemo(
    () => filteredEvents.filter((event) => event.status === 'OPEN').length,
    [filteredEvents],
  );

  useEffect(() => {
    if (isDesktop) return;
    setOverlayPanelOpen(false);
    setSamuOverlayOpen(false);
    setSheetSnap('half');
  }, [isDesktop, isMobile, isTablet]);

  const handleSelectEvent = useCallback(
    (eventId: string) => {
      setSelectedEventId(eventId || null);
      if (!isDesktop) {
        setOverlayPanelOpen(false);
      }
    },
    [isDesktop],
  );

  const closeOverlayPanel = useCallback(() => {
    setOverlayPanelOpen(false);
    setSheetSnap('half');
  }, []);

  const openOverlayPanel = useCallback(() => {
    setSamuOverlayOpen(false);
    setOverlayPanelOpen(true);
    setSheetSnap('half');
  }, []);

  const openSamuOverlay = useCallback(() => {
    setOverlayPanelOpen(false);
    setSamuOverlayOpen(true);
  }, []);

  const closeSamuOverlay = useCallback(() => {
    setSamuOverlayOpen(false);
  }, []);

  const toggleSheetSnap = useCallback(() => {
    setSheetSnap((prev) => (prev === 'half' ? 'full' : 'half'));
  }, []);

  const selectedEventExists = selectedEventId && filteredEvents.some((event) => event.id === selectedEventId);
  const effectiveSelectedEventId = selectedEventExists ? selectedEventId : filteredEvents[0]?.id ?? null;

  const sidebarCommonProps = {
    collapsed: isDesktop ? collapsed : false,
    selectedEventId: effectiveSelectedEventId,
    hoveredEventId,
    events: filteredEvents,
    filter,
    onlyUnanswered,
    onSelectEvent: handleSelectEvent,
    onHoverEvent: setHoveredEventId,
    onFilterChange: setFilter,
    onToggleOnlyUnanswered: () => setOnlyUnanswered((prev) => !prev),
    onViewUser: (userId: string) => setViewUserId(userId),
    listScrollTop,
    onListScroll: setListScrollTop,
    enableHover,
  };

  const selectedEvent = effectiveSelectedEventId
    ? events.find((event) => event.id === effectiveSelectedEventId) ?? null
    : null;
  const canResolveSelected = !!selectedEvent && canAdminAcknowledgeStatus(selectedEvent.status);
  const resolveDisabledReason = !selectedEvent
    ? 'Selecione um evento para reconhecer'
    : !canAdminAcknowledgeStatus(selectedEvent.status)
      ? `Evento ${statusLabel(selectedEvent.status).label.toLowerCase()} nao pode ser reconhecido`
      : 'Reconhecer selecionado';

  useEffect(() => {
    if (hoveredEventId && !filteredEvents.some((event) => event.id === hoveredEventId)) {
      setHoveredEventId(null);
    }
  }, [filteredEvents, hoveredEventId]);

  useEffect(() => {
    if (!pendingRecognition) return;
    const current = events.find((event) => event.id === pendingRecognition.id);
    if (!current) {
      setPendingRecognition(null);
      setIsRecognizing(false);
      return;
    }
    if (!isRecognizing) return;
    if (!canAdminAcknowledgeStatus(current.status)) {
      setPendingRecognition(null);
      setIsRecognizing(false);
      return;
    }
    if (pendingRecognition.status === 'OPEN' && current.status !== 'OPEN') {
      setPendingRecognition(null);
      setIsRecognizing(false);
    }
  }, [events, pendingRecognition, isRecognizing]);

  function closeRecognitionModal() {
    if (isRecognizing) return;
    setPendingRecognition(null);
  }

  async function recognizeSelected() {
    if (!selectedEvent) return;
    if (!canAdminAcknowledgeStatus(selectedEvent.status)) {
      setError('Apenas eventos abertos ou em atendimento podem ser reconhecidos.');
      return;
    }

    setError(null);
    setPendingRecognition(selectedEvent);
  }

  async function confirmRecognizeSelected() {
    if (!pendingRecognition || isRecognizing) return;
    const eventId = pendingRecognition.id;
    setError(null);
    setIsRecognizing(true);
    try {
      const result = await apiClient.request<{ id: string; status: string }>(
        `/panic-events/${eventId}/acknowledge`,
        { method: 'POST' },
      );
      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId ? { ...event, status: result.status } : event,
        ),
      );
      setPendingRecognition(null);
    } catch (e) {
      const current = events.find((event) => event.id === eventId);
      if (current && !canAdminAcknowledgeStatus(current.status)) {
        setPendingRecognition(null);
        return;
      }
      setError(e instanceof Error ? e.message : 'Falha ao reconhecer evento no backend');
    } finally {
      setIsRecognizing(false);
    }
  }

  const recognitionPreview = pendingRecognition
    ? events.find((event) => event.id === pendingRecognition.id) ?? pendingRecognition
    : null;
  const recognitionStatus = recognitionPreview ? statusLabel(recognitionPreview.status) : null;

  return (
    <div className={`events-live-page ${isDesktop ? '' : 'events-live-page--overlay'}`}>
      <div className={`events-live-topbar ${isDesktop ? '' : 'events-live-topbar--compact'}`}>
        <div className="events-live-topbar-title">
          <h2>EVENTOS:</h2>
          <p>
            {fallbackPolling ? (
              <span className="badge badge-pending">Polling (SSE indisponivel)</span>
            ) : connected ? (
              <span className="badge badge-active">{uiGlyph('live')} Conectado em tempo real</span>
            ) : (
              <span className="badge badge-error">Reconectando stream...</span>
            )}
          </p>
        </div>

        <div className="events-live-topbar-actions row">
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
            title={resolveDisabledReason}
          >
            Reconhecer selecionado
          </button>
          <button
            className="btn btn-sm btn-danger"
            type="button"
            onClick={() => selectedEvent && setClosingEventId(selectedEvent.id)}
            disabled={!selectedEvent || selectedEvent.status === 'CLOSED'}
            title={!selectedEvent ? 'Selecione um evento para encerrar' : 'Encerrar pela central e avisar o grupo'}
          >
            Encerrar selecionado
          </button>
          <select
            className="select-sm"
            value={historyFilter}
            title="Exibir eventos"
            onChange={(e) => {
              const v = e.target.value as typeof historyFilter;
              setHistoryFilter(v);
              if (v === 'live') {
                setEvents([]);
                knownEventIdsRef.current = new Set();
                apiClient
                  .request<LiveEvent[]>('/panic-events/admin?limit=50')
                  .then((data) => {
                    data.forEach((item) => knownEventIdsRef.current.add(item.id));
                    data.forEach((item) => ingestEvent(item));
                  })
                  .catch(() => {});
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

      <div className={`events-live-layout ${isDesktop ? '' : 'events-live-layout--map-first'}`}>
        {isDesktop && (
          <EventsLiveSidebar
            {...sidebarCommonProps}
            onToggleCollapsed={() => setCollapsed((prev) => !prev)}
          />
        )}

        <section className="events-live-map-wrapper">
          <EventsMapControls
            trailVisibility={trailVisibility}
            stationVisibility={stationVisibility}
            eventFilter={filter}
            onTrailVisibilityChange={setTrailVisibility}
            onStationVisibilityChange={setStationVisibility}
            compact={isMobile}
          />
          <EventsLiveMap
            apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
            events={filteredEvents}
            stations={filteredMapStations}
            selectedEventId={effectiveSelectedEventId}
            hoveredEventId={hoveredEventId}
            onSelectEvent={handleSelectEvent}
            onHoverEvent={setHoveredEventId}
            greedyGestures={!isDesktop}
            enableHover={enableHover}
            trailVisibility={trailVisibility}
            mapPoiFlags={mapPoiFlags}
          />
        </section>

        {isDesktop && (
          <EventsLiveSamuColumn
            caps={samuCaps}
            panicChatEnabled={panicChatEnabled}
            samuChatEnabled={samuChatEnabled}
            collapsed={samuColumnCollapsed}
            onToggleCollapsed={() => setSamuColumnCollapsed((prev) => !prev)}
            selectedEventId={effectiveSelectedEventId}
            roomEventId={roomEventId}
            onOpenRoom={setRoomEventId}
            onCloseRoom={() => setRoomEventId(null)}
          />
        )}

        {!isDesktop && (overlayPanelOpen || samuOverlayOpen) && (
          <button
            type="button"
            className="events-live-backdrop"
            aria-label={samuOverlayOpen ? 'Fechar sala de comunicação' : 'Fechar lista de eventos'}
            onClick={() => {
              closeOverlayPanel();
              closeSamuOverlay();
            }}
          />
        )}

        {isTablet && overlayPanelOpen && (
          <div className="events-live-drawer" role="dialog" aria-label="Lista de eventos">
            <EventsLiveSidebar
              {...sidebarCommonProps}
              overlayMode
              onRequestClose={closeOverlayPanel}
              onToggleCollapsed={() => undefined}
            />
          </div>
        )}

        {isMobile && overlayPanelOpen && (
          <div
            className={`events-live-bottom-sheet ${sheetSnap === 'full' ? 'snap-full' : 'snap-half'}`}
            role="dialog"
            aria-label="Lista de eventos"
          >
            <button
              type="button"
              className="events-live-sheet-handle"
              aria-label={sheetSnap === 'full' ? 'Recolher lista' : 'Expandir lista'}
              onClick={toggleSheetSnap}
            >
              <span />
            </button>
            <EventsLiveSidebar
              {...sidebarCommonProps}
              overlayMode
              onRequestClose={closeOverlayPanel}
              onToggleCollapsed={() => undefined}
            />
          </div>
        )}

        {isTablet && samuOverlayOpen && (
          <div className="events-live-drawer events-live-drawer--end" role="dialog" aria-label="Sala de Comunicação">
            <EventsLiveSamuColumn
              caps={samuCaps}
              panicChatEnabled={panicChatEnabled}
              samuChatEnabled={samuChatEnabled}
              collapsed={false}
              onToggleCollapsed={() => undefined}
              overlayMode
              onRequestClose={closeSamuOverlay}
              selectedEventId={effectiveSelectedEventId}
              roomEventId={roomEventId}
              onOpenRoom={setRoomEventId}
              onCloseRoom={() => setRoomEventId(null)}
            />
          </div>
        )}

        {isMobile && samuOverlayOpen && (
          <div
            className={`events-live-bottom-sheet ${sheetSnap === 'full' ? 'snap-full' : 'snap-half'}`}
            role="dialog"
            aria-label="Sala de Comunicação"
          >
            <button
              type="button"
              className="events-live-sheet-handle"
              aria-label={sheetSnap === 'full' ? 'Recolher interação' : 'Expandir interação'}
              onClick={toggleSheetSnap}
            >
              <span />
            </button>
            <EventsLiveSamuColumn
              caps={samuCaps}
              panicChatEnabled={panicChatEnabled}
              samuChatEnabled={samuChatEnabled}
              collapsed={false}
              onToggleCollapsed={() => undefined}
              overlayMode
              onRequestClose={closeSamuOverlay}
              selectedEventId={effectiveSelectedEventId}
              roomEventId={roomEventId}
              onOpenRoom={setRoomEventId}
              onCloseRoom={() => setRoomEventId(null)}
            />
          </div>
        )}

        {!isDesktop && (
          <div className="events-live-fabs">
            <button
              type="button"
              className="events-live-fab events-live-fab--samu"
              onClick={() => (samuOverlayOpen ? closeSamuOverlay() : openSamuOverlay())}
              aria-expanded={samuOverlayOpen}
              aria-label="Abrir sala de comunicação"
            >
              Sala
            </button>
            <button
              type="button"
              className="events-live-fab"
              onClick={() => (overlayPanelOpen ? closeOverlayPanel() : openOverlayPanel())}
              aria-expanded={overlayPanelOpen}
              aria-label="Abrir lista de eventos"
            >
              Eventos ({openEventsCount})
            </button>
          </div>
        )}
      </div>
      {closingEventId && (
        <OperatorCloseModal
          eventId={closingEventId}
          apiClient={apiClient}
          onClose={() => setClosingEventId(null)}
          onClosed={(id) =>
            setEvents((prev) => prev.map((event) => (event.id === id ? { ...event, status: 'CLOSED' } : event)))
          }
        />
      )}
      {viewUserId && (
        <UserDetailModal
          userId={viewUserId}
          apiClient={apiClient}
          onClose={() => setViewUserId(null)}
        />
      )}

      {recognitionPreview && recognitionStatus && (
        <div className="recognize-overlay elemento" onClick={closeRecognitionModal} data-maint-id="jreco1">
      <span className="maint-tag">jreco1</span>
          <div className="recognize-modal" onClick={(e) => e.stopPropagation()}>
            <div className="recognize-modal-header">
              <h3>Confirmar reconhecimento</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={isRecognizing}
                onClick={closeRecognitionModal}
              >
                {uiGlyph('close')}
              </button>
            </div>
            <p>
              Confirme apenas se realmente vai EFETIVAMENTE ATENDER ou se ja providenciou o atendimento
              referente ao evento abaixo. O atendimento sera atribuido a sua pessoa.
            </p>
            <div className="recognize-summary">
              <strong>{recognitionPreview.eventType === 'PANIC' ? 'Panico' : 'Saude'}</strong>
              <span className={`badge ${recognitionStatus.cls}`}>{recognitionStatus.label}</span>
              <div>{recognitionPreview.user?.name ?? recognitionPreview.userId}</div>
              <div>{new Date(recognitionPreview.createdAt).toLocaleString('pt-BR')}</div>
            </div>
            <div className="recognize-actions">
              <button type="button" className="btn btn-ghost" disabled={isRecognizing} onClick={closeRecognitionModal}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-success"
                disabled={isRecognizing}
                onClick={() => void confirmRecognizeSelected()}
              >
                {isRecognizing ? 'Reconhecendo...' : 'Confirmar reconhecimento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
