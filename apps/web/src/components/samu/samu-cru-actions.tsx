import { useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { hasAnySamuCruAction, isSamuFeatureOn, type SamuCapabilities } from '../../lib/samu-capabilities';
import { useSamuCapabilities } from '../../hooks/use-samu-capabilities';
import { getSamuCruAttendanceId, setSamuCruAttendanceId } from '../../lib/samu-cru-session';
import { buildSamuPstnHref } from '../../lib/samu-pstn';
import { readBrowserViewport, sosRequiresGps, type SosStationKind } from '../../lib/sos-gps-policy';
import { SamuCruChat } from './samu-cru-chat';

function openPstn(pstn: string) {
  window.location.href = buildSamuPstnHref(pstn);
}

function tryCurrentGps(timeoutMs: number): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs },
    );
  });
}

async function loadStationKind(apiClient: { request: <T>(path: string) => Promise<T> }): Promise<SosStationKind> {
  try {
    const station = await apiClient.request<{ kind?: string }>('/stations/me');
    if (station.kind === 'MOBILE' || station.kind === 'FIXED') return station.kind;
  } catch {
    /* 404 = sem estação móvel vinculada */
  }
  return null;
}

type Props = {
  caps?: SamuCapabilities;
  /** `column` = painel lateral (Eventos ao Vivo); `card` = bloco em páginas internas. */
  variant?: 'card' | 'column';
  /** Na coluna, a janela de mensagens abre e fecha pelo botão da área. */
  messagesOpen?: boolean;
};

/** I4.P3 / I6 — SOS/chat/192 so existem no DOM se capabilities disser sim. */
export function SamuCruActions({ caps, variant = 'card', messagesOpen = true }: Props) {
  const { apiClient, user } = useAuth();
  const fetched = useSamuCapabilities();
  const resolved = caps ?? fetched;
  const isColumn = variant === 'column';
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(Boolean(getSamuCruAttendanceId()) || variant === 'column');
  const [attendanceId, setAttendanceId] = useState<string | null>(getSamuCruAttendanceId());

  if (!hasAnySamuCruAction(resolved)) return null;

  const pstn = resolved.emergencyPstn || '192';

  async function requestSos(hinted: 'PANIC' | 'HEALTH' = 'PANIC') {
    setBusy(true);
    setNotice(null);
    try {
      const kind = await loadStationKind(apiClient);
      const required = sosRequiresGps(kind, readBrowserViewport());
      const gps = required ? await tryCurrentGps(8000) : await tryCurrentGps(4000);
      if (required && !gps) {
        throw new Error('Permita o GPS nesta estação móvel para pedir socorro');
      }
      const eventType =
        user?.service === 'BOTH'
          ? hinted
          : user?.service === 'HEALTH'
            ? 'HEALTH'
            : 'PANIC';
      const result = await apiClient.request<{ attendanceId: string; protocolCode: string }>(
        '/integrations/samu/sos',
        {
          method: 'POST',
          body: JSON.stringify({
            eventType,
            ...(gps ?? {}),
          }),
        },
      );
      setSamuCruAttendanceId(result.attendanceId);
      setAttendanceId(result.attendanceId);
      setChatOpen(true);
      setNotice(`Socorro aberto: protocolo ${result.protocolCode}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Falha no pedido de socorro');
    } finally {
      setBusy(false);
    }
  }

  const showChat = isSamuFeatureOn(resolved, 'chat') && (isColumn ? messagesOpen : chatOpen);

  return (
    <div
      className={`samu-cru-actions elemento${isColumn ? ' samu-cru-actions--column' : ''}`}
      data-testid="samu-cru-actions"
      data-maint-id="cacr1"
    >
      <span className="maint-tag">cacr1</span>
      {!isColumn ? <p className="samu-cru-actions-title">Interação com SAMU</p> : null}
      <div className="samu-cru-actions-row">
        {isSamuFeatureOn(resolved, 'sos') && user?.service === 'BOTH' ? (
          <>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              data-testid="samu-action-sos-panic"
              disabled={busy}
              onClick={() => void requestSos('PANIC')}
            >
              {busy ? 'Enviando…' : 'Pedir socorro (Pânico)'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              data-testid="samu-action-sos-health"
              disabled={busy}
              onClick={() => void requestSos('HEALTH')}
            >
              {busy ? 'Enviando…' : 'Pedir socorro (Saúde)'}
            </button>
          </>
        ) : isSamuFeatureOn(resolved, 'sos') ? (
          <button
            type="button"
            className="btn btn-sm btn-danger"
            data-testid="samu-action-sos"
            disabled={busy}
            onClick={() => void requestSos()}
          >
            {busy ? 'Enviando…' : 'Pedir socorro SAMU'}
          </button>
        ) : null}
        {!isColumn && isSamuFeatureOn(resolved, 'chat') ? (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            data-testid="samu-action-chat"
            onClick={() => setChatOpen((open) => !open)}
          >
            Chat com a CRU
          </button>
        ) : null}
        {isSamuFeatureOn(resolved, 'call192') ? (
          <a
            className="btn btn-sm btn-success"
            data-testid="samu-action-192"
            href={buildSamuPstnHref(pstn)}
            onClick={(e) => {
              e.preventDefault();
              openPstn(pstn);
            }}
          >
            Ligar {pstn}
          </a>
        ) : null}
      </div>
      {notice ? <p className="samu-cru-chat-hint">{notice}</p> : null}
      {showChat ? <SamuCruChat attendanceId={attendanceId} /> : null}
    </div>
  );
}
