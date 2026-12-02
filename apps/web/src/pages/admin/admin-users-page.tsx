import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canEditManagedUser, getAdminBranch } from '../../admin/permissions';
import type { AccountStatus } from '../../auth/types';
import { contactForRole, hasHealth, isMaster, isStaff, isTitular, type UserRole, type UserService } from '../../lib/profile';
import { ContactToggle } from '../../components/admin/contact-toggle';
import { CrudFilterBox, CrudFilterField, FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { UserSearchField } from '../../components/admin/user-search-field';
import { SigsPatientSearchModal } from '../../components/sigs/sigs-patient-search-modal';
import {
  approvalProfileOptionsForActor,
  isStaffProfileOption,
  profileToPayload,
  serviceRequiresSigs,
  profileOptionsForActor,
  TITULAR_PROFILE_OPTIONS,
  userToProfileOption,
  type UserProfileOption,
} from '../../lib/titular-profile';

type UserItem = {
  id: string;
  name: string;
  email: string | null;
  cpf: string | null;
  phone?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  service?: UserService | null;
  contact?: boolean;
  sigsMatricula?: string | null;
  registrationSource?: string;
  createdAt: string;
  caregiverLinkCount?: number;
};

type DeviceTokenItem = {
  id: string;
  userId: string;
  token: string;
  platform?: string;
};

type UserProfileFilter = 'ALL' | UserProfileOption;
type UserStatusFilter = 'ALL' | AccountStatus;
type UserSortBy = 'name' | 'email' | 'cpf' | 'createdAt';
type SortDir = 'asc' | 'desc';

type NewUserForm = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  password: string;
  profile: UserProfileOption;
  contact: boolean;
  accountStatus: AccountStatus;
  sigsMatricula: string;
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
  contact: boolean;
  accountStatus: AccountStatus;
  sigsMatricula: string;
};

type PendingDraft = { profile: UserProfileOption | ''; contact: boolean; sigsMatricula: string };

const INITIAL_USER_FORM: NewUserForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  password: '',
  profile: 'USER_PANIC',
  contact: false,
  accountStatus: 'ACTIVE',
  sigsMatricula: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
};

function compareText(a: string, b: string, dir: SortDir) {
  return dir === 'asc' ? a.localeCompare(b, 'pt-BR') : b.localeCompare(a, 'pt-BR');
}

const USER_STATUS_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ACTIVE', label: 'Ativo' },
  { value: 'PENDING', label: 'Pendente' },
  { value: 'REJECTED', label: 'Rejeitado' },
  { value: 'INACTIVE', label: 'Inativo' },
] as const;

const USER_PROFILE_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  ...TITULAR_PROFILE_OPTIONS,
] as const;

const USER_SORT_OPTIONS = [
  { value: 'name', label: 'Nome' },
  { value: 'email', label: 'Email' },
  { value: 'cpf', label: 'CPF' },
  { value: 'createdAt', label: 'Data' },
] as const;

const USER_ORDER_OPTIONS = [
  { value: 'asc', label: 'A-Z' },
  { value: 'desc', label: 'Z-A' },
] as const;

export function AdminUsersPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [pendingUsers, setPendingUsers] = useState<UserItem[]>([]);
  const [pendingDrafts, setPendingDrafts] = useState<Record<string, PendingDraft>>({});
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
  const [sigsTarget, setSigsTarget] = useState<'new' | string | null>(null);

  const isAdminMaster = isMaster(user);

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
              email: item.email ?? '',
              cpf: item.cpf ?? '',
              phone: item.phone ?? '',
              profile: userToProfileOption(item),
              contact: item.contact === true,
              accountStatus: item.accountStatus,
              sigsMatricula: item.sigsMatricula ?? '',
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
        (u.email ?? '').toLowerCase().includes(normalized) ||
        (u.cpf ?? '').includes(normalized) ||
        (u.phone ?? '').toLowerCase().includes(normalized);

      const matchesStatus = statusFilter === 'ALL' || u.accountStatus === statusFilter;
      const matchesProfile = profileFilter === 'ALL' || profile === profileFilter;

      return matchesQuery && matchesStatus && matchesProfile;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'name') return compareText(a.name, b.name, sortDir);
      if (sortBy === 'email') return compareText(a.email ?? '', b.email ?? '', sortDir);
      if (sortBy === 'cpf') return compareText(a.cpf ?? '', b.cpf ?? '', sortDir);
      return sortDir === 'asc'
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [draftByUserId, profileFilter, query, sortBy, sortDir, statusFilter, users]);

  const selectedUser = users.find((u) => u.id === selectedUserId) ?? null;
  const filteredTokens = selectedUser
    ? tokens.filter((t) => t.userId === selectedUser.id)
    : [];

  const deviceSearchUsers = useMemo(
    () =>
      users
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
        .map((item) => ({ id: item.id, name: item.name, email: item.email ?? '' })),
    [users],
  );

  function updateDraft(userId: string, patch: Partial<DraftEdit>) {
    setDraftByUserId((prev) => ({
      ...prev,
      [userId]: {
        ...(prev[userId] ?? {
          name: '',
          email: '',
          cpf: '',
          phone: '',
          profile: 'USER_PANIC' as const,
          contact: false,
          accountStatus: 'ACTIVE' as const,
          sigsMatricula: '',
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
      if (!newUser.cep.trim() || !newUser.street.trim() || !newUser.number.trim() || !newUser.city.trim() || !newUser.state.trim()) {
        setError('Endereco completo e obrigatorio no cadastro Web (CEP, logradouro, numero, cidade e UF).');
        return;
      }

      const profilePayload = profileToPayload(newUser.profile);
      await apiClient.request('/users', {
        method: 'POST',
        body: JSON.stringify({
          name: newUser.name,
          email: newUser.email.trim().toLowerCase() || undefined,
          cpf: newUser.cpf.replace(/\D/g, '') || undefined,
          phone: newUser.phone || undefined,
          password: newUser.password,
          role: profilePayload.role,
          service: profilePayload.service,
          contact: contactForRole(profilePayload.role, newUser.contact),
          accountStatus: newUser.accountStatus,
          sigsMatricula: newUser.sigsMatricula || undefined,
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
    const profilePayload = profileToPayload(draft.profile);
    const nextContact = contactForRole(profilePayload.role, draft.contact);
    if (
      item.contact &&
      !nextContact &&
      !confirm(`Retirar o papel de contato de ${item.name}? Os vínculos ativos e convites pendentes em que é contato serão encerrados.`)
    ) {
      return;
    }

    setSaving(item.id);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name,
          email: draft.email.trim() || undefined,
          cpf: draft.cpf.replace(/\D/g, '') || undefined,
          phone: draft.phone || undefined,
          role: profilePayload.role,
          service: profilePayload.service,
          contact: nextContact,
          accountStatus: draft.accountStatus,
          sigsMatricula: draft.sigsMatricula || undefined,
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
      `Senha temporária para ${userEmail} (mínimo 8 caracteres). No próximo login o usuário terá de definir a própria senha.`,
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
      setMessage(`Senha temporária definida para ${userEmail}. A troca será exigida no próximo login.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao redefinir senha');
    } finally {
      setSaving(null);
    }
  }

  async function forcePasswordChange(userId: string, userEmail: string) {
    if (!window.confirm(`Exigir que ${userEmail} troque a senha no próximo acesso?`)) return;
    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${userId}/force-password-change`, { method: 'PATCH' });
      setMessage(`Troca de senha obrigatória marcada para ${userEmail}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao forçar troca de senha');
    } finally {
      setSaving(null);
    }
  }

  async function updatePendingDecision(userId: string, status: 'ACTIVE' | 'REJECTED') {
    const draft = pendingDrafts[userId];
    if (status === 'ACTIVE' && !draft?.profile) {
      setError('Defina o perfil antes de aprovar.');
      return;
    }
    const payload = draft?.profile ? profileToPayload(draft.profile) : null;
    if (status === 'ACTIVE' && payload && serviceRequiresSigs(payload.service) && !draft?.sigsMatricula.trim()) {
      setError('Titular saúde / pânico & saúde exige matrícula SIGS antes de aprovar.');
      return;
    }
    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      const updated = await apiClient.request<{ approvalNotice?: string }>(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          accountStatus: status,
          ...(status === 'ACTIVE' && payload
            ? { role: payload.role, service: payload.service, contact: contactForRole(payload.role, draft?.contact) }
            : {}),
          sigsMatricula: draft?.sigsMatricula || undefined,
        }),
      });
      setMessage(
        status === 'ACTIVE'
          ? updated.approvalNotice ?? 'Usuário aprovado com sucesso.'
          : 'Usuário rejeitado com sucesso.',
      );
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
  const assignableProfiles = useMemo(() => profileOptionsForActor(user), [user]);
  const approvalProfiles = useMemo(() => approvalProfileOptionsForActor(user), [user]);
  const canApprovePending = isStaff(user);

  return (
    <>
      <div className="page-header">
        <h2>Usuários</h2>
      </div>

      <div className="card stack">
        <p className="card-title">Cadastro de novo usuário</p>
        <form className="form crud-form elemento" onSubmit={createUser} data-maint-id="eusua1">
          <span className="maint-tag">eusua1</span>
          <fieldset className="crud-form-section">
            <legend>Dados pessoais</legend>
            <div className="crud-form-grid">
              <label className="crud-field-span-2">
                Nome completo
                <input
                  value={newUser.name}
                  onChange={(e) => setNewUser((s) => ({ ...s, name: e.target.value }))}
                  placeholder="Nome e sobrenome"
                  required
                />
              </label>
              <label className="crud-field-span-2">
                Email
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser((s) => ({ ...s, email: e.target.value }))}
                  placeholder="email@exemplo.com"
                  required
                />
              </label>
              <label>
                CPF
                <input
                  value={newUser.cpf}
                  onChange={(e) => setNewUser((s) => ({ ...s, cpf: e.target.value }))}
                  pattern="\d{11}"
                  maxLength={11}
                  inputMode="numeric"
                  required
                />
              </label>
              <label>
                Telefone
                <input
                  value={newUser.phone}
                  onChange={(e) => setNewUser((s) => ({ ...s, phone: e.target.value }))}
                  placeholder="DDD + número (opcional)"
                />
              </label>
              <label>
                Senha inicial
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser((s) => ({ ...s, password: e.target.value }))}
                  minLength={8}
                  required
                />
              </label>
              <label>
                Perfil
                <select
                  value={newUser.profile}
                  onChange={(e) => setNewUser((s) => ({ ...s, profile: e.target.value as UserProfileOption }))}
                >
                  {assignableProfiles.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      disabled={isStaffProfileOption(opt.value) && !isAdminMaster}
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ContactToggle
                  role={profileToPayload(newUser.profile).role}
                  checked={newUser.contact}
                  onChange={(contact) => setNewUser((s) => ({ ...s, contact }))}
                />
              </label>
              {serviceRequiresSigs(profileToPayload(newUser.profile).service) ? (
                <label>
                  Matrícula SIGS *
                  <span className="row">
                    <input
                      value={newUser.sigsMatricula}
                      onChange={(e) => setNewUser((s) => ({ ...s, sigsMatricula: e.target.value.replace(/\D/g, '') }))}
                      required
                    />
                    <button type="button" className="btn btn-sm" onClick={() => setSigsTarget('new')}>
                      Busca SIGS
                    </button>
                  </span>
                </label>
              ) : null}
              <label>
                Status da conta
                <select
                  value={newUser.accountStatus}
                  onChange={(e) =>
                    setNewUser((s) => ({ ...s, accountStatus: e.target.value as AccountStatus }))
                  }
                >
                  <option value="ACTIVE">Ativa</option>
                  <option value="PENDING">Pendente</option>
                  <option value="REJECTED">Rejeitada</option>
                </select>
              </label>
            </div>
          </fieldset>

          <fieldset className="crud-form-section">
            <legend>Endereço (obrigatório)</legend>
            <div className="crud-form-grid">
              <label className="crud-field-narrow">
                CEP
                <input
                  value={newUser.cep}
                  onChange={(e) => setNewUser((s) => ({ ...s, cep: e.target.value }))}
                  maxLength={8}
                  inputMode="numeric"
                />
              </label>
              <label className="crud-field-span-2">
                Logradouro
                <input
                  value={newUser.street}
                  onChange={(e) => setNewUser((s) => ({ ...s, street: e.target.value }))}
                  placeholder="Rua, avenida, travessa..."
                />
              </label>
              <label className="crud-field-narrow">
                Número
                <input
                  value={newUser.number}
                  onChange={(e) => setNewUser((s) => ({ ...s, number: e.target.value }))}
                />
              </label>
              <label className="crud-field-span-2">
                Complemento
                <textarea
                  rows={2}
                  value={newUser.complement}
                  onChange={(e) => setNewUser((s) => ({ ...s, complement: e.target.value }))}
                  placeholder="Apartamento, bloco, referência..."
                />
              </label>
              <label>
                Bairro
                <input
                  value={newUser.neighborhood}
                  onChange={(e) => setNewUser((s) => ({ ...s, neighborhood: e.target.value }))}
                />
              </label>
              <label>
                Cidade
                <input
                  value={newUser.city}
                  onChange={(e) => setNewUser((s) => ({ ...s, city: e.target.value }))}
                />
              </label>
              <label className="crud-field-narrow">
                Estado (UF)
                <input
                  value={newUser.state}
                  onChange={(e) => setNewUser((s) => ({ ...s, state: e.target.value.toUpperCase() }))}
                  maxLength={2}
                />
              </label>
            </div>
          </fieldset>

          <div className="row end">
            <button className="btn btn-primary" disabled={saving === 'create-user'} type="submit">
              {saving === 'create-user' ? 'Salvando...' : 'Criar usuário'}
            </button>
          </div>
        </form>
      </div>

      <div className="card stack mt-16 elemento" data-maint-id="qpend2">
        <span className="maint-tag">qpend2</span>
        <div className="toolbar wrap">
          <p className="card-title">Usuários pendentes de aprovação (submenu Cadastro)</p>
          <span className="muted small">Pendentes atuais: {pendingUsers.length}</span>
        </div>

        <p className="muted small">O perfil é obrigatório e limitado à atribuição do operador logado.</p>

        <CrudTableWrap>
          <table className="crud-table-readonly">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Perfil</th>
                <th>SIGS</th>
                <th>Origem</th>
                <th>Criado em</th>
                <th className="acoes-col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted">Nenhum usuário pendente no momento.</td>
                </tr>
              )}
              {pendingUsers.map((item) => {
                const requested = userToProfileOption(item);
                const draft: PendingDraft = pendingDrafts[item.id] ?? {
                  profile: isStaffProfileOption(requested) ? '' : requested,
                  contact: item.contact === true,
                  sigsMatricula: item.sigsMatricula ?? '',
                };
                const needsSigs = draft.profile
                  ? serviceRequiresSigs(profileToPayload(draft.profile).service)
                  : false;
                return (
                <tr key={`pending-${item.id}`}>
                  <td className="cell-name"><strong>{item.name}</strong></td>
                  <td className="muted">{item.email}</td>
                  <td className="muted">{item.phone || '—'}</td>
                  <td>
                    <select
                      value={draft.profile}
                      disabled={!canApprovePending}
                      onChange={(e) =>
                        setPendingDrafts((prev) => ({
                          ...prev,
                          [item.id]: { ...draft, profile: e.target.value as UserProfileOption | '' },
                        }))
                      }
                    >
                      <option value="">Selecione o perfil</option>
                      {approvalProfiles.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {draft.profile ? (
                      <ContactToggle
                        role={profileToPayload(draft.profile).role}
                        checked={draft.contact}
                        disabled={!canApprovePending}
                        onChange={(contact) =>
                          setPendingDrafts((prev) => ({ ...prev, [item.id]: { ...draft, contact } }))
                        }
                      />
                    ) : null}
                  </td>
                  <td>
                    {needsSigs ? (
                      <span className="row">
                        <input
                          value={draft.sigsMatricula}
                          placeholder="Matrícula"
                          onChange={(e) =>
                            setPendingDrafts((prev) => ({
                              ...prev,
                              [item.id]: { ...draft, sigsMatricula: e.target.value.replace(/\D/g, '') },
                            }))
                          }
                        />
                        <button type="button" className="btn btn-sm" onClick={() => setSigsTarget(item.id)}>
                          Busca SIGS
                        </button>
                      </span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="muted">{item.registrationSource ?? '-'}</td>
                  <td className="muted">{new Date(item.createdAt).toLocaleDateString('pt-BR')}</td>
                  <td className="acoes-col">
                    <div className="row">
                      <button
                        className="btn btn-sm btn-success"
                        disabled={!canApprovePending || !draft.profile || saving === item.id}
                        type="button"
                        onClick={() => void updatePendingDecision(item.id, 'ACTIVE')}
                      >
                        Aprovar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        disabled={!canApprovePending || saving === item.id}
                        type="button"
                        onClick={() => void updatePendingDecision(item.id, 'REJECTED')}
                      >
                        Rejeitar
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </CrudTableWrap>
      </div>

      <div className="card stack mt-16 elemento" data-maint-id="qgera1">
        <span className="maint-tag">qgera1</span>
        <p className="card-title">Gerenciar usuários</p>

        <CrudFilterBox
          footer={<span className="muted small">Total filtrado: {filteredUsers.length}</span>}
        >
          <CrudFilterField label="Buscar" className="crud-filter-field-grow">
            <input
              placeholder="Nome, email, CPF ou telefone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </CrudFilterField>
          <CrudFilterField label="Status">
            <FitWidthSelect
              optionLabels={USER_STATUS_OPTIONS.map((option) => option.label)}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as UserStatusFilter)}
            >
              {USER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FitWidthSelect>
          </CrudFilterField>
          <CrudFilterField label="Perfil">
            <FitWidthSelect
              optionLabels={USER_PROFILE_OPTIONS.map((option) => option.label)}
              value={profileFilter}
              onChange={(e) => setProfileFilter(e.target.value as UserProfileFilter)}
            >
              {USER_PROFILE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FitWidthSelect>
          </CrudFilterField>
          <CrudFilterField label="Ordenar por">
            <FitWidthSelect
              optionLabels={USER_SORT_OPTIONS.map((option) => option.label)}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as UserSortBy)}
            >
              {USER_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FitWidthSelect>
          </CrudFilterField>
          <CrudFilterField label="Ordem">
            <FitWidthSelect
              optionLabels={USER_ORDER_OPTIONS.map((option) => option.label)}
              value={sortDir}
              onChange={(e) => setSortDir(e.target.value as SortDir)}
            >
              {USER_ORDER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FitWidthSelect>
          </CrudFilterField>
        </CrudFilterBox>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-ok">{message}</div>}
        {loading && <p className="loading-text">Carregando dados...</p>}

        {!loading && (
          <CrudTableWrap>
            <table className="crud-table-editable">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th title="No banco: role + service + contact (ver scripts/postgresql/user_perfil_view.sql)">
                    Perfil
                  </th>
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
                      <td className="cell-name">
                        <input
                          value={draft?.name ?? item.name}
                          onChange={(e) => updateDraft(item.id, { name: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-email">
                        <input
                          type="email"
                          value={draft?.email ?? item.email ?? ''}
                          onChange={(e) => updateDraft(item.id, { email: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-cpf">
                        <input
                          value={draft?.cpf ?? item.cpf ?? ''}
                          onChange={(e) => updateDraft(item.id, { cpf: e.target.value })}
                          maxLength={11}
                          inputMode="numeric"
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-phone">
                        <input
                          value={draft?.phone ?? item.phone ?? ''}
                          onChange={(e) => updateDraft(item.id, { phone: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-profile">
                        <select
                          value={selectedProfile}
                          onChange={(e) => updateDraft(item.id, { profile: e.target.value as UserProfileOption })}
                          disabled={disabled}
                        >
                          {assignableProfiles.map((opt) => (
                            <option
                              key={opt.value}
                              value={opt.value}
                              disabled={isStaffProfileOption(opt.value) && !isAdminMaster}
                            >
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ContactToggle
                          role={profileToPayload(selectedProfile).role}
                          checked={draft?.contact ?? item.contact === true}
                          disabled={disabled}
                          onChange={(contact) => updateDraft(item.id, { contact })}
                        />
                        {serviceRequiresSigs(profileToPayload(selectedProfile).service) ? (
                          <span className="row" style={{ marginTop: 6 }}>
                            <input
                              value={draft?.sigsMatricula ?? item.sigsMatricula ?? ''}
                              onChange={(e) => updateDraft(item.id, { sigsMatricula: e.target.value.replace(/\D/g, '') })}
                              placeholder="Matrícula SIGS"
                              disabled={disabled}
                            />
                            <button type="button" className="btn btn-sm" disabled={disabled} onClick={() => setSigsTarget(item.id)}>
                              Busca SIGS
                            </button>
                          </span>
                        ) : null}
                        {isTitular(item) &&
                        hasHealth(item) &&
                        (item.caregiverLinkCount ?? 0) === 0 ? (
                          <span className="badge badge-pending" style={{ marginTop: 6, display: 'inline-block' }}>
                            Sem cuidador
                          </span>
                        ) : null}
                      </td>
                      <td className="cell-status">
                        <select
                          value={draft?.accountStatus ?? item.accountStatus}
                          onChange={(e) => updateDraft(item.id, { accountStatus: e.target.value as AccountStatus })}
                          disabled={disabled}
                        >
                          <option value="ACTIVE">Ativa</option>
                          <option value="PENDING">Pendente</option>
                          <option value="REJECTED">Rejeitada</option>
                          <option value="INACTIVE">Inativa</option>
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
                              onClick={() => void resetUserPassword(item.id, item.email ?? item.name)}
                            >
                              Redefinir senha
                            </button>
                          )}
                          <button
                            className="btn btn-sm"
                            disabled={disabled}
                            type="button"
                            onClick={() => void forcePasswordChange(item.id, item.email ?? item.name)}
                          >
                            Forçar troca de senha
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
          </CrudTableWrap>
        )}

        <p className="muted small">
          Seu ramo atual: <strong>{currentBranch ?? 'N/D'}</strong>.
        </p>
      </div>

      <div className="card stack mt-16">
        <p className="card-title">Dispositivos vinculados por usuário</p>
        <label>
          Usuário
          <UserSearchField
            users={deviceSearchUsers}
            selectedUserId={selectedUserId}
            onSelect={setSelectedUserId}
            placeholder="Digite nome ou email do usuário..."
            hint="Enter ou Tab confirma a seleção e exibe os dispositivos vinculados."
          />
        </label>

        {!selectedUser && (
          <p className="muted">Busque e confirme um usuário para visualizar os dispositivos vinculados.</p>
        )}

        {selectedUser && (
          <>
            <p className="muted small">
              Exibindo dispositivos vinculados ao usuário selecionado: <strong>{selectedUser.name}</strong>
            </p>
            <CrudTableWrap>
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
                      <td className="mono crud-token-cell">{t.token}</td>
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
            </CrudTableWrap>
          </>
        )}
      </div>
      <SigsPatientSearchModal
        open={sigsTarget != null}
        onClose={() => setSigsTarget(null)}
        initialQuery={
          sigsTarget === 'new'
            ? newUser.name
            : users.find((u) => u.id === sigsTarget)?.name
              ?? pendingUsers.find((u) => u.id === sigsTarget)?.name
              ?? ''
        }
        onSelect={(patient) => {
          if (sigsTarget === 'new') {
            setNewUser((s) => ({ ...s, sigsMatricula: patient.matricula }));
          } else if (sigsTarget && pendingUsers.some((u) => u.id === sigsTarget)) {
            setPendingDrafts((prev) => ({
              ...prev,
              [sigsTarget]: {
                profile: prev[sigsTarget]?.profile ?? '',
                contact: prev[sigsTarget]?.contact ?? false,
                sigsMatricula: patient.matricula,
              },
            }));
          } else if (sigsTarget) {
            updateDraft(sigsTarget, { sigsMatricula: patient.matricula });
          }
        }}
      />
    </>
  );
}