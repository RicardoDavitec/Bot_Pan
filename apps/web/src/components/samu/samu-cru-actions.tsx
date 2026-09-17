import { useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { hasAnySamuCruAction, isSamuFeatureOn, type SamuCapabilities } from '../../lib/samu-capabilities';
import { useSamuCapabilities } from '../../hooks/use-samu-capabilities';
import { getSamuCruAttendanceId, setSamuCruAttendanceId } from '../../lib/samu-cru-session';
import { buildSamuPstnHref } from '../../lib/samu-pstn';
import { SamuCruChat } from './samu-cru-chat';

function openPstn(pstn: string) {
  window.location.href = buildSamuPstnHref(pstn);
}

function currentGps(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS indisponivel'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => reject(new Error('Permita o GPS para pedir socorro')),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}

/** I4.P3 — SOS/chat/192 so existem no DOM se capabilities disser sim. */
export function SamuCruActions({ caps }: { caps?: SamuCapabilities }) {
  const { apiClient } = useAuth();
  const fetched = useSamuCapabilities();
  const resolved = caps ?? fetched;
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(Boolean(getSamuCruAttendanceId()));
  const [attendanceId, setAttendanceId] = useState<string | null>(getSamuCruAttendanceId());

  if (!hasAnySamuCruAction(resolved)) return null;

  const pstn = resolved.emergencyPstn || '192';

  async function requestSos() {
    setBusy(true);
    setNotice(null);
    try {
      const gps = await currentGps();
      const result = await apiClient.request<{ attendanceId: string; protocolCode: string }>(
        '/integrations/samu/sos',
        { method: 'POST', body: JSON.stringify(gps) },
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

  return (
    <div className="samu-cru-actions" data-testid="samu-cru-actions">
      <p className="samu-cru-actions-title">SAMU CRU</p>
      <div className="samu-cru-actions-row">
        {isSamuFeatureOn(resolved, 'sos') ? (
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
        {isSamuFeatureOn(resolved, 'chat') ? (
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
      {chatOpen && isSamuFeatureOn(resolved, 'chat') ? <SamuCruChat attendanceId={attendanceId} /> : null}
    </div>
  );
}
