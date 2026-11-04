import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { getNotificationStatus, getPanicEvent } from '../../lib/pwa-panic-api';
import type { PwaNotificationStatusItem, PwaPanicEvent } from '../../lib/pwa-panic-types';

/** Detalhe do chamado do titular (F2.S108.P4). */
export function PwaHistoryDetailPage() {
  const { id = '' } = useParams();
  const { apiClient } = useAuth();
  const [event, setEvent] = useState<PwaPanicEvent | null>(null);
  const [statusList, setStatusList] = useState<PwaNotificationStatusItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [ev, status] = await Promise.all([
        getPanicEvent(apiClient, id),
        getNotificationStatus(apiClient, id).catch(() => [] as PwaNotificationStatusItem[]),
      ]);
      setEvent(ev);
      setStatusList(status);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar chamado');
    } finally {
      setLoading(false);
    }
  }, [apiClient, id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa/historico">
            ← Histórico
          </Link>
        </p>
        <h1>Detalhe do chamado</h1>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Carregando…</p>}

      {event && (
        <div className="card">
          <p>
            <strong>{event.eventType ?? 'PANIC'}</strong> · {event.status}
          </p>
          <p className="muted">{new Date(event.createdAt).toLocaleString('pt-BR')}</p>
          <p className="muted">
            Local: {event.latitude.toFixed(5)}, {event.longitude.toFixed(5)} (±{event.accuracyM} m)
          </p>
          <h2 className="pwa-status-heading">Notificações</h2>
          {statusList.length === 0 ? (
            <p className="muted">Sem status de contatos para este chamado.</p>
          ) : (
            <ul className="pwa-status-list">
              {statusList.map((item) => (
                <li key={item.contactId}>
                  <strong>{item.contactName}</strong>
                  <span className="muted">
                    {' '}
                    —{' '}
                    {item.answer === 'ACKNOWLEDGED'
                      ? 'Vai ajudar'
                      : item.answer === 'REJECTED'
                        ? 'Não pode atender'
                        : item.received || item.deliveryStatus === 'DELIVERED'
                          ? 'Recebeu'
                          : item.deliveryStatus === 'FAILED'
                            ? 'Falha'
                            : 'Pendente'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
