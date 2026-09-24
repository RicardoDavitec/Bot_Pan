import { useState } from 'react';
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

const COLUMN_LABEL = 'Salas de Comunicação Interativas';

/** Coluna direita do Eventos ao Vivo — duas salas, cada uma abre e fecha a janela. */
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
  const [panicOpen, setPanicOpen] = useState(true);
  const [samuOpen, setSamuOpen] = useState(false);

  return (
    <aside
      className={`events-live-samu-col ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
      aria-label={COLUMN_LABEL}
    >
      {overlayMode ? (
        <button
          type="button"
          className="events-live-sidebar-close"
          onClick={onRequestClose}
          title="Fechar salas de comunicação"
          aria-label="Fechar salas de comunicação"
        >
          {uiGlyph('close')}
        </button>
      ) : (
        <button
          type="button"
          className="events-live-samu-col-toggle"
          onClick={onToggleCollapsed}
          title={collapsed ? `Expandir ${COLUMN_LABEL}` : `Recolher ${COLUMN_LABEL}`}
          aria-label={collapsed ? `Expandir ${COLUMN_LABEL}` : `Recolher ${COLUMN_LABEL}`}
        >
          <span aria-hidden>{collapsed ? uiGlyph('panelCollapse') : uiGlyph('panelExpand')}</span>
        </button>
      )}

      {collapsed && !overlayMode ? (
        <div className="events-live-samu-col-collapsed">
          <span className="events-live-samu-col-collapsed-label">{COLUMN_LABEL}</span>
        </div>
      ) : (
        <>
          <div className="events-live-sidebar-header">
            <h3>{COLUMN_LABEL}</h3>
          </div>
          <div className="events-live-samu-col-body">
            <section className="events-live-chat-area">
              <button type="button" className="events-live-chat-toggle" onClick={() => setPanicOpen((open) => !open)}>
                CHAT - Botão do Pânico
              </button>
              <a className="btn btn-sm btn-primary" href="tel:190">
                Ligar 190
              </a>
              {panicOpen ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!selectedEventId}
                    onClick={() => selectedEventId && onOpenRoom?.(selectedEventId)}
                  >
                    Abrir sala do pedido
                  </button>
                  {roomEventId ? (
                    <EventRoomPanel eventId={roomEventId} embedded onClose={() => onCloseRoom?.()} />
                  ) : null}
                </>
              ) : null}
            </section>
            <section className="events-live-chat-area">
              <button type="button" className="events-live-chat-toggle" onClick={() => setSamuOpen((open) => !open)}>
                CHAT com SAMU
              </button>
              {showSamu ? <SamuCruActions caps={caps} variant="column" messagesOpen={samuOpen} /> : (
                <p className="samu-cru-chat-hint">Central SAMU indisponível no momento.</p>
              )}
            </section>
          </div>
        </>
      )}
    </aside>
  );
}
