import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import {
  acceptInvite,
  declineInvite,
  leaveSupportLink,
  listMyInvites,
  listSupportLinks,
  retireContactRole,
} from '../../lib/pwa-panic-api';
import type { PwaInvite, PwaSupportLink } from '../../lib/pwa-panic-types';

/** Aba Apoio: supporting + convites + deixar papel (F2.S107.P3). */
export function PwaSupportPage() {
  const { apiClient } = useAuth();
  const [links, setLinks] = useState<PwaSupportLink[]>([]);
  const [invites, setInvites] = useState<PwaInvite[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [support, pending] = await Promise.all([
        listSupportLinks(apiClient),
        listMyInvites(apiClient),
      ]);
      setLinks(support);
      setInvites(pending);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar apoio');
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onLeave(id: string, ownerName: string) {
    const justification = window.prompt(
      `Motivo para deixar de apoiar ${ownerName}:`,
      'Nao posso continuar como contato',
    );
    if (!justification?.trim()) return;
    setBusy(true);
    try {
      await leaveSupportLink(apiClient, id, justification.trim());
      setNotice('Papel de contato encerrado para este titular.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao deixar o papel');
    } finally {
      setBusy(false);
    }
  }

  async function onRetire() {
    const justification = window.prompt(
      'Motivo para deixar de ser contato de emergencia:',
      'Nao desejo mais o papel de contato',
    );
    if (!justification?.trim()) return;
    setBusy(true);
    try {
      await retireContactRole(apiClient, justification.trim());
      setNotice('Papel de contato encerrado.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao encerrar o papel');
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
        <h1>Quem eu apoio</h1>
        <p className="muted">Titulares que você acompanha como contato de emergência.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}
      {loading && <p className="muted">Carregando…</p>}

      <div className="card">
        <h2>Convites pendentes</h2>
        {invites.length === 0 ? (
          <p className="muted">
            Nenhum convite. Também em <Link className="pwa-back" to="/pwa/contatos">Contatos</Link>.
          </p>
        ) : (
          <ul className="pwa-received-list">
            {invites.map((inv) => (
              <li key={inv.id}>
                <strong>{inv.user?.name ?? 'Titular'}</strong>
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

      <div className="card">
        <h2>Vínculos ativos</h2>
        {!loading && links.length === 0 ? (
          <p className="muted">Nenhum vínculo ativo como contato de apoio.</p>
        ) : (
          <ul className="pwa-received-list">
            {links.map((link) => (
              <li key={link.id}>
                <strong>{link.user?.name ?? 'Titular'}</strong>
                <div className="pwa-received-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={busy}
                    onClick={() => void onLeave(link.id, link.user?.name ?? 'titular')}
                  >
                    Deixar este titular
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {(links.length > 0 || invites.length > 0) && (
          <p style={{ marginTop: 16 }}>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void onRetire()}>
              Deixar de ser contato de emergência
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
