import { SamuCruActions } from './samu-cru-actions';
import { hasAnySamuCruAction, type SamuCapabilities } from '../../lib/samu-capabilities';
import { uiGlyph } from '../../lib/ui-glyphs';

type Props = {
  caps: SamuCapabilities;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  overlayMode?: boolean;
  onRequestClose?: () => void;
};

/** Coluna direita do Eventos ao Vivo — SOS/chat/192, recolhível como a lista. */
export function EventsLiveSamuColumn({
  caps,
  collapsed,
  onToggleCollapsed,
  overlayMode = false,
  onRequestClose,
}: Props) {
  if (!hasAnySamuCruAction(caps)) return null;

  return (
    <aside
      className={`events-live-samu-col ${collapsed && !overlayMode ? 'collapsed' : ''} ${overlayMode ? 'overlay-panel' : ''}`}
      aria-label="Interação com SAMU"
    >
      {overlayMode ? (
        <button
          type="button"
          className="events-live-sidebar-close"
          onClick={onRequestClose}
          title="Fechar interação com SAMU"
          aria-label="Fechar interação com SAMU"
        >
          {uiGlyph('close')}
        </button>
      ) : (
        <button
          type="button"
          className="events-live-samu-col-toggle"
          onClick={onToggleCollapsed}
          title={collapsed ? 'Expandir Interação com SAMU' : 'Recolher Interação com SAMU'}
          aria-label={collapsed ? 'Expandir Interação com SAMU' : 'Recolher Interação com SAMU'}
        >
          <span aria-hidden>{collapsed ? uiGlyph('panelCollapse') : uiGlyph('panelExpand')}</span>
        </button>
      )}

      {collapsed && !overlayMode ? (
        <div className="events-live-samu-col-collapsed">
          <span className="events-live-samu-col-collapsed-label">Interação com SAMU</span>
        </div>
      ) : (
        <>
          <div className="events-live-sidebar-header">
            <h3>Interação com SAMU</h3>
          </div>
          <div className="events-live-samu-col-body">
            <SamuCruActions caps={caps} variant="column" />
          </div>
        </>
      )}
    </aside>
  );
}
