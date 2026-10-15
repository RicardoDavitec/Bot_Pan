import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canManageAdmins, getAdminBranch, getUserFunctionLabel } from '../../admin/permissions';
import { CrudFilterBox, CrudFilterField, FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { selectWidthStyle } from '../../lib/select-fit-width';
import type { AccountStatus } from '../../auth/types';
import { isMaster, isOperador, isStaff, type UserRole, type UserService } from '../../lib/profile';

function isActive(u: { accountStatus: AccountStatus }): boolean {
  return u.accountStatus !== 'INACTIVE';
}

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  service?: UserService | null;
  accountStatus: AccountStatus;
  createdAt: string;
};

type FunctionFilter = 'ALL' | 'PANIC' | 'HEALTH';
type ProfileFilter = 'ALL' | 'OPERADOR' | 'ADMIN_MASTER';
type BranchFilter = 'ALL' | 'MASTER' | 'PANIC' | 'HEALTH';
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

type AdminAction =
  | 'MAKE_MASTER'
  | 'REMOVE_MASTER'
  | 'BRANCH_PANIC'
  | 'BRANCH_HEALTH'
  | 'DEACTIVATE'
  | 'ACTIVATE';

const FUNCTION_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PANIC', label: 'Pânico' },
  { value: 'HEALTH', label: 'Saúde' },
] as const;

const PROFILE_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'OPERADOR', label: 'Operador' },
  { value: 'ADMIN_MASTER', label: 'ADMIN_MASTER' },
] as const;

const BRANCH_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'MASTER', label: 'MASTER' },
  { value: 'PANIC', label: 'PÂNICO' },
  { value: 'HEALTH', label: 'SAÚDE' },
] as const;

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ACTIVE', label: 'Ativo' },
  { value: 'INACTIVE', label: 'Inativo' },
] as const;

function getAdminActions(admin: UserItem, canEdit: boolean): { value: AdminAction; label: string }[] {
  if (!canEdit) return [];

  const actions: { value: AdminAction; label: string }[] = [];

  if (!isMaster(admin)) {
    actions.push({ value: 'MAKE_MASTER', label: 'Tornar MASTER' });
  }

  if (isMaster(admin)) {
    actions.push({ value: 'REMOVE_MASTER', label: 'Remover MASTER' });
  }

  if (isOperador(admin)) {
    actions.push({ value: 'BRANCH_PANIC', label: 'Ramo Pânico' });
    actions.push({ value: 'BRANCH_HEALTH', label: 'Ramo Saúde' });
  }

  actions.push({
    value: isActive(admin) ? 'DEACTIVATE' : 'ACTIVATE',
    label: isActive(admin) ? 'Desativar' : 'Ativar',
  });

  return actions;
}

export function AdminAccessPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [functionFilter, setFunctionFilter] = useState<FunctionFilter>('ALL');
  const [profileFilter, setProfileFilter] = useState<ProfileFilter>('ALL');
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [actionResetKey, setActionResetKey] = useState(0);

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
    () => users.filter((item) => isStaff(item)),
    [users],
  );

  const filteredAdmins = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return admins.filter((admin) => {
      const branch = getAdminBranch(admin);
      const fn = getUserFunctionLabel(admin);

      const matchesQuery =
        !normalized ||
        admin.name.toLowerCase().includes(normalized) ||
        (admin.email ?? '').toLowerCase().includes(normalized);

      const matchesFunction =
        functionFilter === 'ALL' ||
        (functionFilter === 'PANIC' && fn === 'PANIC') ||
        (functionFilter === 'HEALTH' && fn === 'HEALTH');

      const matchesProfile =
        profileFilter === 'ALL' ||
        (profileFilter === 'OPERADOR' && isOperador(admin)) ||
        (profileFilter === 'ADMIN_MASTER' && isMaster(admin));

      const matchesBranch =
        branchFilter === 'ALL' ||
        (branchFilter === 'MASTER' && branch === 'MASTER') ||
        (branchFilter === 'PANIC' && branch === 'PANIC') ||
        (branchFilter === 'HEALTH' && branch === 'HEALTH');

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && isActive(admin)) ||
        (statusFilter === 'INACTIVE' && !isActive(admin));

      const createdAt = new Date(admin.createdAt);
      const matchesFrom = !createdFrom || createdAt >= new Date(`${createdFrom}T00:00:00`);
      const matchesTo = !createdTo || createdAt <= new Date(`${createdTo}T23:59:59.999`);

      return (
        matchesQuery &&
        matchesFunction &&
        matchesProfile &&
        matchesBranch &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [admins, branchFilter, createdFrom, createdTo, functionFilter, profileFilter, query, statusFilter]);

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
      setActionResetKey((key) => key + 1);
    }
  }

  async function executeAdminAction(admin: UserItem, action: AdminAction) {
    if (!canEditAdmins) return;

    switch (action) {
      case 'MAKE_MASTER':
        if (!confirm(`Tornar ${admin.name} ADMIN_MASTER?`)) return;
        await patchAdmin(admin.id, { role: 'ADMIN_MASTER', service: null });
        return;
      case 'REMOVE_MASTER':
        if (!confirm(`Remover perfil MASTER de ${admin.name}?`)) return;
        await patchAdmin(admin.id, { role: 'OPERADOR', service: 'PANIC' });
        return;
      case 'BRANCH_PANIC':
        await patchAdmin(admin.id, { service: 'PANIC' });
        return;
      case 'BRANCH_HEALTH':
        await patchAdmin(admin.id, { service: 'HEALTH' });
        return;
      case 'DEACTIVATE':
        if (!confirm(`Desativar ${admin.name}?`)) return;
        await patchAdmin(admin.id, { accountStatus: 'INACTIVE' });
        return;
      case 'ACTIVATE':
        await patchAdmin(admin.id, { accountStatus: 'ACTIVE' });
        return;
      default:
        return;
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
        <div className="card stack">
          <CrudFilterBox footer={<span className="muted small">Total filtrado: {filteredAdmins.length}</span>}>
            <CrudFilterField label="Buscar" className="crud-filter-field-grow">
              <input
                placeholder="Nome ou email"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </CrudFilterField>
            <CrudFilterField label="Função">
              <FitWidthSelect
                optionLabels={FUNCTION_OPTIONS.map((option) => option.label)}
                value={functionFilter}
                onChange={(event) => setFunctionFilter(event.target.value as FunctionFilter)}
              >
                {FUNCTION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FitWidthSelect>
            </CrudFilterField>
            <CrudFilterField label="Perfil">
              <FitWidthSelect
                optionLabels={PROFILE_OPTIONS.map((option) => option.label)}
                value={profileFilter}
                onChange={(event) => setProfileFilter(event.target.value as ProfileFilter)}
              >
                {PROFILE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FitWidthSelect>
            </CrudFilterField>
            <CrudFilterField label="Ramo">
              <FitWidthSelect
                optionLabels={BRANCH_OPTIONS.map((option) => option.label)}
                value={branchFilter}
                onChange={(event) => setBranchFilter(event.target.value as BranchFilter)}
              >
                {BRANCH_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FitWidthSelect>
            </CrudFilterField>
            <CrudFilterField label="Status">
              <FitWidthSelect
                optionLabels={STATUS_OPTIONS.map((option) => option.label)}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FitWidthSelect>
            </CrudFilterField>
            <CrudFilterField label="Criado de">
              <input type="date" value={createdFrom} onChange={(event) => setCreatedFrom(event.target.value)} />
            </CrudFilterField>
            <CrudFilterField label="Criado até">
              <input type="date" value={createdTo} onChange={(event) => setCreatedTo(event.target.value)} />
            </CrudFilterField>
          </CrudFilterBox>

          <CrudTableWrap>
            <table className="crud-access-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Perfil</th>
                  <th>Ramo</th>
                  <th>Status</th>
                  <th>Criado em</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.length === 0 && (
                  <tr>
                    <td colSpan={7} className="muted">
                      Nenhum administrador encontrado para os filtros aplicados.
                    </td>
                  </tr>
                )}
                {filteredAdmins.map((admin) => {
                  const branch = getAdminBranch(admin);
                  const disabled = !canEditAdmins || processing === admin.id;
                  const actions = getAdminActions(admin, canEditAdmins);
                  const actionLabels = actions.map((action) => action.label);

                  return (
                    <tr key={admin.id}>
                      <td className="cell-name">
                        <strong>{admin.name}</strong>
                      </td>
                      <td className="muted">{admin.email}</td>
                      <td>
                        <span className={`badge ${isMaster(admin) ? 'badge-admin' : 'badge-active'}`}>
                          {admin.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${branch === 'HEALTH' ? 'badge-pending' : 'badge-active'}`}>
                          {branch ?? 'N/D'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${isActive(admin) ? 'badge-active' : 'badge-rejected'}`}>
                          {isActive(admin) ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="muted">{new Date(admin.createdAt).toLocaleDateString('pt-BR')}</td>
                      <td className="acoes-col">
                        {actions.length === 0 ? (
                          <span className="muted small">Somente leitura</span>
                        ) : (
                          <select
                            key={`${admin.id}-${actionResetKey}`}
                            className="crud-action-select"
                            defaultValue=""
                            disabled={disabled}
                            style={selectWidthStyle([...actionLabels, 'Selecionar ação...'])}
                            onChange={(event) => {
                              const action = event.target.value as AdminAction;
                              if (!action) return;
                              void executeAdminAction(admin, action);
                            }}
                          >
                            <option value="">Selecionar ação...</option>
                            {actions.map((action) => (
                              <option key={action.value} value={action.value}>
                                {action.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CrudTableWrap>
        </div>
      )}
    </>
  );
}
