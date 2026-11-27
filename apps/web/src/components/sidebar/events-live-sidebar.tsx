import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { DisplayLiveEvent } from '../../lib/group-live-events';
import { uiGlyph } from '../../lib/ui-glyphs';
import {
  camouflageModeLabel,
  clockSkewWarning,
  eventTypeLabel,
  isContingencyCode,
  statusLabel,
  urgencyClass,
  viewAckLabel,
} from '../../pages/admin/live-events-types';

type EventFilter = 'ALL' | 'PANIC' | 'HEALTH';

type EventsLiveSidebarProps = {
  collapsed: boolean;
  selectedEventId: string | null;
  hoveredEventId: string | null;
  events: DisplayLiveEvent[];
  filter: EventFilter;
  onlyUnanswered: boolean;
  onToggleCollapsed: () => void;
  onSelectEvent: (eventId: string) => void;
  onHoverEvent: (eventId: string | null) => void;
  onFilterChange: (filter: EventFilter) => void;
  onToggleOnlyUnanswered: () => void;
  onViewUser?: (userId: string) => void;
  listScrollTop: number;
  onListScroll: (top: number) => void;
  /** Drawer / bottom sheet: oculta toggle lateral e exibe botao fechar. */
  overlayMode?: boolean;
  onRequestClose?: () => void;
  enableHover?: boolean;
};

export function EventsLiveSidebar({
  collapsed,
  selectedEventId,
  hoveredEventId,
  events,
  filter,
  onlyUnanswered,
  onToggleCollapsed,
  onSelectEvent,
  onHoverEvent,
  onFilterChange,
  onToggleOnlyUnanswered,
  onViewUser,
  listScrollTop,
  onListScroll,
  overlayMode = false,
  onRequestClose,
  enableHover = true,
}: EventsLiveSidebarProps) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!listRef.current) return;
    if (Math.abs(listRef.current.scrollTop - listScrollTop) > 1) {
      listRef.current.scrollTop = listScrollTop;
    }
  }, [listScrollTop, events.length]);

  const { apiClient } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const stopAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (audio.src.startsWith('blob:')) URL.revokeObjectURL(audio.src);
      audioRef.current = null;
    }
    setPlayingAudioId(null);
  };

  useEffect(() => () => stopAudio(), []);

  // S1.P2 (SUG-002): áudio só pelo endpoint autenticado, com o token no header.
  const toggleAudio = async (eventId: string, url: string) => {
    if (playingAudioId === eventId) {
      stopAudio();
      return;
    }
    stopAudio();
    try {
      const src = url.startsWith('/') ? URL.createObjectURL(await apiClient.requestBlob(url)) : url;
      const audio = new Audio(src);
      audio.onended = () => stopAudio();
      audioRef.current = audio;
      setPlayingAudioId(eventId);
      await audio.play();
    } catch (error) {
      stopAudio();
      window.alert(error instanceof Error ? error.message : 'Falha ao tocar o áudio do evento');
    }
  };

  const openEventsCount = events.filter((event) => event.status === 'OPEN').length;
  const panicCount = events.filter((event) => event.eventType === 'PANIC').length;
  const healthCount = events.filter((event) => event.eventType === 'HEALTH').length;

  return (
    <aside
      className={`events-live-sidebar elemento ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
      data-maint-id="qbar1"
    >
      <span className="maint-tag">qbar1</span>
      {overlayMode ? (
        <button
          type="button"
          className="events-live-sidebar-close"
          onClick={onRequestClose}
          title="Fechar lista"
          aria-label="Fechar lista de eventos"
        >
          {uiGlyph('close')}
        </button>
      ) : (
        <button
          type="button"
          className="events-live-sidebar-toggle"
          onClick={onToggleCollapsed}
          title={collapsed ? 'Expandir painel' : 'Recolher painel'}
          aria-label={collapsed ? 'Expandir painel de eventos' : 'Recolher painel de eventos'}
        >
          <span aria-hidden>{collapsed ? uiGlyph('panelExpand') : uiGlyph('panelCollapse')}</span>
        </button>
      )}

      {collapsed && !overlayMode && (
        <div className="events-live-sidebar-collapsed">
          <div className="events-live-sidebar-collapsed-item" title="Eventos em aberto">
            <span className="events-live-mini-dot urgency-high" />
            <strong>{openEventsCount}</strong>
          </div>
          <div className="events-live-sidebar-collapsed-item" title="Eventos de panico">
            <span className="badge badge-error">P</span>
            <strong>{panicCount}</strong>
          </div>
          <div className="events-live-sidebar-collapsed-item" title="Eventos de saude">
            <span className="badge badge-pending">S</span>
            <strong>{healthCount}</strong>
          </div>
        </div>
      )}

      {(!collapsed || overlayMode) && (
        <>
          <div className="events-live-sidebar-header">
            <h3>EVENTOS:</h3>
            <span className="badge badge-error">{openEventsCount} sem resposta</span>
          </div>

          <div className="events-live-sidebar-filters">
            <button
              type="button"
              className={`btn btn-sm ${filter === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => onFilterChange('ALL')}
            >
              Todos
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'PANIC' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => onFilterChange('PANIC')}
            >
              Pânico
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'HEALTH' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => onFilterChange('HEALTH')}
            >
              Saúde
            </button>
          </div>

          <label className="events-live-sidebar-check">
            <input
              type="checkbox"
              checked={onlyUnanswered}
              onChange={onToggleOnlyUnanswered}
            />
            <span>So sem resposta</span>
          </label>

          <div
            ref={listRef}
            className="events-live-list"
            onScroll={(e) => onListScroll(e.currentTarget.scrollTop)}
          >
            {events.length === 0 && <div className="empty-state">Sem eventos no filtro.</div>}

            {events.map((event) => {
              const eventType = eventTypeLabel(event.eventType);
              const status = statusLabel(event.status);
              const camouflage = camouflageModeLabel(event.triggerMode);
              const urgency = urgencyClass(event.createdAt, event.status);
              const selected = event.id === selectedEventId;
              const hovered = event.id === hoveredEventId;

              return (
                <button
                  key={event.id}
                  type="button"
                  className={`events-live-item ${selected ? 'selected' : ''} ${hovered ? 'hovered' : ''} ${urgency}`}
                  onClick={() => onSelectEvent(event.id)}
                  onMouseEnter={enableHover ? () => onHoverEvent(event.id) : undefined}
                  onMouseLeave={enableHover ? () => onHoverEvent(null) : undefined}
                >
                  <div className="events-live-item-time">{new Date(event.createdAt).toLocaleTimeString('pt-BR')}</div>
                  <div className="events-live-item-main">
                    <span className={`badge ${eventType.cls}`}>{eventType.label}</span>
                    <span className={`badge ${status.cls}`}>{status.label}</span>
                    {camouflage && (
                      <span
                        className={`badge ${camouflage.cls}`}
                        title="Titular acionou em modo camuflado (RN-044)"
                      >
                        {camouflage.label}
                      </span>
                    )}
                    {event.occurrenceCount > 1 && (
                      <span className="badge badge-pending" title="Ocorrencias do mesmo incidente">
                        x{event.occurrenceCount}
                      </span>
                    )}
                    {clockSkewWarning(event.clockSkewS) && (
                      <span className="badge badge-pending" title={clockSkewWarning(event.clockSkewS) ?? undefined}>
                        Horário do aparelho desajustado
                      </span>
                    )}
                  </div>
                  {viewAckLabel(event) && (
                    <div className="events-live-item-ack" title="Visualizar nao e reconhecer (S2.P1)">
                      {viewAckLabel(event)}
                    </div>
                  )}
                  <div className="events-live-item-user">
                    <span>
                      {event.publicCode && (
                        <span
                          title={
                            isContingencyCode(event.publicCode)
                              ? 'Codigo de contingencia (sem digito verificador)'
                              : undefined
                          }
                        >
                          {event.publicCode}
                          {isContingencyCode(event.publicCode) ? ' (contingência)' : ''}
                          {' · '}
                        </span>
                      )}
                      {event.user?.name ?? event.userId}
                    </span>
                    {event.audioUrl && (
                      <button
                        type="button"
                        className="btn-icon-tiny btn-icon-audio"
                        title={playingAudioId === event.id ? 'Parar áudio do evento' : 'Ouvir áudio do evento'}
                        aria-label={playingAudioId === event.id ? 'Parar áudio do evento' : 'Ouvir áudio do evento'}
                        aria-pressed={playingAudioId === event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleAudio(event.id, event.audioUrl as string);
                        }}
                      >
                        {uiGlyph('audioOn')}
                      </button>
                    )}
                    {onViewUser && (
                      <button
                        type="button"
                        className="btn-icon-tiny"
                        title="Ver detalhes do usuário"
                        aria-label="Ver detalhes do usuário"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewUser(event.userId);
                        }}
                      >
                        {uiGlyph('info')}
                      </button>
                    )}
                  </div>
                  <div className="events-live-item-location">
                    {event.addressCity
                      ? `${event.addressCity}/${event.addressState ?? ''}`
                      : event.latitude && event.longitude
                        ? `${event.latitude.toFixed(4)}, ${event.longitude.toFixed(4)}`
                        : 'Localizacao indisponivel'}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
}
