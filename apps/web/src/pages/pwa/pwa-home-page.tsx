import { useCallback, useEffect, useRef, useState } from 'react';
import { EventRoomPanel } from '../../components/events/event-room-panel';
import { useAuth } from '../../auth/auth-context';
import { canTriggerOwnAlert } from '../../lib/profile';
import { recordBestEffortAudio } from '../../lib/pwa-audio';
import { audioRecordSeconds } from '../../lib/coverage-capabilities';
import { useCoverageCapabilities } from '../../hooks/use-coverage-capabilities';
import { readPwaCamouflageEnabled } from '../../lib/pwa-camouflage';
import { pwaCamouflageCopy } from '../../lib/pwa-camouflage-copy';
import { getBestEffortPosition } from '../../lib/pwa-geo';
import {
  closePanicEvent,
  createPanicEvent,
  findOpenOwnEvent,
  getNotificationStatus,
  listOwnPanicEvents,
  resolvePwaAlertKind,
  uploadPanicAudio,
} from '../../lib/pwa-panic-api';
import { startPanicForegroundTrack } from '../../lib/pwa-panic-track';
import type { PwaNotificationStatusItem, PwaPanicEvent } from '../../lib/pwa-panic-types';

const COUNTDOWN_SECONDS = 3;
const STATUS_REFRESH_MS = 5_000;

type Phase = 'idle' | 'confirm' | 'sending' | 'recording' | 'status';

function deliveryLine(item: PwaNotificationStatusItem, disguise: boolean): string {
  if (item.answer === 'ACKNOWLEDGED') return disguise ? pwaCamouflageCopy.statusReceived : 'Vai ajudar';
  if (item.answer === 'REJECTED') return disguise ? pwaCamouflageCopy.statusPending : 'Não pode atender';
  if (item.received || item.deliveryStatus === 'DELIVERED') {
    return disguise ? pwaCamouflageCopy.statusReceived : 'Recebeu';
  }
  if (item.deliveryStatus === 'FAILED') return item.failureReason || 'Falha na entrega';
  return disguise ? pwaCamouflageCopy.statusPending : 'Pendente';
}

/** Contagem + áudio + status. Modo camuflado = UI disfarçada + triggerMode CAMOUFLAGE. */
export function PwaHomePage() {
  const { user, apiClient, accessToken } = useAuth();
  const canTrigger = canTriggerOwnAlert(user);
  const { eventType: alertEventType, healthUi } = resolvePwaAlertKind(user?.service);
  const { data: coverage } = useCoverageCapabilities(accessToken);
  const recordSeconds = audioRecordSeconds(coverage, healthUi);
  const [disguise, setDisguise] = useState(() => readPwaCamouflageEnabled());

  const [active, setActive] = useState<PwaPanicEvent | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [recordLeft, setRecordLeft] = useState(recordSeconds);
  const [statusList, setStatusList] = useState<PwaNotificationStatusItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRoom, setShowRoom] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statusPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const trackRef = useRef<{ stop: () => void } | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    const sync = () => setDisguise(readPwaCamouflageEnabled());
    window.addEventListener('storage', sync);
    window.addEventListener('pwa-camouflage-changed', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pwa-camouflage-changed', sync);
    };
  }, []);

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

      const triggerMode = disguise ? 'CAMOUFLAGE' : healthUi ? 'HEALTH' : 'DEFAULT';
      const created = await createPanicEvent(apiClient, geo, {
        eventType: alertEventType,
        triggerMode,
        audioDurationS: recordSeconds,
      });
      if (cancelledRef.current) {
        setPhase('idle');
        return;
      }
      setActive(created);
      setNotice(
        [
          ...notes,
          disguise
            ? pwaCamouflageCopy.sent
            : healthUi
              ? 'Emergência de saúde enviada.'
              : 'Alerta enviado.',
        ].join(' '),
      );

      setPhase('recording');
      setRecordLeft(recordSeconds);
      const blob = await recordBestEffortAudio({
        seconds: recordSeconds,
        onTick: setRecordLeft,
      });
      if (blob) {
        const ok = await uploadPanicAudio(apiClient, created.id, blob);
        notes.push(ok ? 'Áudio anexado.' : 'Áudio não enviado (alerta permanece).');
      } else {
        notes.push('Sem áudio (permissão ou suporte). Alerta permanece.');
      }
      setNotice(
        [
          ...notes,
          disguise ? pwaCamouflageCopy.statusSubtitle : 'Acompanhe quem recebeu o alerta.',
        ].join(' '),
      );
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
    setNotice(disguise ? pwaCamouflageCopy.cancelled : 'Envio cancelado. Nenhum alerta criado.');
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
      setNotice(disguise ? pwaCamouflageCopy.closed : 'Alerta encerrado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao encerrar');
    } finally {
      setBusy(false);
    }
  }

  const copy = disguise ? pwaCamouflageCopy : null;
  const defaultCardTitle = healthUi ? 'Emergência de saúde' : 'Pedido de socorro';
  const defaultSubtitle = healthUi
    ? `Em crise de saúde, pressione o botão. Você terá ${COUNTDOWN_SECONDS} segundos para cancelar.`
    : `Em caso de emergência, pressione o botão. Você terá ${COUNTDOWN_SECONDS} segundos para cancelar.`;

  return (
    <section className={`pwa-home${disguise ? ' pwa-home--camouflage' : ''}`}>
      <header className="page-header">
        <h1>{copy?.screenTitle ?? 'VitaGuard'}</h1>
        <p className="muted">{copy?.screenSubtitle ?? defaultSubtitle}</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

      {canTrigger && (
        <div className="card pwa-panic-card">
          <h2>{copy?.cardTitle ?? defaultCardTitle}</h2>
          {!disguise && healthUi && (
            <p className="muted">Perfil de serviço saúde: o disparo envia evento HEALTH (como no aplicativo).</p>
          )}
          {!disguise && (
            <p className="muted">
              O alerta pode gravar {recordSeconds} segundos de áudio do ambiente. A central define essa duração.
            </p>
          )}
          {disguise && (
            <>
              <p className="muted">{copy?.cardHint}</p>
              <ul className="pwa-camouflage-foods" aria-hidden="true">
                {pwaCamouflageCopy.foods.map((food) => (
                  <li key={food}>{food}</li>
                ))}
              </ul>
            </>
          )}
          {loading ? (
            <p className="muted">Carregando estado…</p>
          ) : phase === 'recording' ? (
            <div className="pwa-confirm-box">
              <p className="pwa-confirm-title">{copy?.recordingTitle ?? 'Gravando áudio…'}</p>
              <p className="pwa-countdown" aria-live="polite">
                {recordLeft}s
              </p>
              {!disguise && (
                <p className="muted">O alerta já foi enviado. Falha de microfone não cancela.</p>
              )}
            </div>
          ) : phase === 'status' && active ? (
            <>
              <p className="pwa-status-active" role="status">
                {disguise ? (
                  <>
                    {copy?.statusTitle}: <strong>ativo</strong>
                  </>
                ) : (
                  <>
                    Alerta <strong>ativo</strong> ({active.status})
                  </>
                )}
              </p>
              {!disguise && <p className="muted">Código: {active.id.slice(0, 8)}…</p>}
              <h3 className="pwa-status-heading">{copy?.statusTitle ?? 'Status dos contatos'}</h3>
              {statusList.length === 0 ? (
                <p className="muted">{copy?.statusEmpty ?? 'Aguardando confirmação de entrega…'}</p>
              ) : (
                <ul className="pwa-status-list">
                  {statusList.map((item, idx) => (
                    <li key={item.contactId}>
                      <strong>
                        {disguise ? pwaCamouflageCopy.statusItem(idx + 1) : item.contactName}
                      </strong>
                      <span className="muted"> — {deliveryLine(item, disguise)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {!disguise && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowRoom((v) => !v)}
                >
                  {showRoom ? 'Fechar sala' : 'Abrir chat da sala'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary pwa-panic-btn pwa-panic-btn--close"
                disabled={busy}
                onClick={() => void handleClose()}
              >
                {busy ? 'Encerrando…' : copy?.actionActive ?? 'ENCERRAR'}
              </button>
              {showRoom && !disguise && (
                <div className="pwa-received-room">
                  <EventRoomPanel
                    eventId={active.id}
                    embedded
                    onClose={() => setShowRoom(false)}
                  />
                </div>
              )}
            </>
          ) : active ? (
            <>
              <p className="pwa-status-active" role="status">
                {disguise ? (
                  <>
                    Registro <strong>ativo</strong>
                  </>
                ) : (
                  <>
                    Alerta <strong>ativo</strong> ({active.status})
                  </>
                )}
              </p>
              {!disguise && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowRoom((v) => !v)}
                >
                  {showRoom ? 'Fechar sala' : 'Abrir chat da sala'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary pwa-panic-btn pwa-panic-btn--close"
                disabled={busy}
                onClick={() => void handleClose()}
              >
                {busy ? 'Encerrando…' : copy?.actionActive ?? 'ENCERRAR'}
              </button>
              {showRoom && !disguise && (
                <div className="pwa-received-room">
                  <EventRoomPanel
                    eventId={active.id}
                    embedded
                    onClose={() => setShowRoom(false)}
                  />
                </div>
              )}
            </>
          ) : phase === 'confirm' ? (
            <div className="pwa-confirm-box">
              <p className="pwa-confirm-title">{copy?.confirmTitle ?? 'Cancelar?'}</p>
              <p className="pwa-countdown" aria-live="assertive">
                {countdown}
              </p>
              <button type="button" className="btn btn-ghost" onClick={cancelConfirm}>
                {copy?.confirmButton ?? 'CANCELAR'}
              </button>
            </div>
          ) : phase === 'sending' ? (
            <div className="pwa-confirm-box">
              <p className="pwa-confirm-title">{copy?.sendingTitle ?? 'Enviando…'}</p>
            </div>
          ) : (
            <>
              {!disguise && (
                <p className="muted">
                  {healthUi
                    ? 'Dispara um evento HEALTH para seus contatos e a central.'
                    : 'Dispara um evento PANIC para seus contatos e a central.'}
                </p>
              )}
              <button
                type="button"
                className="btn pwa-panic-btn"
                disabled={busy}
                onClick={startConfirm}
                aria-label={
                  disguise
                    ? 'Registrar refeição (acionar pânico)'
                    : healthUi
                      ? 'Emergência de saúde'
                      : 'Pânico'
                }
              >
                {busy
                  ? (copy?.sendingTitle ?? 'Enviando…')
                  : copy?.actionIdle ?? (healthUi ? 'SAÚDE' : 'PÂNICO')}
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
