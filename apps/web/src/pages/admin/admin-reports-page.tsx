import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';

type AuditLogItem = {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

type PanicEventItem = {
  id: string;
  status: string;
  eventType: 'PANIC' | 'HEALTH';
  triggerMode?: string;
  createdAt: string;
  userId?: string;
  user?: { id: string; name: string; email: string };
};

type NotificationLogItem = {
  id: string;
  panicEventId: string;
  contactId?: string;
  channel?: string;
  status?: string;
  message?: string;
  createdAt: string;
};

type NotificationStatusResponse = {
  panicEventId: string;
  contacts?: Array<{
    contactId: string;
    contactName: string;
    contactUserId?: string | null;
    readAt?: string | null;
    delivered?: boolean;
  }>;
  notificationLogs?: Array<Record<string, unknown>>;
};

function normalizeValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return JSON.stringify(value);
}

function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;

  const columns = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row).forEach((key) => set.add(key));
      return set;
    }, new Set<string>()),
  );

  const csv = [
    columns.join(','),
    ...rows.map((row) =>
      columns
        .map((col) => {
          const safe = normalizeValue(row[col]).split('"').join('""');
          return `"${safe}"`;
        })
        .join(','),
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AdminReportsPage() {
  const { apiClient } = useAuth();
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [panicEvents, setPanicEvents] = useState<PanicEventItem[]>([]);
  const [receivedEvents, setReceivedEvents] = useState<PanicEventItem[]>([]);
  const [notificationLogs, setNotificationLogs] = useState<NotificationLogItem[]>([]);
  const [readReceipts, setReadReceipts] = useState<Array<Record<string, unknown>>>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [auditUserFilter, setAuditUserFilter] = useState('ALL');
  const [auditActionFilter, setAuditActionFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function jumpTo(sectionId: string) {
    const node = document.getElementById(sectionId);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [auditData, panicData, receivedData, notificationData] = await Promise.all([
        apiClient.request<AuditLogItem[]>('/audit/logs'),
        apiClient.request<PanicEventItem[]>('/panic-events'),
        apiClient.request<PanicEventItem[]>('/panic-events/received'),
        apiClient.request<NotificationLogItem[]>('/notifications/logs'),
      ]);

      setAuditLogs(auditData);
      setPanicEvents(panicData);
      setReceivedEvents(receivedData);
      setNotificationLogs(notificationData);
      if (!selectedEventId && panicData.length > 0) {
        setSelectedEventId(panicData[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar relatórios');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedEventId) {
      setReadReceipts([]);
      return;
    }

    async function loadReceipts() {
      try {
        const status = await apiClient.request<NotificationStatusResponse>(
          `/panic-events/${selectedEventId}/notification-status`,
        );

        const rows: Array<Record<string, unknown>> = [];
        (status.contacts ?? []).forEach((contact) => {
          rows.push({
            panicEventId: status.panicEventId,
            contactId: contact.contactId,
            contactName: contact.contactName,
            contactUserId: contact.contactUserId,
            delivered: contact.delivered ?? false,
            readAt: contact.readAt ?? null,
          });
        });

        setReadReceipts(rows);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Falha ao carregar receipts');
      }
    }

    void loadReceipts();
  }, [apiClient, selectedEventId]);

  const metrics = useMemo(
    () => ({
      audit: auditLogs.length,
      panic: panicEvents.length,
      received: receivedEvents.length,
      notifications: notificationLogs.length,
      receipts: readReceipts.length,
    }),
    [
      auditLogs.length,
      panicEvents.length,
      receivedEvents.length,
      notificationLogs.length,
      readReceipts.length,
    ],
  );

  const auditUsers = useMemo(
    () => Array.from(new Set(auditLogs.map((log) => log.userId))),
    [auditLogs],
  );

  const auditActions = useMemo(
    () => Array.from(new Set(auditLogs.map((log) => log.action))),
    [auditLogs],
  );

  const filteredAuditLogs = useMemo(
    () =>
      auditLogs.filter((log) => {
        const userMatch = auditUserFilter === 'ALL' || log.userId === auditUserFilter;
        const actionMatch =
          auditActionFilter === 'ALL' ||
          log.action.toLowerCase().includes(auditActionFilter.toLowerCase());

        return userMatch && actionMatch;
      }),
    [auditActionFilter, auditLogs, auditUserFilter],
  );

  return (
    <>
      <div className="page-header">
        <h2>Relatórios Operacionais</h2>
        <p>
          Visualize e exporte em CSV os registros de auditoria, eventos, confirmações de leitura e notificações da plataforma Safe Vida.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="loading-text">Carregando relatórios...</p>}

      {!loading && (
        <>
          <div className="grid-cards">
            <button className="nav-card nav-card-button" type="button" onClick={() => jumpTo('sec-auditoria')}>
              <span className="nav-card-title">Log de Auditoria</span>
              <span className="nav-card-desc">{metrics.audit} registros</span>
            </button>
            <button className="nav-card nav-card-button" type="button" onClick={() => jumpTo('sec-eventos')}>
              <span className="nav-card-title">Eventos de Pânico/Saúde</span>
              <span className="nav-card-desc">{metrics.panic} eventos próprios</span>
            </button>
            <button className="nav-card nav-card-button" type="button" onClick={() => jumpTo('sec-recebidos')}>
              <span className="nav-card-title">Eventos Recebidos</span>
              <span className="nav-card-desc">{metrics.received} eventos recebidos</span>
            </button>
            <button className="nav-card nav-card-button" type="button" onClick={() => jumpTo('sec-notificacoes')}>
              <span className="nav-card-title">Log de Notificações</span>
              <span className="nav-card-desc">{metrics.notifications} notificações</span>
            </button>
            <button className="nav-card nav-card-button" type="button" onClick={() => jumpTo('sec-leituras')}>
              <span className="nav-card-title">Confirmações de Leitura</span>
              <span className="nav-card-desc">{metrics.receipts} confirmações</span>
            </button>
          </div>

          <div className="card stack mt-16" id="sec-auditoria">
            <div className="toolbar wrap">
              <p className="card-title">Log de Auditoria</p>
              <div className="row">
                <select value={auditUserFilter} onChange={(e) => setAuditUserFilter(e.target.value)}>
                  <option value="ALL">Todos os usuários</option>
                  {auditUsers.map((userId) => (
                    <option key={userId} value={userId}>{userId}</option>
                  ))}
                </select>
                <select value={auditActionFilter} onChange={(e) => setAuditActionFilter(e.target.value)}>
                  <option value="ALL">Todas as ações</option>
                  {auditActions.map((action) => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => downloadCsv('log_auditoria.csv', filteredAuditLogs as unknown as Record<string, unknown>[])}>
                Exportar CSV
              </button>
            </div>
            <CrudTableWrap>
              <table>
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>Ação</th>
                    <th>Tipo de Entidade</th>
                    <th>ID da Entidade</th>
                    <th>Data/Hora</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="mono">{log.userId}</td>
                      <td><strong>{log.action}</strong></td>
                      <td>{log.entityType}</td>
                      <td className="mono">{log.entityId}</td>
                      <td className="muted">{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CrudTableWrap>
          </div>

          <div className="card stack mt-16" id="sec-eventos">
            <div className="toolbar">
              <p className="card-title">Eventos de Pânico e Saúde</p>
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => downloadCsv('eventos_panico_saude.csv', panicEvents as unknown as Record<string, unknown>[])}>
                Exportar eventos
              </button>
            </div>
            <label>
              Selecione o evento para detalhar confirmações
              <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
                <option value="">Selecione um evento</option>
                {panicEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {new Date(ev.createdAt).toLocaleString('pt-BR')} - {ev.eventType} - {ev.status}
                  </option>
                ))}
              </select>
            </label>

            <CrudTableWrap className="mt-8" id="sec-recebidos">
              <table>
                <thead>
                  <tr>
                    <th>Data/Hora</th>
                    <th>Tipo</th>
                    <th>Status</th>
                    <th>Gatilho</th>
                  </tr>
                </thead>
                <tbody>
                  {receivedEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td className="muted">{new Date(ev.createdAt).toLocaleString('pt-BR')}</td>
                      <td>{ev.eventType === 'PANIC' ? 'Pânico' : 'Saúde'}</td>
                      <td>{ev.status}</td>
                      <td>{ev.triggerMode ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CrudTableWrap>

            <CrudTableWrap className="mt-8" id="sec-leituras">
              <table>
                <thead>
                  <tr>
                    <th>ID do Contato</th>
                    <th>Contato</th>
                    <th>Entrega</th>
                    <th>Lido em</th>
                  </tr>
                </thead>
                <tbody>
                  {readReceipts.map((row, idx) => (
                    <tr key={`${String(row.contactId)}-${idx}`}>
                      <td className="mono">{String(row.contactId ?? '')}</td>
                      <td>{String(row.contactName ?? '-')}</td>
                      <td>
                        <span className={`badge ${row.delivered ? 'badge-active' : 'badge-rejected'}`}>
                          {row.delivered ? 'Entregue' : 'Pendente'}
                        </span>
                      </td>
                      <td className="muted">
                        {row.readAt ? new Date(String(row.readAt)).toLocaleString('pt-BR') : 'Não lido'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CrudTableWrap>
            <div className="row">
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => downloadCsv('confirmacoes_leitura.csv', readReceipts)}>
                Exportar confirmações
              </button>
            </div>
          </div>

          <div className="card stack mt-16" id="sec-notificacoes">
            <div className="toolbar">
              <p className="card-title">Log de Notificações</p>
              <button className="btn btn-sm btn-ghost" type="button" onClick={() => downloadCsv('log_notificacoes_panico.csv', notificationLogs as unknown as Record<string, unknown>[])}>
                Exportar CSV
              </button>
            </div>
            <CrudTableWrap>
              <table>
                <thead>
                  <tr>
                    <th>ID do Evento</th>
                    <th>Canal</th>
                    <th>Status</th>
                    <th>Mensagem</th>
                    <th>Data/Hora</th>
                  </tr>
                </thead>
                <tbody>
                  {notificationLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="mono">{log.panicEventId}</td>
                      <td>{log.channel ?? '-'}</td>
                      <td>
                        <span className={`badge ${log.status === 'SENT' ? 'badge-active' : 'badge-pending'}`}>
                          {log.status ?? '-'}
                        </span>
                      </td>
                      <td className="muted">{log.message ?? '-'}</td>
                      <td className="muted">{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CrudTableWrap>
          </div>
        </>
      )}
    </>
  );
}
