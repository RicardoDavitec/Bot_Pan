import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canTriggerOwnAlert } from '../../lib/profile';
import { recordBestEffortAudio } from '../../lib/pwa-audio';
import { getBestEffortPosition } from '../../lib/pwa-geo';
import {
  closePanicEvent,
  createPanicEvent,
  findOpenOwnEvent,
  getNotificationStatus,
  listOwnPanicEvents,
  uploadPanicAudio,
} from '../../lib/pwa-panic-api';
import { startPanicForegroundTrack } from '../../lib/pwa-panic-track';
import type { PwaNotificationStatusItem, PwaPanicEvent } from '../../lib/pwa-panic-types';

const COUNTDOWN_SECONDS = 3;
const RECORD_SECONDS = 30;
const STATUS_REFRESH_MS = 5_000;

type Phase = 'idle' | 'confirm' | 'sending' | 'recording' | 'status';

function deliveryLine(item: PwaNotificationStatusItem): string {
  if (item.answer === 'ACKNOWLEDGED') return 'Vai ajudar';
  if (item.answer === 'REJECTED') return 'Nao pode atender';
  if (item.received || item.deliveryStatus === 'DELIVERED') return 'Recebeu';
  if (item.deliveryStatus === 'FAILED') return item.failureReason || 'Falha na entrega';
  return 'Pendente';
}

/** Contagem + audio (P1–P2) + status de entrega (P3). GPS no P4. */
export function PwaHomePage() {
  const { user, apiClient } = useAuth();
  const canTrigger = canTriggerOwnAlert(user);

  const [active, setActive] = useState<PwaPanicEvent | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [recordLeft, setRecordLeft] = useState(RECORD_SECONDS);
  const [statusList, setStatusList] = useState<PwaNotificationStatusItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const trackRef = useRef<{ stop: () => void } | null>(null);
  const cancelledRef = useRef(false);

  const clearCountdown = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const clearStatusPoll = useCallback(() => {
    if (statusPollRef.current) {
      clearInterval(statusPollRef.current);
      statusPollRef.current = null;
    }
  }, []);

  const stopTrack = useCallback(() => {
    trackRef.current?.stop();
    trackRef.current = null;
  }, []);

  const startTrack = useCallback(
    (eventId: string) => {
      stopTrack();
      trackRef.current = startPanicForegroundTrack(apiClient, eventId, setNotice);
    },
    [apiClient, stopTrack],
  );

  const refreshStatus = useCallback(
    async (eventId: string) => {
      try {
        setStatusList(await getNotificationStatus(apiClient, eventId));
      } catch {
        /* best-effort */
      }
    },
    [apiClient],
  );

  const startStatusPoll = useCallback(
    (eventId: string) => {
      clearStatusPoll();
      void refreshStatus(eventId);
      statusPollRef.current = setInterval(() => void refreshStatus(eventId), STATUS_REFRESH_MS);
    },
    [clearStatusPoll, refreshStatus],
  );

  const refresh = useCallback(async () => {
    if (!canTrigger) {
      setLoading(false);
      return;
    }
    try {
      const events = await listOwnPanicEvents(apiClient);
      const open = findOpenOwnEvent(events);
      setActive(open);
      if (open) {
        setPhase('status');
        startStatusPoll(open.id);
        startTrack(open.id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar eventos');
    } finally {
      setLoading(false);
    }
  }, [apiClient, canTrigger, startStatusPoll, startTrack]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(
    () => () => {
      clearCountdown();
      clearStatusPoll();
      stopTrack();
    },
    [clearCountdown, clearStatusPoll, stopTrack],
  );

  async function firePanic() {
    setBusy(true);
    setPhase('sending');
    setError(null);
    setNotice(null);
    setStatusList([]);
    try {
      const geo = await getBestEffortPosition();
      const notes: string[] = [];
      if (geo.warning) notes.push(geo.warning);
      if (geo.source === 'gps') notes.push('GPS obtido.');

      const created = await createPanicEvent(apiClient, geo);
      if (cancelledRef.current) {
        setPhase('idle');
        return;
      }
      setActive(created);
      setNotice([...notes, 'Alerta enviado.'].join(' '));

      setPhase('recording');
      setRecordLeft(RECORD_SECONDS);
      const blob = await recordBestEffortAudio({
        seconds: RECORD_SECONDS,
        onTick: setRecordLeft,
      });
      if (blob) {
        const ok = await uploadPanicAudio(apiClient, created.id, blob);
        notes.push(ok ? 'Audio anexado.' : 'Audio nao enviado (alerta permanece).');
      } else {
        notes.push('Sem audio (permissao ou suporte). Alerta permanece.');
      }
      setNotice([...notes, 'Acompanhe quem recebeu o alerta.'].join(' '));
      setPhase('status');
      startStatusPoll(created.id);
      startTrack(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao disparar');
      setPhase('idle');
    } finally {
      setBusy(false);
      cancelledRef.current = false;
    }
  }

  function startConfirm() {
    if (busy || phase !== 'idle' || active) return;
    cancelledRef.current = false;
    setError(null);
    setNotice(null);
    let left = COUNTDOWN_SECONDS;
    setCountdown(left);
    setPhase('confirm');
    clearCountdown();
    countdownRef.current = setInterval(() => {
      left -= 1;
      setCountdown(left);
      if (left <= 0) {
        clearCountdown();
        if (!cancelledRef.current) void firePanic();
      }
    }, 1000);
  }

  function cancelConfirm() {
    cancelledRef.current = true;
    clearCountdown();
    setPhase('idle');
    setCountdown(COUNTDOWN_SECONDS);
    setNotice('Envio cancelado. Nenhum alerta criado.');
  }

  async function handleClose() {
    if (!active) return;
    setBusy(true);
    setError(null);
    try {
      await closePanicEvent(apiClient, active.id);
      clearStatusPoll();
      stopTrack();
      setActive(null);
      setStatusList([]);
      setPhase('idle');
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
        <h1>VitaGuard</h1>
        <p className="muted">
          Em caso de emergência, pressione o botão. Você terá {COUNTDOWN_SECONDS} segundos para
          cancelar.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

      {canTrigger && (
        <div className="card pwa-panic-card">
          <h2>Pedido de socorro</h2>
          {loading ? (
            <p className="muted">Carregando estado…</p>
          ) : phase === 'recording' ? (
            <div className="pwa-confirm-box">
              <p className="pwa-confirm-title">Gravando áudio…</p>
              <p className="pwa-countdown" aria-live="polite">
                {recordLeft}s
              </p>
              <p className="muted">O alerta já foi enviado. Falha de microfone não cancela.</p>
            </div>
          ) : phase === 'status' && active ? (
            <>
              <p className="pwa-status-active" role="status">
                Alerta <strong>ativo</strong> ({active.status})
              </p>
              <p className="muted">Código: {active.id.slice(0, 8)}…</p>
              <h3 className="pwa-status-heading">Status dos contatos</h3>
              {statusList.length === 0 ? (
                <p className="muted">Aguardando confirmação de entrega…</p>
              ) : (
                <ul className="pwa-status-list">
                  {statusList.map((item) => (
                    <li key={item.contactId}>
                      <strong>{item.contactName}</strong>
                      <span className="muted"> — {deliveryLine(item)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                className="btn btn-primary pwa-panic-btn pwa-panic-btn--close"
                disabled={busy}
                onClick={() => void handleClose()}
              >
                {busy ? 'Encerrando…' : 'ENCERRAR'}
              </button>
            </>
          ) : active ? (
            <>
              <p className="pwa-status-active" role="status">
                Alerta <strong>ativo</strong> ({active.status})
              </p>
              <button
                type="button"
                className="btn btn-primary pwa-panic-btn pwa-panic-btn--close"
                disabled={busy}
                onClick={() => void handleClose()}
              >
                {busy ? 'Encerrando…' : 'ENCERRAR'}
              </button>
            </>
          ) : phase === 'confirm' ? (
            <div className="pwa-confirm-box">
              <p className="pwa-confirm-title">Cancelar?</p>
              <p className="pwa-countdown" aria-live="assertive">
                {countdown}
              </p>
              <button type="button" className="btn btn-ghost" onClick={cancelConfirm}>
                CANCELAR
              </button>
            </div>
          ) : (
            <>
              <p className="muted">Dispara um evento PANIC para seus contatos e a central.</p>
              <button
                type="button"
                className="btn pwa-panic-btn"
                disabled={busy || phase === 'sending'}
                onClick={startConfirm}
              >
                {phase === 'sending' || busy ? 'Enviando…' : 'PÂNICO'}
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
    </section>
  );
}
