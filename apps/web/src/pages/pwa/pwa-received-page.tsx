import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventRoomPanel } from '../../components/events/event-room-panel';
import { PwaPanicAudio } from '../../components/pwa/pwa-panic-audio';
import { useAuth } from '../../auth/auth-context';
import { canBeContact } from '../../lib/profile';
import { camouflageResponderLabel } from '../../lib/pwa-camouflage';
import { acknowledgeAlert, listReceivedEvents, markReceivedRead } from '../../lib/pwa-panic-api';
import type { PwaAckStatus, PwaPanicEvent } from '../../lib/pwa-panic-types';
import { AjudaIcone } from '../../components/ajuda-icone';

/** Lista unificada: detalhe + ações + áudio + sala (sem janela Detalhe do alerta). */
export function PwaReceivedPage() {
  const { user, apiClient } = useAuth();
  const canAck = canBeContact(user);
  const [items, setItems] = useState<PwaPanicEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatEventId, setChatEventId] = useState<string | null>(null);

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

  useEffect(() => {
    for (const ev of items) {
      void markReceivedRead(apiClient, ev.id);
    }
  }, [apiClient, items]);

  async function respond(id: string, status: PwaAckStatus) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      await acknowledgeAlert(apiClient, id, status);
      setNotice(
        status === 'ACKNOWLEDGED'
          ? 'Resposta enviada: Estou indo ajudar. O titular, a central e a sala veem esta confirmação.'
          : 'Resposta enviada: Não posso atender agora. O titular e a central foram avisados.',
      );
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
          <Link className="pwa-back" to="/pwa">
            ← Voltar
          </Link>
        </p>
        <h1>Alertas recebidos <AjudaIcone id="contato-conduta" respeitarCamuflagem /></h1>
        <p className="muted">
          Reconheça, ouça o áudio, converse na sala do socorro. O detalhe fica nesta mesma caixa.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && (
        <div className="alert" role="status">
          {notice}
        </div>
      )}
      {loading && <p className="muted">Carregando…</p>}

      {!loading && items.length === 0 && (
        <div className="card">
          <p>Nenhum alerta recebido.</p>
        </div>
      )}

      <ul className="pwa-received-list">
        {items.map((ev) => {
          const camo = camouflageResponderLabel(ev.triggerMode);
          const canRespond =
            canAck && (ev.status === 'OPEN' || ev.status === 'ACKNOWLEDGED');
          return (
            <li key={ev.id}>
              <strong>{ev.user?.name ?? 'Titular'}</strong>
              <div className="muted">
                {ev.eventType ?? 'PANIC'} · {ev.status} ·{' '}
                {new Date(ev.createdAt).toLocaleString('pt-BR')}
                {camo && (
                  <>
                    {' · '}
                    <span className="pwa-camouflage-badge">{camo}</span>
                  </>
                )}
              </div>
              {camo && (
                <p className="alert" role="status">
                  O titular acionou em modo camuflado (tela disfarçada no aparelho dele). O pedido de
                  socorro é real.
                </p>
              )}
              <p className="muted pwa-received-coords">
                Local: {Number(ev.latitude).toFixed(5)}, {Number(ev.longitude).toFixed(5)} (±
                {ev.accuracyM} m)
              </p>
              <PwaPanicAudio audioUrl={ev.audioUrl} />
              {!canAck && (
                <p className="muted">
                  Como cuidador, use o chat da sala para falar com o titular e a central. As
                  respostas &quot;Estou indo ajudar&quot; / &quot;Não posso atender&quot; são do
                  perfil contato.
                </p>
              )}
              <div className="pwa-received-actions">
                {canRespond && (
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
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setChatEventId((cur) => (cur === ev.id ? null : ev.id))}
                >
                  {chatEventId === ev.id ? 'Fechar sala' : 'Abrir chat da sala'}
                </button>
              </div>
              {chatEventId === ev.id && (
                <div className="pwa-received-room">
                  <EventRoomPanel eventId={ev.id} embedded onClose={() => setChatEventId(null)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
