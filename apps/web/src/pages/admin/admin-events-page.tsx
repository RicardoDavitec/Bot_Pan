import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';

type LiveEvent = {
  id: string;
  userId: string;
  eventType: string;
  status: string;
  triggerMode?: string;
  healthRiskProfile?: string;
  addressCity?: string;
  addressState?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
};

const MAX_EVENTS = 50;
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECTS = 3;

function eventTypeLabel(type: string) {
  if (type === 'HEALTH') return { label: 'Saúde', cls: 'badge-pending' };
  return { label: 'Pânico', cls: 'badge-error' };
}

function statusLabel(status: string) {
  if (status === 'OPEN') return { label: 'Aberto', cls: 'badge-error' };
  if (status === 'ACKNOWLEDGED') return { label: 'Em atendimento', cls: 'badge-pending' };
  if (status === 'RESOLVED') return { label: 'Resolvido', cls: 'badge-active' };
  return { label: status, cls: '' };
}

export function AdminEventsPage() {
  const { accessToken } = useAuth();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [fallbackPolling, setFallbackPolling] = useState(false);
  const reconnectCount = useRef(0);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    function connect() {
      if (esRef.current) {
        esRef.current.close();
      }
      const token = accessToken ?? '';
      // EventSource does not support headers natively; use query param for token
      const url = `/api/panic-events/stream?token=${encodeURIComponent(token)}`;
      const es = new EventSource(url);
      esRef.current = es;

      es.onopen = () => {
        setConnected(true);
        reconnectCount.current = 0;
      };

      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data as string) as LiveEvent;
          setEvents((prev) => [data, ...prev].slice(0, MAX_EVENTS));
          // alert sonoro opcional
          if (data.eventType === 'PANIC') {
            try { new Audio('/alert.mp3').play().catch(() => {}); } catch (_) {}
          }
        } catch (_) {}
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        reconnectCount.current += 1;
        if (reconnectCount.current >= MAX_RECONNECTS) {
          setFallbackPolling(true);
        } else {
          setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };
    }

    connect();

    return () => {
      esRef.current?.close();
    };
  }, [accessToken]);

  // Fallback: polling a cada 5s se SSE falhou
  useEffect(() => {
    if (!fallbackPolling) return;
    const id = setInterval(async () => {
      try {
        const res = await fetch('/api/panic-events?limit=10', {
          headers: { Authorization: `Bearer ${accessToken ?? ''}` },
        });
        if (res.ok) {
          const data = (await res.json()) as LiveEvent[];
          setEvents((prev) => {
            const existingIds = new Set(prev.map((e) => e.id));
            const newItems = data.filter((e) => !existingIds.has(e.id));
            return [...newItems, ...prev].slice(0, MAX_EVENTS);
          });
        }
      } catch (_) {}
    }, 5000);
    return () => clearInterval(id);
  }, [fallbackPolling, accessToken]);

  return (
    <>
      <div className="page-header">
        <h2>Eventos ao Vivo</h2>
        <p>
          {fallbackPolling ? (
            <span className="badge badge-pending">Polling (SSE indisponível)</span>
          ) : connected ? (
            <span className="badge badge-active">● Conectado</span>
          ) : (
            <span className="badge badge-error">Reconectando…</span>
          )}
        </p>
      </div>

      {events.length === 0 ? (
        <div className="empty-state">Nenhum evento recebido ainda.</div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Usuário</th>
                <th>Perfil de Risco</th>
                <th>Localização</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => {
                const et = eventTypeLabel(ev.eventType);
                const st = statusLabel(ev.status);
                return (
                  <tr key={ev.id}>
                    <td>{new Date(ev.createdAt).toLocaleTimeString('pt-BR')}</td>
                    <td><span className={`badge ${et.cls}`}>{et.label}</span></td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{ev.userId}</td>
                    <td>{ev.healthRiskProfile ?? '—'}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {ev.addressCity ? `${ev.addressCity}/${ev.addressState}` : (ev.latitude ? `${ev.latitude.toFixed(4)}, ${ev.longitude?.toFixed(4)}` : '—')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
