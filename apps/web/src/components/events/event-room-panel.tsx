import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';

type Participant = { userId: string; name: string; role: string; privateOk?: boolean };
type RoomMessage = {
  id: string;
  body: string;
  authorUserId: string | null;
  authorRole: string;
  authorName: string;
  createdAt: string;
};

const ROLE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  CONTACT: 'Contato',
  CAREGIVER: 'Cuidador',
  OPERATOR: 'Operador',
  SAMU: 'SAMU',
};

function roomStamp(message: RoomMessage) {
  const prefix =
    message.authorRole === 'OPERATOR'
      ? 'opr-web'
      : message.authorRole === 'CONTACT'
        ? 'cnt'
        : message.authorRole === 'TITULAR'
          ? 'tit'
          : message.authorRole === 'CAREGIVER'
            ? 'cui'
            : message.authorRole === 'SAMU'
              ? 'opr-viatura'
              : 'opr';
  const parts = message.authorName.trim().split(/\s+/).filter(Boolean);
  const short = parts.length > 1 ? `${parts[0]} ${parts[1].slice(0, 1)}` : parts[0] || 'sem-nome';
  const time = new Date(message.createdAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'America/Sao_Paulo',
  });
  return `${prefix}-${short}- ${time}`;
}

export function EventRoomPanel({
  eventId,
  onClose,
  embedded = false,
}: {
  eventId: string;
  onClose: () => void;
  embedded?: boolean;
}) {
  const { apiClient } = useAuth();
  const [status, setStatus] = useState('');
  const [writable, setWritable] = useState(false);
  const [selfUserId, setSelfUserId] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [body, setBody] = useState('');
  const [peerUserId, setPeerUserId] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const path = peerUserId
      ? `/panic-events/${eventId}/room/pair?peerUserId=${encodeURIComponent(peerUserId)}`
      : `/panic-events/${eventId}/room`;
    const data = await apiClient.request<{
      status?: string;
      writable: boolean;
      selfUserId: string;
      participants?: Participant[];
      messages: RoomMessage[];
    }>(path);
    if (data.status) setStatus(data.status);
    setWritable(data.writable);
    setSelfUserId(data.selfUserId);
    if (data.participants) setParticipants(data.participants);
    setMessages(data.messages);
  }

  useEffect(() => {
    let stop = false;
    const tick = () => {
      load()
        .then(() => {
          if (!stop) setError('');
        })
        .catch((err: unknown) => {
          if (!stop) setError(err instanceof Error ? err.message : 'Falha ao abrir a sala');
        });
    };
    tick();
    void apiClient.request(`/panic-events/${eventId}/room/open`, { method: 'POST' }).catch(() => undefined);
    const timer = setInterval(tick, 4000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [eventId, peerUserId]);

  async function send() {
    const text = body.trim();
    if (!text) return;
    const path = peerUserId ? `/panic-events/${eventId}/room/pair` : `/panic-events/${eventId}/room`;
    const payload = peerUserId ? { peerUserId, body: text } : { body: text };
    await apiClient.request(path, { method: 'POST', body: JSON.stringify(payload) });
    setBody('');
    await load();
  }

  const others = participants.filter((item) => item.userId !== selfUserId && item.privateOk !== false);

  return (
    <aside
      className="card"
      style={{
        margin: embedded ? 0 : '12px 16px',
        maxHeight: embedded ? 360 : 420,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{peerUserId ? 'Conversa entre duas pessoas' : 'Sala do socorro'}</strong>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Fechar
        </button>
      </div>
      <p style={{ margin: '4px 0 8px', fontSize: 13 }}>
        {status ? `Evento ${status === 'OPEN' ? 'Aberto' : status === 'ACKNOWLEDGED' ? 'Em atendimento' : status === 'CLOSED' || status === 'RESOLVED' ? 'Encerrado' : status}. ` : ''}
        {writable ? 'Mensagens abertas.' : 'Evento encerrado: somente leitura.'}
      </p>
      {error ? <p className="error-text">{error}</p> : null}
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPeerUserId('')} disabled={!peerUserId}>
          Sala comum
        </button>
        <select className="select-sm" value={peerUserId} onChange={(e) => setPeerUserId(e.target.value)}>
          <option value="">Chamar em separado...</option>
          {others.map((item) => (
            <option key={item.userId} value={item.userId}>
              {item.name} ({ROLE_LABEL[item.role] ?? item.role})
            </option>
          ))}
        </select>
      </div>
      <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {messages.map((message) => (
          <div key={message.id}>
            <div className="event-room-stamp">{roomStamp(message)}</div>
            <div className="event-room-body">- {message.body}</div>
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        <input
          className="input"
          value={body}
          disabled={!writable}
          placeholder={writable ? 'Escreva uma mensagem' : 'Sala fechada'}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void send();
          }}
        />
        <button type="button" className="btn btn-primary btn-sm" disabled={!writable} onClick={() => void send()}>
          Enviar
        </button>
      </div>
    </aside>
  );
}
