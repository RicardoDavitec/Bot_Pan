import { FormEvent, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canAccessSamuChatWeb } from '../../admin/permissions';
import { AjudaIcone } from '../../components/ajuda-icone';
type ChatMsg = {
  id: string;
  body: string;
  createdAt: string;
  authorKind: string;
  authorLabel: string;
};

/** CO3.P2 — chat CRU para operadores web (M2M via backend JWT). */
export function AdminSamuChatPage() {
  const { user, apiClient } = useAuth();
  const [attendanceId, setAttendanceId] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!canAccessSamuChatWeb(user)) {
    return <p className="error-text">Sem permissão para o chat SAMU.</p>;
  }

  async function loadChat(id: string) {
    const list = await apiClient.request<ChatMsg[]>(
      `/integrations/samu/chat?attendanceId=${encodeURIComponent(id)}`,
    );
    setMessages(list);
  }

  async function onLoad(e: FormEvent) {
    e.preventDefault();
    const id = attendanceId.trim();
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      await loadChat(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar chat');
    } finally {
      setBusy(false);
    }
  }

  async function onSend(e: FormEvent) {
    e.preventDefault();
    const id = attendanceId.trim();
    const text = body.trim();
    if (!id || !text) return;
    setBusy(true);
    setError(null);
    try {
      await apiClient.request('/integrations/samu/chat', {
        method: 'POST',
        body: JSON.stringify({ attendanceId: id, body: text }),
      });
      setBody('');
      await loadChat(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Chat SAMU (CRU) <AjudaIcone id="operador-chat-samu" capability="samu" /></h2>
      </div>
      <div className="card stack">
        <p className="muted">
          Esta tela não cadastra pessoas. Ela abre a conversa com a mesa do SAMU sobre um atendimento
          que o pedido de emergência já criou. Informe o identificador desse atendimento para ver as
          mensagens e responder.
        </p>
        <form className="form inline-form elemento" onSubmit={onLoad} data-maint-id="ebusc1">
          <span className="maint-tag">ebusc1</span>
          <label>
            Identificador do atendimento
            <input
              value={attendanceId}
              onChange={(e) => setAttendanceId(e.target.value)}
              placeholder="Identificador devolvido no pedido de emergência"
              required
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Carregar
          </button>
        </form>
        {error ? <p className="error-text">{error}</p> : null}
        <ul className="chat-log">
          {messages.map((msg) => (
            <li key={msg.id}>
              <strong>{msg.authorLabel}</strong> ({msg.authorKind}): {msg.body}
            </li>
          ))}
        </ul>
        <form className="form elemento" onSubmit={onSend} data-maint-id="eenvi1">
          <span className="maint-tag">eenvi1</span>
          <label>
            Mensagem
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy || !attendanceId.trim()}>
            Enviar
          </button>
        </form>
      </div>
    </>
  );
}
