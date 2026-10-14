import { useEffect, useRef } from 'react';
import { DisplayLiveEvent } from '../../lib/group-live-events';
import { uiGlyph } from '../../lib/ui-glyphs';
import { clockSkewWarning, eventTypeLabel, statusLabel, urgencyClass } from '../../pages/admin/live-events-types';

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

  const openAudio = (url: string) => {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (!w) {
      window.location.href = url;
    }
  };

  const openEventsCount = events.filter((event) => event.status === 'OPEN').length;
  const panicCount = events.filter((event) => event.eventType === 'PANIC').length;
  const healthCount = events.filter((event) => event.eventType === 'HEALTH').length;

  return (
    <aside
      className={`events-live-sidebar ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
    >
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
            <h3>Eventos ao Vivo</h3>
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
                  <div className="events-live-item-user">
                    <span>
                      {event.publicCode ? `${event.publicCode} · ` : ''}
                      {event.user?.name ?? event.userId}
                    </span>
                    {event.audioUrl && (
                      <button
                        type="button"
                        className="btn-icon-tiny btn-icon-audio"
                        title="Ouvir áudio do evento"
                        aria-label="Ouvir áudio do evento"
                        onClick={(e) => {
                          e.stopPropagation();
                          openAudio(event.audioUrl as string);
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
