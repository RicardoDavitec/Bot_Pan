import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { uiGlyph } from '../../lib/ui-glyphs';

interface PendingUser {
  id: string;
  name: string;
  email: string;
  role: string;
  registrationSource: string;
  createdAt: string;
}

export function PendingUsersPage() {
  const { user, apiClient } = useAuth();
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);

  const isAdminMaster = user?.role === 'ADMIN_MASTER';

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.request<PendingUser[]>('/users/pending');
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar usuarios');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDecision(userId: string, status: 'ACTIVE' | 'REJECTED') {
    setProcessing(userId);
    setError(null);
    try {
      await apiClient.request(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ accountStatus: status }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao atualizar status');
    } finally {
      setProcessing(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Usuários Pendentes de Aprovação</h2>
        <p>Gerencie solicitações de acesso ao portal web (usuários e contatos).</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && <p className="loading-text">{uiGlyph('loading')} Carregando...</p>}

      {!loading && users.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{uiGlyph('doneEmpty')}</div>
          <p>Nenhum usuário pendente no momento.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <CrudTableWrap>
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Perfil</th>
                <th>Origem</th>
                <th>Cadastrado em</th>
                {isAdminMaster && <th>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                  <td>
                    <span className="badge badge-pending">{u.role}</span>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                    {u.registrationSource}
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                    {new Date(u.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  {isAdminMaster && (
                    <td>
                      <div className="row">
                        <button
                          className="btn btn-success btn-sm"
                          disabled={processing === u.id}
                          onClick={() => void handleDecision(u.id, 'ACTIVE')}
                          type="button"
                        >
                          {uiGlyph('approve')} Aprovar
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={processing === u.id}
                          onClick={() => void handleDecision(u.id, 'REJECTED')}
                          type="button"
                        >
                          {uiGlyph('fail')} Rejeitar
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </CrudTableWrap>
      )}
    </>
  );
}
