import { SamuCruActions } from './samu-cru-actions';
import { hasAnySamuCruAction, type SamuCapabilities } from '../../lib/samu-capabilities';
import { uiGlyph } from '../../lib/ui-glyphs';
import { EventRoomPanel } from '../events/event-room-panel';

type Props = {
  caps: SamuCapabilities;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  overlayMode?: boolean;
  onRequestClose?: () => void;
  selectedEventId?: string | null;
  roomEventId?: string | null;
  onOpenRoom?: (eventId: string) => void;
  onCloseRoom?: () => void;
};

/** Coluna direita do Eventos ao Vivo — SOS/chat/192, recolhível como a lista. */
export function EventsLiveSamuColumn({
  caps,
  collapsed,
  onToggleCollapsed,
  overlayMode = false,
  onRequestClose,
  selectedEventId,
  roomEventId,
  onOpenRoom,
  onCloseRoom,
}: Props) {
  const showSamu = hasAnySamuCruAction(caps);

  return (
    <aside
      className={`events-live-samu-col ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
      aria-label="Sala de Comunicação"
    >
      {overlayMode ? (
        <button
          type="button"
          className="events-live-sidebar-close"
          onClick={onRequestClose}
          title="Fechar sala de comunicação"
          aria-label="Fechar sala de comunicação"
        >
          {uiGlyph('close')}
        </button>
      ) : (
        <button
          type="button"
          className="events-live-samu-col-toggle"
          onClick={onToggleCollapsed}
          title={collapsed ? 'Expandir Sala de Comunicação' : 'Recolher Sala de Comunicação'}
          aria-label={collapsed ? 'Expandir Sala de Comunicação' : 'Recolher Sala de Comunicação'}
        >
          <span aria-hidden>{collapsed ? uiGlyph('panelCollapse') : uiGlyph('panelExpand')}</span>
        </button>
      )}

      {collapsed && !overlayMode ? (
        <div className="events-live-samu-col-collapsed">
          <span className="events-live-samu-col-collapsed-label">Sala de Comunicação</span>
        </div>
      ) : (
        <>
          <div className="events-live-sidebar-header">
            <h3>Sala de Comunicação</h3>
          </div>
          <div className="events-live-samu-col-body">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={!selectedEventId}
              onClick={() => selectedEventId && onOpenRoom?.(selectedEventId)}
            >
              Sala do socorro
            </button>
            {roomEventId ? (
              <EventRoomPanel eventId={roomEventId} embedded onClose={() => onCloseRoom?.()} />
            ) : null}
            {showSamu ? <SamuCruActions caps={caps} variant="column" /> : null}
          </div>
        </>
      )}
    </aside>
  );
}
