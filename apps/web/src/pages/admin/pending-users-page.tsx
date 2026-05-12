import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';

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
    <section>
      <h2>Usuarios Pendentes de Aprovacao</h2>
      <p>
        <Link to="/admin">← Voltar ao painel</Link>
      </p>

      {loading && <p>Carregando...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && users.length === 0 && <p>Nenhum usuario pendente no momento.</p>}

      {!loading && users.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Role</th>
              <th>Origem</th>
              <th>Cadastrado em</th>
              {isAdminMaster && <th>Acoes</th>}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.registrationSource}</td>
                <td>{new Date(u.createdAt).toLocaleDateString('pt-BR')}</td>
                {isAdminMaster && (
                  <td>
                    <button
                      disabled={processing === u.id}
                      onClick={() => void handleDecision(u.id, 'ACTIVE')}
                      type="button"
                    >
                      Aprovar
                    </button>{' '}
                    <button
                      disabled={processing === u.id}
                      onClick={() => void handleDecision(u.id, 'REJECTED')}
                      type="button"
                    >
                      Rejeitar
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
