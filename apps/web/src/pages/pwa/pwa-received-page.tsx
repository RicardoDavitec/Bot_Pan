import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { camouflageResponderLabel } from '../../lib/pwa-camouflage';
import { acknowledgeAlert, listReceivedEvents } from '../../lib/pwa-panic-api';
import type { PwaAckStatus, PwaPanicEvent } from '../../lib/pwa-panic-types';

export function PwaReceivedPage() {
  const { apiClient } = useAuth();
  const [items, setItems] = useState<PwaPanicEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listReceivedEvents(apiClient));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar alertas');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function respond(id: string, status: PwaAckStatus) {
    setBusyId(id);
    setError(null);
    try {
      await acknowledgeAlert(apiClient, id, status);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao responder');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa">← Voltar</Link>
        </p>
        <h1>Alertas recebidos</h1>
        <p className="muted">Reconheça ou indique que não pode atender agora.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Carregando…</p>}

      {!loading && items.length === 0 && (
        <div className="card">
          <p>Nenhum alerta recebido.</p>
        </div>
      )}

      <ul className="pwa-received-list">
        {items.map((ev) => (
          <li key={ev.id}>
            <strong>{ev.user?.name ?? 'Titular'}</strong>
            <div className="muted">
              {ev.eventType ?? 'PANIC'} · {ev.status} ·{' '}
              {new Date(ev.createdAt).toLocaleString('pt-BR')}
              {camouflageResponderLabel(ev.triggerMode) && (
                <>
                  {' · '}
                  <span className="pwa-camouflage-badge">{camouflageResponderLabel(ev.triggerMode)}</span>
                </>
              )}
            </div>
            <div className="pwa-received-actions">
              <Link className="btn btn-ghost btn-sm" to={`/pwa/recebidos/${ev.id}`}>
                Abrir detalhe
              </Link>
              {(ev.status === 'OPEN' || ev.status === 'ACKNOWLEDGED') && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyId === ev.id}
                    onClick={() => void respond(ev.id, 'ACKNOWLEDGED')}
                  >
                    Estou indo ajudar
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={busyId === ev.id}
                    onClick={() => void respond(ev.id, 'REJECTED')}
                  >
                    Não posso atender agora
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
