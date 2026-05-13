import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canEditManagedUser, getAdminBranch } from '../../admin/permissions';

type UserItem = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  accountStatus: 'PENDING' | 'ACTIVE' | 'REJECTED';
  supportOnly?: boolean;
  active: boolean;
  registrationSource?: string;
  createdAt: string;
};

type DeviceTokenItem = {
  id: string;
  userId: string;
  token: string;
  platform?: string;
  createdAt?: string;
};

type UserProfileOption = 'USER' | 'ADMIN_PANICO' | 'ADMIN_HEALTH' | 'ADMIN_MASTER';

type NewUserForm = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  password: string;
  profile: UserProfileOption;
  accountStatus: 'ACTIVE' | 'PENDING' | 'REJECTED';
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

type DraftEdit = {
  profile: UserProfileOption;
  supportOnly: boolean;
  accountStatus: 'PENDING' | 'ACTIVE' | 'REJECTED';
};

const INITIAL_USER_FORM: NewUserForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  password: '',
  profile: 'USER',
  accountStatus: 'ACTIVE',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

function userToProfileOption(user: UserItem): UserProfileOption {
  if (user.role === 'ADMIN_MASTER') return 'ADMIN_MASTER';
  if (user.role === 'ADMIN') return user.supportOnly ? 'ADMIN_HEALTH' : 'ADMIN_PANICO';
  return 'USER';
}

function profileToPayload(profile: UserProfileOption) {
  if (profile === 'ADMIN_MASTER') {
    return { role: 'ADMIN_MASTER' as const, supportOnly: false };
  }

  if (profile === 'ADMIN_HEALTH') {
    return { role: 'ADMIN' as const, supportOnly: true };
  }

  if (profile === 'ADMIN_PANICO') {
    return { role: 'ADMIN' as const, supportOnly: false };
  }

  return { role: 'USER' as const, supportOnly: false };
}

export function AdminUsersPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [tokens, setTokens] = useState<DeviceTokenItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newUser, setNewUser] = useState<NewUserForm>(INITIAL_USER_FORM);
  const [draftByUserId, setDraftByUserId] = useState<Record<string, DraftEdit>>({});

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, tokenData] = await Promise.all([
        apiClient.request<UserItem[]>('/users'),
        apiClient.request<DeviceTokenItem[]>('/device-tokens'),
      ]);
      setUsers(usersData);
      setTokens(tokenData);

      setDraftByUserId(
        Object.fromEntries(
          usersData.map((item) => [
            item.id,
            {
              profile: userToProfileOption(item),
              supportOnly: item.supportOnly ?? false,
              accountStatus: item.accountStatus,
            },
          ]),
        ),
      );

      if (!selectedUserId && usersData.length > 0) {
        setSelectedUserId(usersData[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar usuários');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    if (!query.trim()) return users;
    const normalized = query.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(normalized) ||
        u.email.toLowerCase().includes(normalized) ||
        u.cpf.includes(normalized),
    );
  }, [query, users]);

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null;
  const filteredTokens = selectedUser
    ? tokens.filter((t) => t.userId === selectedUser.id)
    : [];

  function updateDraft(userId: string, patch: Partial<DraftEdit>) {
    setDraftByUserId((prev) => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        ...patch,
      },
    }));
  }

  async function createUser(event: FormEvent) {
    event.preventDefault();
    setSaving('create-user');
    setError(null);
    setMessage(null);
    try {
      const profilePayload = profileToPayload(newUser.profile);
      await apiClient.request('/users', {
        method: 'POST',
        body: JSON.stringify({
          name: newUser.name,
          email: newUser.email,
          cpf: newUser.cpf,
          phone: newUser.phone || undefined,
          password: newUser.password,
          role: profilePayload.role,
          supportOnly: profilePayload.supportOnly,
          accountStatus: newUser.accountStatus,
          cep: newUser.cep || undefined,
          street: newUser.street || undefined,
          number: newUser.number || undefined,
          complement: newUser.complement || undefined,
          neighborhood: newUser.neighborhood || undefined,
          city: newUser.city || undefined,
          state: newUser.state || undefined,
        }),
      });
      setMessage('Usuário criado com sucesso.');
      setNewUser(INITIAL_USER_FORM);
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao criar usuário');
    } finally {
      setSaving(null);
    }
  }

  async function saveUserEdits(item: UserItem) {
    const draft = draftByUserId[item.id];
    if (!draft) return;

    setSaving(item.id);
    setError(null);
    setMessage(null);
    try {
      const profilePayload = profileToPayload(draft.profile);
      await apiClient.request(`/users/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          role: profilePayload.role,
          supportOnly: draft.supportOnly,
          accountStatus: draft.accountStatus,
        }),
      });
      setMessage('Perfil, função e status atualizados com sucesso.');
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao salvar alterações do usuário');
    } finally {
      setSaving(null);
    }
  }

  async function deleteUser(userId: string) {
    if (!confirm('Excluir este usuário? Esta ação não pode ser desfeita.')) return;
    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${userId}`, { method: 'DELETE' });
      setMessage('Usuário removido com sucesso.');
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao remover usuário');
    } finally {
      setSaving(null);
    }
  }

  async function removeDeviceToken(tokenId: string) {
    setSaving(tokenId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/device-tokens/${tokenId}`, { method: 'DELETE' });
      setMessage('Dispositivo removido da conta.');
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao remover dispositivo da conta');
    } finally {
      setSaving(null);
    }
  }

  const currentBranch = getAdminBranch(user);

  return (
    <>
      <div className="page-header">
        <h2>Usuários</h2>
        <p>
          Leitura global para administradores. Edição respeita o ramo operacional do perfil admin.
        </p>
      </div>

      <div className="card stack">
        <p className="card-title">Criar Usuário</p>
        <form className="form split" onSubmit={createUser}>
          <label>
            Nome
            <input value={newUser.name} onChange={(e) => setNewUser((s) => ({ ...s, name: e.target.value }))} required />
          </label>
          <label>
            Email
            <input type="email" value={newUser.email} onChange={(e) => setNewUser((s) => ({ ...s, email: e.target.value }))} required />
          </label>
          <label>
            CPF
            <input value={newUser.cpf} onChange={(e) => setNewUser((s) => ({ ...s, cpf: e.target.value }))} pattern="\d{11}" maxLength={11} required />
          </label>
          <label>
            Telefone
            <input value={newUser.phone} onChange={(e) => setNewUser((s) => ({ ...s, phone: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Senha inicial
            <input type="password" value={newUser.password} onChange={(e) => setNewUser((s) => ({ ...s, password: e.target.value }))} minLength={8} required />
          </label>
          <label>
            Perfil
            <select value={newUser.profile} onChange={(e) => setNewUser((s) => ({ ...s, profile: e.target.value as UserProfileOption }))}>
              <option value="USER">Usuário padrão</option>
              <option value="ADMIN_PANICO">Admin Pânico</option>
              <option value="ADMIN_HEALTH">Admin Saúde</option>
              <option value="ADMIN_MASTER">Admin MASTER</option>
            </select>
          </label>
          <label>
            CEP
            <input value={newUser.cep} onChange={(e) => setNewUser((s) => ({ ...s, cep: e.target.value }))} placeholder="(opcional)" maxLength={8} />
          </label>
          <label>
            Logradouro
            <input value={newUser.street} onChange={(e) => setNewUser((s) => ({ ...s, street: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Número
            <input value={newUser.number} onChange={(e) => setNewUser((s) => ({ ...s, number: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Complemento
            <input value={newUser.complement} onChange={(e) => setNewUser((s) => ({ ...s, complement: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Bairro
            <input value={newUser.neighborhood} onChange={(e) => setNewUser((s) => ({ ...s, neighborhood: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Cidade
            <input value={newUser.city} onChange={(e) => setNewUser((s) => ({ ...s, city: e.target.value }))} placeholder="(opcional)" />
          </label>
          <label>
            Estado (UF)
            <input value={newUser.state} onChange={(e) => setNewUser((s) => ({ ...s, state: e.target.value }))} placeholder="(opcional)" maxLength={2} />
          </label>
          <label>
            Status da conta
            <select value={newUser.accountStatus} onChange={(e) => setNewUser((s) => ({ ...s, accountStatus: e.target.value as 'ACTIVE' | 'PENDING' | 'REJECTED' }))}>
              <option value="ACTIVE">Ativa</option>
              <option value="PENDING">Pendente</option>
              <option value="REJECTED">Rejeitada</option>
            </select>
          </label>
          <div className="row end">
            <button className="btn btn-primary" disabled={saving === 'create-user'} type="submit">
              {saving === 'create-user' ? 'Salvando...' : 'Criar usuário'}
            </button>
          </div>
        </form>
      </div>

      <div className="card stack mt-16">
        <div className="toolbar">
          <p className="card-title">Gerenciar usuários</p>
          <input placeholder="Buscar por nome, email ou CPF" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-ok">{message}</div>}
        {loading && <p className="loading-text">Carregando dados...</p>}

        {!loading && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>Perfil</th>
                  <th>Função</th>
                  <th>Status</th>
                  <th>Origem</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((item) => {
                  const canEdit = canEditManagedUser(user, item);
                  const disabled = !canEdit || saving === item.id;
                  const draft = draftByUserId[item.id];

                  return (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td className="muted">{item.email}</td>
                      <td className="muted">{item.phone ?? '—'}</td>
                      <td>
                        <select
                          value={draft?.profile ?? userToProfileOption(item)}
                          onChange={(e) => updateDraft(item.id, { profile: e.target.value as UserProfileOption })}
                          disabled={disabled}
                        >
                          <option value="USER">Usuário padrão</option>
                          <option value="ADMIN_PANICO">Admin Pânico</option>
                          <option value="ADMIN_HEALTH">Admin Saúde</option>
                          <option value="ADMIN_MASTER">Admin MASTER</option>
                        </select>
                      </td>
                      <td>
                        <select
                          value={(draft?.supportOnly ?? item.supportOnly) ? 'HEALTH' : 'PANICO'}
                          onChange={(e) => updateDraft(item.id, { supportOnly: e.target.value === 'HEALTH' })}
                          disabled={disabled || (draft?.profile ?? userToProfileOption(item)) === 'ADMIN_MASTER'}
                        >
                          <option value="PANICO">Pânico</option>
                          <option value="HEALTH">Saúde</option>
                        </select>
                      </td>
                      <td>
                        <select
                          value={draft?.accountStatus ?? item.accountStatus}
                          onChange={(e) => updateDraft(item.id, { accountStatus: e.target.value as 'PENDING' | 'ACTIVE' | 'REJECTED' })}
                          disabled={disabled}
                        >
                          <option value="ACTIVE">Ativa</option>
                          <option value="PENDING">Pendente</option>
                          <option value="REJECTED">Rejeitada</option>
                        </select>
                      </td>
                      <td className="muted">{item.registrationSource ?? '-'}</td>
                      <td className="acoes-col">
                        <div className="row">
                          <button className="btn btn-sm btn-primary" disabled={disabled} type="button" onClick={() => void saveUserEdits(item)}>
                            Salvar
                          </button>
                          <button className="btn btn-sm btn-danger" disabled={disabled} type="button" onClick={() => void deleteUser(item.id)}>
                            Excluir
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

        <p className="muted small">
          Seu ramo atual: <strong>{currentBranch ?? 'N/D'}</strong>.
        </p>
      </div>

      <div className="card stack mt-16">
        <div className="toolbar">
          <p className="card-title">Dispositivos vinculados por usuário</p>
          <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
            <option value="">Selecione um usuário</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
            ))}
          </select>
        </div>

        {!selectedUser && <p className="muted">Selecione um usuário para visualizar os dispositivos vinculados.</p>}

        {selectedUser && (
          <>
            <p className="muted small">
              Exibindo dispositivos vinculados ao usuário selecionado: <strong>{selectedUser.name}</strong>
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID do Dispositivo</th>
                    <th>Plataforma</th>
                    <th>Token</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTokens.map((t) => (
                    <tr key={t.id}>
                      <td className="mono">{t.id}</td>
                      <td>{t.platform ?? '-'}</td>
                      <td className="mono">{t.token}</td>
                      <td>
                        <button className="btn btn-sm btn-danger" disabled={saving === t.id} type="button" onClick={() => void removeDeviceToken(t.id)}>
                          Remover dispositivo
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredTokens.length === 0 && (
                    <tr>
                      <td colSpan={4} className="muted">Nenhum dispositivo encontrado para o usuário selecionado no escopo atual.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
