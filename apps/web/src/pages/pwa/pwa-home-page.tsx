import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { canBeContact, canTriggerOwnAlert } from '../../lib/profile';
import { recordBestEffortAudio } from '../../lib/pwa-audio';
import { getBestEffortPosition } from '../../lib/pwa-geo';
import {
  closePanicEvent,
  createPanicEvent,
  findOpenOwnEvent,
  listOwnPanicEvents,
  uploadPanicAudio,
} from '../../lib/pwa-panic-api';
import type { PwaPanicEvent } from '../../lib/pwa-panic-types';

/** Shell + disparo/encerrar (S2.P1) + GPS/audio best-effort (S2.P2). */
export function PwaHomePage() {
  const { user, apiClient } = useAuth();
  const canTrigger = canTriggerOwnAlert(user);
  const isContact = canBeContact(user);

  const [active, setActive] = useState<PwaPanicEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!canTrigger) {
      setLoading(false);
      return;
    }
    try {
      const events = await listOwnPanicEvents(apiClient);
      setActive(findOpenOwnEvent(events));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar eventos');
    } finally {
      setLoading(false);
    }
  }, [apiClient, canTrigger]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleTrigger() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const geo = await getBestEffortPosition();
      const notes: string[] = [];
      if (geo.warning) notes.push(geo.warning);
      if (geo.source === 'gps') notes.push('GPS obtido.');

      const created = await createPanicEvent(apiClient, geo);
      setActive(created);

      // Audio apos o evento: falha nao desfaz o alerta (S2.P2).
      setNotice([...notes, 'Alerta enviado. Gravando audio…'].join(' '));
      const blob = await recordBestEffortAudio(8);
      if (blob) {
        const ok = await uploadPanicAudio(apiClient, created.id, blob);
        notes.push(ok ? 'Audio anexado.' : 'Audio nao enviado (alerta permanece).');
      } else {
        notes.push('Sem audio (permissao ou suporte). Alerta permanece.');
      }
      setNotice([...notes, 'Pronto.'].join(' '));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao disparar');
    } finally {
      setBusy(false);
    }
  }

  async function handleClose() {
    if (!active) return;
    setBusy(true);
    setError(null);
    try {
      await closePanicEvent(apiClient, active.id);
      setActive(null);
      setNotice('Alerta encerrado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao encerrar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pwa-home">
      <header className="page-header">
        <h1>VitaGuard (web)</h1>
        <p className="muted">Sessão ativa{user ? ` como ${user.name}` : ''}.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

      {canTrigger && (
        <div className="card pwa-panic-card">
          <h2>Pedido de socorro</h2>
          {loading ? (
            <p className="muted">Carregando estado…</p>
          ) : active ? (
            <>
              <p className="pwa-status-active" role="status">
                Alerta <strong>ativo</strong> ({active.status})
              </p>
              <p className="muted">Código: {active.id.slice(0, 8)}…</p>
              <button
                type="button"
                className="btn btn-primary pwa-panic-btn pwa-panic-btn--close"
                disabled={busy}
                onClick={() => void handleClose()}
              >
                {busy ? 'Encerrando…' : 'Encerrar alerta'}
              </button>
            </>
          ) : (
            <>
              <p className="muted">Dispara um evento PANIC para seus contatos e a central.</p>
              <button
                type="button"
                className="btn pwa-panic-btn"
                disabled={busy}
                onClick={() => void handleTrigger()}
              >
                {busy ? 'Enviando…' : 'SOS — Pedir socorro'}
              </button>
            </>
          )}
        </div>
      )}

      {!canTrigger && (
        <div className="card">
          <p className="muted">
            Seu perfil não dispara alerta próprio nesta versão. Use os alertas recebidos se for
            contato de apoio.
          </p>
        </div>
      )}

      <nav className="pwa-home-nav card">
        <h2>Atalhos</h2>
        <ul>
          {isContact && (
            <li>
              <Link to="/pwa/recebidos">Alertas recebidos</Link>
            </li>
          )}
          <li>
            <Link to="/pwa/convites">Convites</Link>
          </li>
          <li>
            <Link to="/pwa/instalar">Instalar (celular, tablet ou computador)</Link>
          </li>
          <li>
            <Link to="/portal/app">Instalação (APK / PWA)</Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}
