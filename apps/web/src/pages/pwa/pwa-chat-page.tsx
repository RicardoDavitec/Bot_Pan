import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventRoomPanel } from '../../components/events/event-room-panel';
import { SamuCruActions } from '../../components/samu/samu-cru-actions';
import { useAuth } from '../../auth/auth-context';
import { useCoverageCapabilities } from '../../hooks/use-coverage-capabilities';
import { useSamuCapabilities } from '../../hooks/use-samu-capabilities';
import { hasAnySamuCruAction, isSamuFeatureOn } from '../../lib/samu-capabilities';
import { listPanicRooms, openPanicRoom, type PwaRoomSummary } from '../../lib/pwa-panic-api';
import { AjudaIcone } from '../../components/ajuda-icone';

/**
 * Chat PWA — dois níveis:
 * 1) Salas Portal WEB do Pânico (coverage.chat ≥ N2)
 * 2) Central / Portal WEB SAMU (coverage.samu = N4 ∩ integração)
 */
export function PwaChatPage() {
  const { apiClient, accessToken } = useAuth();
  const { data: coverage } = useCoverageCapabilities(accessToken ?? null);
  const samuCaps = useSamuCapabilities();
  const showPanicChat = coverage.capabilities.chat;
  const showSamu = coverage.capabilities.samu && hasAnySamuCruAction(samuCaps);
  const showSamuChat = isSamuFeatureOn(samuCaps, 'chat');
  const [rooms, setRooms] = useState<PwaRoomSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRooms(await listPanicRooms(apiClient));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Falha ao listar salas';
      if (/403|Forbidden|indispon/i.test(msg)) {
        setError('Chat indisponível nesta versão web para o seu perfil.');
      } else {
        setError(msg);
      }
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function openRoom(id: string) {
    setError(null);
    try {
      await openPanicRoom(apiClient, id);
    } catch {
      /* open é best-effort; o painel ainda tenta GET */
    }
    setActiveId(id);
  }

  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa">
            ← Voltar
          </Link>
        </p>
        <h1>Chat <AjudaIcone id="titular-chat" capability="chat" respeitarCamuflagem /></h1>
        <p className="muted">
          {showPanicChat && showSamu
            ? 'Sala com o Portal do Pânico e, quando disponível, intercâmbio com o Portal SAMU.'
            : showPanicChat
              ? 'Salas com o Portal WEB do Pânico, titular, contatos e operadores.'
              : 'Central SAMU / Portal WEB SAMU.'}
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {showPanicChat ? (
        <>
          <h2 className="pwa-chat-section-title">CHAT — Portal do Pânico</h2>
          {loading && <p className="muted">Carregando salas…</p>}

          {!loading && rooms.length === 0 && !error && (
            <div className="card">
              <p>Nenhuma sala ativa no momento.</p>
            </div>
          )}

          <ul className="pwa-received-list">
            {rooms.map((room) => (
              <li key={room.id}>
                <strong>{room.titularName}</strong>
                <div className="muted">
                  {room.eventType} · {room.status} ·{' '}
                  {new Date(room.createdAt).toLocaleString('pt-BR')}
                </div>
                <div className="pwa-received-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => void openRoom(room.id)}
                  >
                    {activeId === room.id ? 'Sala aberta abaixo' : 'Abrir sala'}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {activeId && (
            <div className="pwa-received-room">
              <EventRoomPanel eventId={activeId} embedded onClose={() => setActiveId(null)} />
            </div>
          )}
        </>
      ) : (
        <p className="muted" role="note">
          Sala do Portal do Pânico indisponível neste nível de cobertura.
        </p>
      )}

      {showSamu ? (
        <div className="card pwa-samu-block" data-testid="pwa-samu-cru">
          <h2>CHAT — Portal SAMU (192)</h2>
          <p className="muted">
            {showSamuChat
              ? 'Intercâmbio com o Portal WEB SAMU disponível (N4 ∩ integração).'
              : 'Ações SAMU disponíveis; chat CRU depende da capability SAMU chat.'}
          </p>
          <SamuCruActions caps={samuCaps} variant="card" />
        </div>
      ) : (
        <p className="muted pwa-samu-off" role="note">
          CHAT — Portal SAMU (192) indisponível neste nível. A sala do Portal do Pânico acima
          {showPanicChat ? ' continua ativa quando houver pedido aberto' : ' também está off'}.
        </p>
      )}
    </section>
  );
}
