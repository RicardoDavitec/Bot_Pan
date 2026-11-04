import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { camouflageResponderLabel } from '../../lib/pwa-camouflage';
import { acknowledgeAlert, getReceivedEvent } from '../../lib/pwa-panic-api';
import type { PwaAckStatus, PwaPanicEvent } from '../../lib/pwa-panic-types';

/** Detalhe de alerta recebido (F2.S107.P4). */
export function PwaReceivedDetailPage() {
  const { id = '' } = useParams();
  const { apiClient } = useAuth();
  const [event, setEvent] = useState<PwaPanicEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setEvent(await getReceivedEvent(apiClient, id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar alerta');
    } finally {
      setLoading(false);
    }
  }, [apiClient, id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function respond(status: PwaAckStatus) {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      await acknowledgeAlert(apiClient, id, status);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao responder');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa/recebidos">
            ← Voltar à lista
          </Link>
        </p>
        <h1>Detalhe do alerta</h1>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Carregando…</p>}

      {event && (
        <div className="card">
          <p>
            <strong>{event.user?.name ?? 'Titular'}</strong>
          </p>
          <p className="muted">
            {event.eventType ?? 'PANIC'} · {event.status} ·{' '}
            {new Date(event.createdAt).toLocaleString('pt-BR')}
            {camouflageResponderLabel(event.triggerMode) && (
              <>
                {' · '}
                <span className="pwa-camouflage-badge">{camouflageResponderLabel(event.triggerMode)}</span>
              </>
            )}
          </p>
          {camouflageResponderLabel(event.triggerMode) && (
            <p className="alert" role="status">
              O titular acionou em modo camuflado (tela disfarçada no aparelho dele). O pedido de
              socorro é real.
            </p>
          )}
          <p className="muted">
            Local: {event.latitude.toFixed(5)}, {event.longitude.toFixed(5)} (±{event.accuracyM} m)
          </p>
          {(event.status === 'OPEN' || event.status === 'ACKNOWLEDGED') && (
            <div className="pwa-received-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => void respond('ACKNOWLEDGED')}
              >
                Estou indo ajudar
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy}
                onClick={() => void respond('REJECTED')}
              >
                Não posso atender agora
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
