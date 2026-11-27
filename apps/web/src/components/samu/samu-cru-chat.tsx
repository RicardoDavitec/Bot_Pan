import { FormEvent, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { getSamuCruAttendanceId } from '../../lib/samu-cru-session';

type ChatMsg = {
  id: string;
  body: string;
  createdAt: string;
  authorKind: string;
  authorLabel: string;
};

export function SamuCruChat({ attendanceId }: { attendanceId?: string | null }) {
  const { apiClient } = useAuth();
  const id = attendanceId ?? getSamuCruAttendanceId();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) {
      setMessages([]);
      return;
    }
    const load = () =>
      void apiClient
        .request<ChatMsg[]>(`/integrations/samu/chat?attendanceId=${encodeURIComponent(id)}`)
        .then(setMessages)
        .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Falha no chat'));
    void load();
    const timer = window.setInterval(load, 4000);
    return () => window.clearInterval(timer);
  }, [apiClient, id]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!id || !body.trim()) return;
    await apiClient.request('/integrations/samu/chat', {
      method: 'POST',
      body: JSON.stringify({ attendanceId: id, body: body.trim() }),
    });
    setBody('');
    const list = await apiClient.request<ChatMsg[]>(
      `/integrations/samu/chat?attendanceId=${encodeURIComponent(id)}`,
    );
    setMessages(list);
  }

  if (!id) {
    return <p className="samu-cru-chat-hint">Peca socorro primeiro para abrir o chat da CRU.</p>;
  }

  return (
    <div className="samu-cru-chat elemento" data-testid="samu-cru-chat" data-maint-id="cchat1">
      <span className="maint-tag">cchat1</span>
      {error ? <p className="samu-cru-chat-hint">{error}</p> : null}
      <div ref={listRef} className="samu-cru-chat-list">
        {messages.map((m) => (
          <div key={m.id}>
            <div className="samu-cru-chat-stamp">
              {m.authorKind} · {m.authorLabel}
            </div>
            <div>{m.body}</div>
          </div>
        ))}
        {!messages.length ? <p className="samu-cru-chat-hint">Sem mensagens.</p> : null}
      </div>
      <form className="samu-cru-chat-form" onSubmit={(e) => void send(e)}>
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Mensagem para a CRU"
        />
        <button type="submit" className="btn btn-sm btn-primary">
          Enviar
        </button>
      </form>
    </div>
  );
}
