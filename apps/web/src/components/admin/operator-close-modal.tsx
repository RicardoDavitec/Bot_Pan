import { useCallback, useEffect, useState } from 'react';
import { uiGlyph } from '../../lib/ui-glyphs';

type ApiClient = { request: <T>(path: string, init?: RequestInit) => Promise<T> };
type Reason = 'TENTATIVA_FRUSTRADA' | 'CONTATO_EFETIVO' | 'INATIVIDADE';
type Attempt = { id: string; outcome: 'ATENDEU' | 'NAO_ATENDEU'; channel: string; note: string | null; createdAt: string };
type Member = {
  userId: string;
  role: 'TITULAR' | 'CONTATO' | 'CUIDADOR';
  name: string;
  phone: string | null;
  email: string | null;
  attempts: Attempt[];
};
type CloseStatus = {
  status: string;
  members: Member[];
  lastActivityAt: string;
  eligibility: Record<Reason, boolean> & { pendingMembers: string[]; inactiveForMinutes: number; inactivityMinutes: number };
};
type CloseResult = { notified: Array<{ userId: string; sms: boolean; email: boolean }> };

const ROLE_LABEL: Record<Member['role'], string> = { TITULAR: 'Titular', CONTATO: 'Contato', CUIDADOR: 'Cuidador' };
const REASONS: Array<{ id: Reason; label: string }> = [
  { id: 'CONTATO_EFETIVO', label: 'Contato efetivo com o titular ou alguém do grupo' },
  { id: 'TENTATIVA_FRUSTRADA', label: 'Tentativa frustrada com todo o grupo' },
  { id: 'INATIVIDADE', label: 'Sem atividade interativa' },
];

function reasonHint(reason: Reason, s: CloseStatus): string | null {
  const e = s.eligibility;
  if (e[reason]) return null;
  if (reason === 'CONTATO_EFETIVO') return 'Registre "Atendeu" para alguém do grupo.';
  if (reason === 'TENTATIVA_FRUSTRADA') {
    return e.CONTATO_EFETIVO ? 'Alguém atendeu: use contato efetivo.' : `Faltam tentativas com ${e.pendingMembers.length} pessoa(s).`;
  }
  return `Última atividade há ${e.inactiveForMinutes} min (mínimo ${e.inactivityMinutes} min).`;
}

/** S4.P9: operador registra tentativas de contato com o grupo e encerra o evento avisando todos. */
export function OperatorCloseModal({
  eventId,
  apiClient,
  onClose,
  onClosed,
}: {
  eventId: string;
  apiClient: ApiClient;
  onClose: () => void;
  onClosed: (eventId: string) => void;
}) {
  const [state, setState] = useState<CloseStatus | null>(null);
  const [reason, setReason] = useState<Reason>('CONTATO_EFETIVO');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CloseResult | null>(null);

  const load = useCallback(() => {
    apiClient
      .request<CloseStatus>(`/panic-events/${eventId}/operator-close`)
      .then(setState)
      .catch((e) => setError(e instanceof Error ? e.message : 'Falha ao carregar o grupo do titular'));
  }, [apiClient, eventId]);

  useEffect(load, [load]);

  async function attempt(member: Member, outcome: Attempt['outcome']) {
    setBusy(true);
    setError(null);
    try {
      await apiClient.request(`/panic-events/${eventId}/contact-attempts`, {
        method: 'POST',
        body: JSON.stringify({ targetUserId: member.userId, outcome }),
      });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao registrar tentativa');
    } finally {
      setBusy(false);
    }
  }

  async function confirmClose() {
    setBusy(true);
    setError(null);
    try {
      const out = await apiClient.request<CloseResult>(`/panic-events/${eventId}/operator-close`, {
        method: 'POST',
        body: JSON.stringify({ reason, note: note.trim() || undefined }),
      });
      setResult(out);
      onClosed(eventId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao encerrar o evento');
    } finally {
      setBusy(false);
    }
  }

  const hint = state ? reasonHint(reason, state) : null;
  const nameOf = (id: string) => state?.members.find((m) => m.userId === id)?.name ?? id;

  return (
    <div className="recognize-overlay elemento" onClick={busy ? undefined : onClose} data-maint-id="mfech1">
      <span className="maint-tag">mfech1</span>
      <div className="recognize-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="recognize-modal-header">
          <h3>Encerrar evento pela central</h3>
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={onClose}>
            {uiGlyph('close')}
          </button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {!state && !error && <p>Carregando grupo do titular...</p>}
        {result ? (
          <>
            <p>Evento encerrado. Avisos enviados ao grupo:</p>
            <ul>
              {result.notified.map((n) => (
                <li key={n.userId}>
                  {nameOf(n.userId)}: SMS {n.sms ? 'enviado' : 'falhou'} · e-mail {n.email ? 'enviado' : 'não enviado'}
                </li>
              ))}
            </ul>
            <div className="recognize-actions">
              <button type="button" className="btn btn-primary" onClick={onClose}>Fechar</button>
            </div>
          </>
        ) : state ? (
          <>
            <p className="small">
              Última atividade: {new Date(state.lastActivityAt).toLocaleString('pt-BR')} ({state.eligibility.inactiveForMinutes} min)
            </p>
            <table className="table table-sm">
              <thead>
                <tr><th>Pessoa</th><th>Telefone</th><th>Tentativas</th><th /></tr>
              </thead>
              <tbody>
                {state.members.map((m) => (
                  <tr key={m.userId}>
                    <td><strong>{m.name}</strong><div className="small">{ROLE_LABEL[m.role]}</div></td>
                    <td>{m.phone ?? '—'}</td>
                    <td className="small">
                      {m.attempts.length === 0
                        ? 'nenhuma'
                        : m.attempts.map((a) => `${a.outcome === 'ATENDEU' ? 'Atendeu' : 'Não atendeu'} ${new Date(a.createdAt).toLocaleTimeString('pt-BR')}`).join(' · ')}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn btn-sm btn-success" disabled={busy} onClick={() => void attempt(m, 'ATENDEU')}>Atendeu</button>{' '}
                      <button type="button" className="btn btn-sm btn-ghost" disabled={busy} onClick={() => void attempt(m, 'NAO_ATENDEU')}>Não atendeu</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <label className="user-detail-field">
              Motivo
              <select className="select-sm" value={reason} onChange={(e) => setReason(e.target.value as Reason)}>
                {REASONS.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}{state.eligibility[r.id] ? '' : ' (bloqueado)'}</option>
                ))}
              </select>
            </label>
            {hint && <p className="small" style={{ color: 'var(--muted)' }}>{hint}</p>}
            <label className="user-detail-field">
              Observação
              <textarea className="user-detail-input" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <p className="small">Ao encerrar, todos do grupo recebem SMS e e-mail.</p>
            <div className="recognize-actions">
              <button type="button" className="btn btn-ghost" disabled={busy} onClick={onClose}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={busy || Boolean(hint)} onClick={() => void confirmClose()}>
                {busy ? 'Encerrando...' : 'Encerrar e avisar o grupo'}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
