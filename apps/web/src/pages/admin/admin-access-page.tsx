import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canManageAdmins, getAdminBranch } from '../../admin/permissions';

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  supportOnly?: boolean;
  active: boolean;
  accountStatus: 'PENDING' | 'ACTIVE' | 'REJECTED';
  createdAt: string;
};

export function AdminAccessPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);

  const canEditAdmins = canManageAdmins(user);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.request<UserItem[]>('/users');
      setUsers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar administradores');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const admins = useMemo(
    () => users.filter((u) => u.role === 'ADMIN' || u.role === 'ADMIN_MASTER'),
    [users],
  );

  async function patchAdmin(id: string, payload: Record<string, unknown>) {
    setProcessing(id);
    setError(null);
    try {
      await apiClient.request(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar administrador');
    } finally {
      setProcessing(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Administradores e Permissões</h2>
        <p>
          Perfis: <strong>MASTER</strong> (acesso total), <strong>Admin Pânico</strong> (edição em usuários da função Pânico) e <strong>Admin Saúde</strong> (edição em usuários da função Saúde).
        </p>
      </div>

      {!canEditAdmins && (
        <div className="alert alert-ok">
          Seu perfil possui acesso de leitura aos administradores. Alterações de permissões são exclusivas do usuário MASTER.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="loading-text">Carregando administradores...</p>}

      {!loading && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Perfil</th>
                <th>Ramo</th>
                <th>Status</th>
                <th>Criado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => {
                const branch = getAdminBranch(admin);
                const disabled = !canEditAdmins || processing === admin.id;

                return (
                  <tr key={admin.id}>
                    <td>
                      <strong>{admin.name}</strong>
                    </td>
                    <td className="muted">{admin.email}</td>
                    <td>
                      <span className={`badge ${admin.role === 'ADMIN_MASTER' ? 'badge-admin' : 'badge-active'}`}>
                        {admin.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${branch === 'HEALTH' ? 'badge-pending' : 'badge-active'}`}>
                        {branch ?? 'N/D'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${admin.active ? 'badge-active' : 'badge-rejected'}`}>
                        {admin.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="muted">{new Date(admin.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <div className="row">
                        {admin.role !== 'ADMIN_MASTER' && (
                          <button
                            className="btn btn-sm btn-primary"
                            disabled={disabled}
                            type="button"
                            onClick={() => void patchAdmin(admin.id, { role: 'ADMIN_MASTER' })}
                          >
                            Tornar MASTER
                          </button>
                        )}
                        {admin.role === 'ADMIN_MASTER' && (
                          <button
                            className="btn btn-sm btn-ghost"
                            disabled={disabled}
                            type="button"
                            onClick={() => void patchAdmin(admin.id, { role: 'ADMIN' })}
                          >
                            Remover MASTER
                          </button>
                        )}
                        {admin.role === 'ADMIN' && (
                          <>
                            <button
                              className="btn btn-sm btn-success"
                              disabled={disabled}
                              type="button"
                              onClick={() => void patchAdmin(admin.id, { supportOnly: false })}
                            >
                              Ramo Pânico
                            </button>
                            <button
                              className="btn btn-sm btn-ghost"
                              disabled={disabled}
                              type="button"
                              onClick={() => void patchAdmin(admin.id, { supportOnly: true })}
                            >
                              Ramo Saúde
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-sm btn-danger"
                          disabled={disabled}
                          type="button"
                          onClick={() => void patchAdmin(admin.id, { active: !admin.active })}
                        >
                          {admin.active ? 'Desativar' : 'Ativar'}
                        </button>
                      </div>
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
