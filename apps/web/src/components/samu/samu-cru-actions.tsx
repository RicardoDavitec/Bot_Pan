import { hasAnySamuCruAction, isSamuFeatureOn, type SamuCapabilities } from '../../lib/samu-capabilities';
import { useSamuCapabilities } from '../../hooks/use-samu-capabilities';

const SOS_CHAT_HINT =
  'A CRU autorizou este recurso. O envio do pedido e do chat entra na proxima etapa da integracao.';

function openPstn(pstn: string) {
  window.location.href = `tel:${pstn}`;
}

/** I2.P2 — SOS/chat/192 so existem no DOM se capabilities disser sim. */
export function SamuCruActions({ caps }: { caps?: SamuCapabilities }) {
  const fetched = useSamuCapabilities();
  const resolved = caps ?? fetched;
  if (!hasAnySamuCruAction(resolved)) return null;

  const pstn = resolved.emergencyPstn || '192';

  return (
    <div className="samu-cru-actions" data-testid="samu-cru-actions">
      <p className="samu-cru-actions-title">SAMU CRU</p>
      <div className="samu-cru-actions-row">
        {isSamuFeatureOn(resolved, 'sos') ? (
          <button
            type="button"
            className="btn btn-sm btn-danger"
            data-testid="samu-action-sos"
            onClick={() => window.alert(SOS_CHAT_HINT)}
          >
            Pedir socorro SAMU
          </button>
        ) : null}
        {isSamuFeatureOn(resolved, 'chat') ? (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            data-testid="samu-action-chat"
            onClick={() => window.alert(SOS_CHAT_HINT)}
          >
            Chat com a CRU
          </button>
        ) : null}
        {isSamuFeatureOn(resolved, 'call192') ? (
          <a
            className="btn btn-sm btn-success"
            data-testid="samu-action-192"
            href={`tel:${pstn}`}
            onClick={(e) => {
              e.preventDefault();
              openPstn(pstn);
            }}
          >
            Ligar {pstn}
          </a>
        ) : null}
      </div>
    </div>
  );
}
