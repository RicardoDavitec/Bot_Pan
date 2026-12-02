import { useState } from 'react';
import { SamuCruActions } from './samu-cru-actions';
import { hasAnySamuCruAction, type SamuCapabilities } from '../../lib/samu-capabilities';
import { uiGlyph } from '../../lib/ui-glyphs';
import { EventRoomPanel } from '../events/event-room-panel';

type Props = {
  caps: SamuCapabilities;
  /** coverage.chat (≥ N2): sala Portal WEB do Pânico ↔ APK/PWA/contatos. */
  panicChatEnabled?: boolean;
  /** coverage.samu (N4 ∩ SAMU): Portal WEB SAMU / CRU. */
  samuChatEnabled?: boolean;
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

/**
 * Coluna direita do Eventos ao Vivo — dois canais de chat por nível:
 * - Portal Pânico (chat ≥ N2)
 * - Portal SAMU (samu = N4) e intercâmbio entre portais quando ambos ativos
 */
export function EventsLiveSamuColumn({
  caps,
  panicChatEnabled = true,
  samuChatEnabled = false,
  collapsed,
  onToggleCollapsed,
  overlayMode = false,
  onRequestClose,
  selectedEventId,
  roomEventId,
  onOpenRoom,
  onCloseRoom,
}: Props) {
  const showSamu = samuChatEnabled && hasAnySamuCruAction(caps);
  const [panicOpen, setPanicOpen] = useState(true);
  const [samuOpen, setSamuOpen] = useState(false);

  return (
    <aside
      className={`events-live-samu-col elemento ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
      data-maint-id="qcolu1"
      aria-label={COLUMN_LABEL}
    >
      <span className="maint-tag">qcolu1</span>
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
            <section className="events-live-chat-area elemento" data-maint-id="cpani1">
              <span className="maint-tag">cpani1</span>
              <button type="button" className="events-live-chat-toggle" onClick={() => setPanicOpen((open) => !open)}>
                CHAT — Portal do Pânico
              </button>
              <a className="btn btn-sm btn-primary" href="tel:190">
                Ligar 190
              </a>
              {panicOpen ? (
                panicChatEnabled ? (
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
                ) : (
                  <p className="samu-cru-chat-hint">
                    Sala do Portal do Pânico indisponível neste nível de cobertura (requer chat ≥ N2).
                  </p>
                )
              ) : null}
            </section>
            <section className="events-live-chat-area elemento" data-maint-id="cpsam1">
              <span className="maint-tag">cpsam1</span>
              <button type="button" className="events-live-chat-toggle" onClick={() => setSamuOpen((open) => !open)}>
                CHAT — Portal SAMU
              </button>
              {showSamu ? (
                <SamuCruActions caps={caps} variant="column" messagesOpen={samuOpen} />
              ) : (
                <p className="samu-cru-chat-hint">
                  Central SAMU / chat entre portais indisponível (requer N4 com integração SAMU).
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </aside>
  );
}
