import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canTriggerOwnAlert } from '../../lib/profile';
import {
  acceptInvite,
  declineInvite,
  deleteContact,
  inviteContact,
  listMyContacts,
  listMyInvites,
  resendContactInvite,
} from '../../lib/pwa-panic-api';
import type { PwaInvite, PwaMyContact } from '../../lib/pwa-panic-types';

/** Contatos + convite na mesma aba (F2.S107.P1–P2). */
export function PwaContactsPage() {
  const { user, apiClient } = useAuth();
  const canInvite = canTriggerOwnAlert(user);

  const [contacts, setContacts] = useState<PwaMyContact[]>([]);
  const [invites, setInvites] = useState<PwaInvite[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [list, pending] = await Promise.all([
        listMyContacts(apiClient),
        listMyInvites(apiClient).catch(() => [] as PwaInvite[]),
      ]);
      setContacts(list);
      setInvites(pending);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar contatos');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onInvite(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await inviteContact(apiClient, { name: name.trim(), phone: phone.trim() });
      setName('');
      setPhone('');
      setNotice('Convite enviado (ou vínculo pendente).');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao convidar');
    } finally {
      setBusy(false);
    }
  }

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

  async function onAccept(id: string) {
    setBusy(true);
    try {
      await acceptInvite(apiClient, id);
      setNotice('Convite aceito.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao aceitar');
    } finally {
      setBusy(false);
    }
  }

  async function onDecline(id: string) {
    setBusy(true);
    try {
      await declineInvite(apiClient, id);
      setNotice('Convite recusado.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao recusar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <h1>Contatos</h1>
        <p className="muted">Pessoas de emergência e convites.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}
      {loading && <p className="muted">Carregando…</p>}

      {canInvite && (
        <div className="card">
          <h2>Convidar contato</h2>
          <form onSubmit={(e) => void onInvite(e)} className="pwa-invite-form elemento" data-maint-id="einvi1">
            <span className="maint-tag">einvi1</span>
            <label>
              Nome
              <input required value={name} onChange={(ev) => setName(ev.target.value)} maxLength={120} />
            </label>
            <label>
              Celular (BR)
              <input
                required
                value={phone}
                onChange={(ev) => setPhone(ev.target.value)}
                placeholder="11999999999"
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Enviando…' : 'Enviar convite'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h2>Meus contatos</h2>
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
                {canInvite && (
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

      <div className="card">
        <h2>Convites recebidos</h2>
        {invites.length === 0 ? (
          <p className="muted">Nenhum convite pendente.</p>
        ) : (
          <ul className="pwa-received-list">
            {invites.map((inv) => (
              <li key={inv.id}>
                <strong>{inv.user?.name ?? inv.owner?.name ?? inv.name ?? 'Titular'}</strong>
                <div className="muted">{inv.displayName ?? inv.phone ?? inv.id}</div>
                <div className="pwa-received-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => void onAccept(inv.id)}
                  >
                    Aceitar
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={busy}
                    onClick={() => void onDecline(inv.id)}
                  >
                    Recusar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
