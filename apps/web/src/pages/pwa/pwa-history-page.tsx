import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { listOwnPanicEvents } from '../../lib/pwa-panic-api';
import type { PwaPanicEvent } from '../../lib/pwa-panic-types';

/** Historico dos eventos do titular (F2.S108.P3). */
export function PwaHistoryPage() {
  const { apiClient } = useAuth();
  const [items, setItems] = useState<PwaPanicEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listOwnPanicEvents(apiClient));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar historico');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa/configuracoes">
            ← Configurações
          </Link>
        </p>
        <h1>Histórico</h1>
        <p className="muted">Seus pedidos de socorro.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Carregando…</p>}
      {!loading && items.length === 0 && (
        <div className="card">
          <p>Nenhum evento encontrado.</p>
        </div>
      )}

      <ul className="pwa-received-list">
        {items.map((ev) => (
          <li key={ev.id}>
            <strong>{ev.eventType ?? 'PANIC'}</strong>
            <div className="muted">
              {ev.status} · {new Date(ev.createdAt).toLocaleString('pt-BR')}
            </div>
            <div className="pwa-received-actions">
              <Link className="btn btn-ghost btn-sm" to={`/pwa/historico/${ev.id}`}>
                Abrir detalhe
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
