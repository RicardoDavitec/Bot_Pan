import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canTriggerOwnAlert } from '../../lib/profile';
import { deleteContact, listMyContacts, resendContactInvite } from '../../lib/pwa-panic-api';
import type { PwaMyContact } from '../../lib/pwa-panic-types';

/** Aba Contatos: lista GET /contacts (F2.S107.P1). Convite entra no P2. */
export function PwaContactsPage() {
  const { user, apiClient } = useAuth();
  const canManage = canTriggerOwnAlert(user);

  const [contacts, setContacts] = useState<PwaMyContact[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      setContacts(await listMyContacts(apiClient));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar contatos');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onResend(id: string) {
    setBusy(true);
    try {
      await resendContactInvite(apiClient, id);
      setNotice('Convite reenviado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao reenviar');
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm('Remover este contato?')) return;
    setBusy(true);
    try {
      await deleteContact(apiClient, id);
      setNotice('Contato removido.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao remover');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <h1>Contatos</h1>
        <p className="muted">Pessoas de emergência vinculadas a você.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}
      {loading && <p className="muted">Carregando…</p>}

      <div className="card">
        <h2>Meus contatos</h2>
        {!canManage && (
          <p className="muted">Seu perfil não gerencia a lista de contatos de titular nesta tela.</p>
        )}
        {!loading && contacts.length === 0 ? (
          <p className="muted">Nenhum contato cadastrado.</p>
        ) : (
          <ul className="pwa-received-list">
            {contacts.map((c) => (
              <li key={c.id}>
                <strong>{c.displayName || c.name}</strong>
                <div className="muted">
                  {c.status} · {c.phone || 'sem telefone'}
                  {c.email ? ` · ${c.email}` : ''}
                </div>
                {canManage && (
                  <div className="pwa-received-actions">
                    {(c.status === 'PENDENTE' || c.status === 'CONVITE' || c.kind === 'INVITE') && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={busy}
                        onClick={() => void onResend(c.id)}
                      >
                        Reenviar
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={busy}
                      onClick={() => void onDelete(c.id)}
                    >
                      Remover
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
