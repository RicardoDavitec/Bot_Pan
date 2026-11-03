import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { canTriggerOwnAlert } from '../../lib/profile';
import {
  acceptInvite,
  declineInvite,
  inviteContact,
  listMyInvites,
} from '../../lib/pwa-panic-api';
import type { PwaInvite } from '../../lib/pwa-panic-types';

export function PwaInvitesPage() {
  const { user, apiClient } = useAuth();
  const canInvite = canTriggerOwnAlert(user);

  const [invites, setInvites] = useState<PwaInvite[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const refresh = useCallback(async () => {
    setError(null);
    try {
      setInvites(await listMyInvites(apiClient));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar convites');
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
        <p>
          <Link className="pwa-back" to="/pwa">← Voltar</Link>
        </p>
        <h1>Convites</h1>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

      {canInvite && (
        <div className="card">
          <h2>Convidar contato</h2>
          <form onSubmit={(e) => void onInvite(e)} className="pwa-invite-form">
            <label>
              Nome
              <input
                required
                value={name}
                onChange={(ev) => setName(ev.target.value)}
                maxLength={120}
              />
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
        <h2>Convites recebidos</h2>
        {invites.length === 0 ? (
          <p className="muted">Nenhum convite pendente.</p>
        ) : (
          <ul className="pwa-received-list">
            {invites.map((inv) => (
              <li key={inv.id}>
                <strong>{inv.owner?.name ?? inv.name ?? 'Titular'}</strong>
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
