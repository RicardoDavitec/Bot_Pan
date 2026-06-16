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
  service?: 'PANIC' | 'HEALTH';
  active: boolean;
  registrationSource?: string;
  createdAt: string;
};

type DeviceTokenItem = {
  id: string;
  userId: string;
  token: string;
  platform?: string;
};

type UserProfileOption = 'USER' | 'ADMIN_PANICO' | 'ADMIN_HEALTH' | 'ADMIN_MASTER';
type UserStatusFilter = 'ALL' | 'ACTIVE' | 'PENDING' | 'REJECTED';
type UserProfileFilter = 'ALL' | UserProfileOption;
type UserSortBy = 'name' | 'email' | 'cpf' | 'createdAt';
type SortDir = 'asc' | 'desc';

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
  name: string;
  email: string;
  cpf: string;
  phone: string;
  profile: UserProfileOption;
  supportOnly: boolean;
  service: 'PANIC' | 'HEALTH';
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
  if (user.role === 'ADMIN') {
    if (user.service === 'HEALTH' || user.supportOnly) return 'ADMIN_HEALTH';
    return 'ADMIN_PANICO';
  }
  return 'USER';
}

function profileToPayload(profile: UserProfileOption) {
  if (profile === 'ADMIN_MASTER') {
    return { role: 'ADMIN_MASTER' as const, supportOnly: false, service: 'PANIC' as const };
  }

  if (profile === 'ADMIN_HEALTH') {
    return { role: 'ADMIN' as const, supportOnly: true, service: 'HEALTH' as const };
  }

  if (profile === 'ADMIN_PANICO') {
    return { role: 'ADMIN' as const, supportOnly: false, service: 'PANIC' as const };
  }

  return { role: 'USER' as const, supportOnly: false, service: 'PANIC' as const };
}

function compareText(a: string, b: string, dir: SortDir) {
  return dir === 'asc' ? a.localeCompare(b, 'pt-BR') : b.localeCompare(a, 'pt-BR');
}

export function AdminUsersPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [pendingUsers, setPendingUsers] = useState<UserItem[]>([]);
  const [tokens, setTokens] = useState<DeviceTokenItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('ALL');
  const [profileFilter, setProfileFilter] = useState<UserProfileFilter>('ALL');
  const [sortBy, setSortBy] = useState<UserSortBy>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newUser, setNewUser] = useState<NewUserForm>(INITIAL_USER_FORM);
  const [draftByUserId, setDraftByUserId] = useState<Record<string, DraftEdit>>({});

  const isAdminMaster = user?.role === 'ADMIN_MASTER';

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, pendingData, tokenData] = await Promise.all([
        apiClient.request<UserItem[]>('/users'),
        apiClient.request<UserItem[]>('/users/pending'),
        apiClient.request<DeviceTokenItem[]>('/device-tokens'),
      ]);

      setUsers(usersData);
      setPendingUsers(pendingData);
      setTokens(tokenData);

      setDraftByUserId(
        Object.fromEntries(
          usersData.map((item) => [
            item.id,
            {
              name: item.name,
              email: item.email,
              cpf: item.cpf,
              phone: item.phone ?? '',
              profile: userToProfileOption(item),
              supportOnly: item.supportOnly ?? false,
              service: item.service ?? (item.supportOnly ? 'HEALTH' : 'PANIC'),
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
    const normalized = query.trim().toLowerCase();
    const filtered = users.filter((u) => {
      const draft = draftByUserId[u.id];
      const profile = draft?.profile ?? userToProfileOption(u);

      const matchesQuery = !normalized ||
        u.name.toLowerCase().includes(normalized) ||
        u.email.toLowerCase().includes(normalized) ||
        u.cpf.includes(normalized) ||
        (u.phone ?? '').toLowerCase().includes(normalized);

      const matchesStatus = statusFilter === 'ALL' || u.accountStatus === statusFilter;
      const matchesProfile = profileFilter === 'ALL' || profile === profileFilter;

      return matchesQuery && matchesStatus && matchesProfile;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'name') return compareText(a.name, b.name, sortDir);
      if (sortBy === 'email') return compareText(a.email, b.email, sortDir);
      if (sortBy === 'cpf') return compareText(a.cpf, b.cpf, sortDir);
      return sortDir === 'asc'
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [draftByUserId, profileFilter, query, sortBy, sortDir, statusFilter, users]);

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null;
  const filteredTokens = selectedUser
    ? tokens.filter((t) => t.userId === selectedUser.id)
    : [];

  function updateDraft(userId: string, patch: Partial<DraftEdit>) {
    setDraftByUserId((prev) => ({
      ...prev,
      [userId]: {
        ...(prev[userId] ?? {
          name: '',
          email: '',
          cpf: '',
          phone: '',
          profile: 'USER' as const,
          supportOnly: false,
          service: 'PANIC' as const,
          accountStatus: 'ACTIVE' as const,
        }),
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
          email: newUser.email.trim().toLowerCase(),
          cpf: newUser.cpf,
          phone: newUser.phone || undefined,
          password: newUser.password,
          role: profilePayload.role,
          supportOnly: profilePayload.supportOnly,
          service: profilePayload.service,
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
          name: draft.name,
          email: draft.email,
          cpf: draft.cpf,
          phone: draft.phone || undefined,
          role: profilePayload.role,
          supportOnly: profilePayload.supportOnly,
          service: profilePayload.service,
          accountStatus: draft.accountStatus,
        }),
      });
      setMessage('Cadastro do usuário atualizado com sucesso.');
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

  async function resetUserPassword(userId: string, userEmail: string) {
    const newPassword = window.prompt(
      `Definir nova senha para ${userEmail} (minimo 8 caracteres). Informe ao usuario para testar o login.`,
    );
    if (!newPassword) return;
    if (newPassword.length < 8) {
      setError('A senha deve ter no minimo 8 caracteres.');
      return;
    }

    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ password: newPassword }),
      });
      setMessage(`Senha redefinida para ${userEmail}. Peça ao usuario testar o login no portal.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao redefinir senha');
    } finally {
      setSaving(null);
    }
  }

  async function updatePendingDecision(userId: string, status: 'ACTIVE' | 'REJECTED') {
    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ accountStatus: status }),
      });
      setMessage(status === 'ACTIVE' ? 'Usuário aprovado com sucesso.' : 'Usuário rejeitado com sucesso.');
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar usuário pendente');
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
          Cadastro completo com inclusão, edição, exclusão, filtros e ordenação para grande volume.
        </p>
      </div>

      <div className="card stack">
        <p className="card-title">Cadastro de novo usuário</p>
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
              <option value="ADMIN_PANICO" disabled={!isAdminMaster}>Admin Pânico</option>
              <option value="ADMIN_HEALTH" disabled={!isAdminMaster}>Admin Saúde</option>
              <option value="ADMIN_MASTER" disabled={!isAdminMaster}>Admin MASTER</option>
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
        <div className="toolbar wrap">
          <p className="card-title">Usuários pendentes de aprovação (submenu Cadastro)</p>
          <span className="muted small">Pendentes atuais: {pendingUsers.length}</span>
        </div>

        {!isAdminMaster && (
          <p className="muted small">Somente ADMIN_MASTER pode aprovar ou rejeitar usuários pendentes.</p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Origem</th>
                <th>Criado em</th>
                <th className="acoes-col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">Nenhum usuário pendente no momento.</td>
                </tr>
              )}
              {pendingUsers.map((item) => (
                <tr key={`pending-${item.id}`}>
                  <td><strong>{item.name}</strong></td>
                  <td className="muted">{item.email}</td>
                  <td className="muted">{item.registrationSource ?? '-'}</td>
                  <td className="muted">{new Date(item.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td className="acoes-col">
                    <div className="row">
                      <button
                        className="btn btn-sm btn-success"
                        disabled={!isAdminMaster || saving === item.id}
                        type="button"
                        onClick={() => void updatePendingDecision(item.id, 'ACTIVE')}
                      >
                        Aprovar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        disabled={!isAdminMaster || saving === item.id}
                        type="button"
                        onClick={() => void updatePendingDecision(item.id, 'REJECTED')}
                      >
                        Rejeitar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stack mt-16">
        <div className="toolbar wrap">
          <p className="card-title">Gerenciar usuários</p>
          <span className="muted small">Total filtrado: {filteredUsers.length}</span>
        </div>

        <div className="toolbar wrap">
          <input
            placeholder="Buscar por nome, email, CPF ou telefone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as UserStatusFilter)}>
            <option value="ALL">Status: todos</option>
            <option value="ACTIVE">Status: ativo</option>
            <option value="PENDING">Status: pendente</option>
            <option value="REJECTED">Status: rejeitado</option>
          </select>
          <select value={profileFilter} onChange={(e) => setProfileFilter(e.target.value as UserProfileFilter)}>
            <option value="ALL">Perfil: todos</option>
            <option value="USER">Usuário padrão</option>
            <option value="ADMIN_PANICO">Admin Pânico</option>
            <option value="ADMIN_HEALTH">Admin Saúde</option>
            <option value="ADMIN_MASTER">Admin MASTER</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as UserSortBy)}>
            <option value="name">Ordenar por nome</option>
            <option value="email">Ordenar por email</option>
            <option value="cpf">Ordenar por CPF</option>
            <option value="createdAt">Ordenar por data</option>
          </select>
          <select value={sortDir} onChange={(e) => setSortDir(e.target.value as SortDir)}>
            <option value="asc">A-Z / mais antigo</option>
            <option value="desc">Z-A / mais novo</option>
          </select>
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
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Perfil</th>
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
                  const selectedProfile = draft?.profile ?? userToProfileOption(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <input
                          value={draft?.name ?? item.name}
                          onChange={(e) => updateDraft(item.id, { name: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td>
                        <input
                          type="email"
                          value={draft?.email ?? item.email}
                          onChange={(e) => updateDraft(item.id, { email: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td>
                        <input
                          value={draft?.cpf ?? item.cpf}
                          onChange={(e) => updateDraft(item.id, { cpf: e.target.value })}
                          maxLength={11}
                          disabled={disabled}
                        />
                      </td>
                      <td>
                        <input
                          value={draft?.phone ?? item.phone ?? ''}
                          onChange={(e) => updateDraft(item.id, { phone: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td>
                        <select
                          value={selectedProfile}
                          onChange={(e) => updateDraft(item.id, { profile: e.target.value as UserProfileOption })}
                          disabled={disabled}
                        >
                          <option value="USER">Usuário padrão</option>
                          <option value="ADMIN_PANICO" disabled={!isAdminMaster}>Admin Pânico</option>
                          <option value="ADMIN_HEALTH" disabled={!isAdminMaster}>Admin Saúde</option>
                          <option value="ADMIN_MASTER" disabled={!isAdminMaster}>Admin MASTER</option>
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
                          {isAdminMaster && (
                            <button
                              className="btn btn-sm"
                              disabled={disabled}
                              type="button"
                              onClick={() => void resetUserPassword(item.id, item.email)}
                            >
                              Redefinir senha
                            </button>
                          )}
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
            {users
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
              .map((u) => (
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