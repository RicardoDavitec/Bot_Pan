import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { AjudaIcone } from '../../components/ajuda-icone';
import {
  CaregiverHealthUsersField,
  healthUsersToIds,
  type CaregiverHealthUserSummary,
} from '../../components/admin/caregiver-health-users-field';
import {
  CompositeFilterFields,
  EMPTY_COMPOSITE_FILTER,
  matchesCompositeFilter,
  type CompositeFilterValues,
} from '../../components/admin/composite-filter-fields';
import { CrudFilterBox, CrudFilterField, FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import type { UserSearchOption } from '../../components/admin/user-search-field';
import {
  CAREGIVER_WEEK_DAYS,
  CAREGIVER_WORK_PERIODS,
  createDefaultScheduleRows,
  formatScheduleDayRange,
  formatSchedulePeriodTags,
  formatSchedulePreviewLines,
  rowsToSchedulePayload,
  rowsToSchedulePayloadSafe,
  setScheduleDayEnabled,
  slotsToScheduleRows,
  updateScheduleRowPeriod,
  type CaregiverScheduleRow,
  type CaregiverScheduleSlot,
} from '../../lib/caregiver-schedule';

function normalizeCaregiverPhoneDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10 && digits.length !== 11) {
    return null;
  }
  return digits;
}
import { selectWidthStyle } from '../../lib/select-fit-width';

type CaregiverItem = {
  id: string;
  userId: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  active: boolean;
  userActive: boolean;
  accountStatus: string;
  notes?: string | null;
  healthUsers: CaregiverHealthUserSummary[];
  schedules: CaregiverScheduleSlot[];
  createdAt: string;
};

type HealthUserListItem = {
  id: string;
  name: string;
  email: string;
  role: string;
  service?: string;
};

type NewCaregiverForm = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  password: string;
  notes: string;
};

type CaregiverDraft = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  notes: string;
  active: boolean;
  healthUserIds: string[];
  schedules: CaregiverScheduleRow[];
};

type CaregiverAction = 'SAVE' | 'TOGGLE_ACTIVE' | 'DELETE';
type SortDir = 'asc' | 'desc';
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const INITIAL_FORM: NewCaregiverForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  password: '',
  notes: '',
};

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'INACTIVE', label: 'Inativos' },
] as const;

const SORT_OPTIONS = [
  { value: 'asc', label: 'A-Z' },
  { value: 'desc', label: 'Z-A' },
] as const;

function CaregiverScheduleEditor({
  rows,
  onChange,
  disabled,
}: {
  rows: CaregiverScheduleRow[];
  onChange: (rows: CaregiverScheduleRow[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="caregiver-schedule-scroll">
      <p className="muted small caregiver-schedule-help">
        Marque o dia e informe horários reais. Período ausente = 00:00–00:00. Dia marcado exige ao menos um período
        preenchido ao salvar.
      </p>
      <div className="caregiver-schedule-head" aria-hidden="true">
        <span className="caregiver-schedule-head-day" />
        {CAREGIVER_WORK_PERIODS.map((period) => (
          <span key={period.key} className="caregiver-schedule-head-period">
            {period.label}
          </span>
        ))}
      </div>
      <div className="caregiver-schedule-grid">
        {rows.map((row) => {
          const dayLabel = CAREGIVER_WEEK_DAYS.find((day) => day.value === row.dayOfWeek)?.label ?? '';

          return (
            <div key={row.dayOfWeek} className="caregiver-schedule-row">
              <label className="caregiver-schedule-day">
                <input
                  type="checkbox"
                  className="caregiver-schedule-day-check"
                  checked={row.enabled}
                  disabled={disabled}
                  onChange={(event) =>
                    onChange(setScheduleDayEnabled(rows, row.dayOfWeek, event.target.checked))
                  }
                />
                <span>{dayLabel}</span>
              </label>

              {CAREGIVER_WORK_PERIODS.map((periodDef) => {
                const period = row[periodDef.key];
                const periodDisabled = disabled || !row.enabled;

                return (
                  <div key={periodDef.key} className="caregiver-period-group" title={periodDef.label}>
                    <input
                      type="time"
                      className="caregiver-time-input"
                      aria-label={`${dayLabel} ${periodDef.label} início`}
                      value={period.startTime}
                      disabled={periodDisabled}
                      onChange={(event) =>
                        onChange(
                          updateScheduleRowPeriod(rows, row.dayOfWeek, periodDef.key, {
                            startTime: event.target.value,
                          }),
                        )
                      }
                    />
                    <span className="caregiver-period-sep" aria-hidden="true">
                      –
                    </span>
                    <input
                      type="time"
                      className="caregiver-time-input"
                      aria-label={`${dayLabel} ${periodDef.label} fim`}
                      value={period.endTime}
                      disabled={periodDisabled}
                      onChange={(event) =>
                        onChange(
                          updateScheduleRowPeriod(rows, row.dayOfWeek, periodDef.key, {
                            endTime: event.target.value,
                          }),
                        )
                      }
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CaregiverScheduleModal({
  open,
  caregiverName,
  rows,
  onChange,
  onClose,
  disabled,
}: {
  open: boolean;
  caregiverName: string;
  rows: CaregiverScheduleRow[];
  onChange: (rows: CaregiverScheduleRow[]) => void;
  onClose: () => void;
  disabled?: boolean;
}) {
  useEffect(() => {
    if (!open) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const previewLines = formatSchedulePreviewLines(rowsToSchedulePayloadSafe(rows));

  return (
    <div className="caregiver-schedule-overlay elemento" onClick={onClose} role="presentation" data-maint-id="magd1">
      <span className="maint-tag">magd1</span>
      <div
        className="caregiver-schedule-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="caregiver-schedule-modal-title"
      >
        <div className="caregiver-schedule-modal-header">
          <h3 id="caregiver-schedule-modal-title">Horários — {caregiverName}</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Fechar
          </button>
        </div>

        <div className="caregiver-schedule-modal-preview">
          {previewLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <CaregiverScheduleEditor rows={rows} onChange={onChange} disabled={disabled} />
      </div>
    </div>
  );
}

function CaregiverScheduleCell({
  caregiverName,
  rows,
  onChange,
  disabled,
}: {
  caregiverName: string;
  rows: CaregiverScheduleRow[];
  onChange: (rows: CaregiverScheduleRow[]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const slots = rowsToSchedulePayloadSafe(rows);
  const dayCount = new Set(slots.map((slot) => slot.dayOfWeek)).size;
  const dayRange = formatScheduleDayRange(slots);
  const periodTags = formatSchedulePeriodTags(slots);

  return (
    <>
      <div className="caregiver-schedule-cell-compact">
        {dayCount === 0 ? (
          <span className="muted caregiver-schedule-cell-empty">Sem horários</span>
        ) : (
          <>
            <span className="caregiver-schedule-cell-badge">{dayCount} dia{dayCount !== 1 ? 's' : ''}</span>
            <span className="caregiver-schedule-cell-range">{dayRange}</span>
            {periodTags.length > 0 && (
              <span className="caregiver-schedule-cell-tags">{periodTags.join(' · ')}</span>
            )}
          </>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm caregiver-schedule-cell-btn"
          disabled={disabled}
          onClick={() => setOpen(true)}
        >
          Horários
        </button>
      </div>

      <CaregiverScheduleModal
        open={open}
        caregiverName={caregiverName}
        rows={rows}
        onChange={onChange}
        onClose={() => setOpen(false)}
        disabled={disabled}
      />
    </>
  );
}

export function AdminCaregiversPage() {
  const { apiClient } = useAuth();
  const [caregivers, setCaregivers] = useState<CaregiverItem[]>([]);
  const [healthUserOptions, setHealthUserOptions] = useState<UserSearchOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newCaregiver, setNewCaregiver] = useState<NewCaregiverForm>(INITIAL_FORM);
  const [newHealthUserIds, setNewHealthUserIds] = useState<string[]>([]);
  const [newSchedules, setNewSchedules] = useState<CaregiverScheduleRow[]>(createDefaultScheduleRows);
  const [draftById, setDraftById] = useState<Record<string, CaregiverDraft>>({});
  const [filterDraft, setFilterDraft] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [filterApplied, setFilterApplied] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [actionResetKey, setActionResetKey] = useState(0);

  async function loadHealthUserOptions() {
    try {
      const users = await apiClient.request<HealthUserListItem[]>(
        '/users/search?role=TITULAR&eligibleHealthTitular=true&limit=50',
      );
      setHealthUserOptions(users.map((user) => ({ id: user.id, name: user.name, email: user.email })));
    } catch {
      setHealthUserOptions([]);
    }
  }

  async function searchHealthUsers(query: string): Promise<UserSearchOption[]> {
    const params = new URLSearchParams({
      q: query,
      role: 'TITULAR',
      service: 'HEALTH',
      limit: '20',
    });
    const users = await apiClient.request<HealthUserListItem[]>(`/users/search?${params.toString()}`);
    return users.map((user) => ({ id: user.id, name: user.name, email: user.email }));
  }

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.request<CaregiverItem[]>('/caregivers');
      setCaregivers(data);
      setDraftById(
        Object.fromEntries(
          data.map((item) => [
            item.id,
            {
              name: item.name,
              email: item.email,
              cpf: item.cpf,
              phone: item.phone ?? '',
              notes: item.notes ?? '',
              active: item.active,
              healthUserIds: healthUsersToIds(item.healthUsers ?? []),
              schedules: slotsToScheduleRows(item.schedules),
            },
          ]),
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar cuidadores');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadHealthUserOptions();
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredCaregivers = useMemo(() => {
    const filtered = caregivers.filter((item) => {
      if (statusFilter === 'ACTIVE' && !item.active) return false;
      if (statusFilter === 'INACTIVE' && item.active) return false;
      return matchesCompositeFilter(filterApplied, {
        name: item.name,
        email: item.email,
        cpf: item.cpf,
        phone: item.phone ?? '',
      });
    });

    return filtered.sort((a, b) =>
      sortDir === 'asc' ? a.name.localeCompare(b.name, 'pt-BR') : b.name.localeCompare(a.name, 'pt-BR'),
    );
  }, [caregivers, filterApplied, sortDir, statusFilter]);

  function applyCaregiverFilters() {
    setFilterApplied({ ...filterDraft });
  }

  function clearCaregiverFilters() {
    setFilterDraft(EMPTY_COMPOSITE_FILTER);
    setFilterApplied(EMPTY_COMPOSITE_FILTER);
  }

  function updateDraft(id: string, patch: Partial<CaregiverDraft>) {
    setDraftById((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  async function createCaregiver(event: FormEvent) {
    event.preventDefault();
    setSaving('create');
    setError(null);
    setMessage(null);

    try {
      const phoneDigits = normalizeCaregiverPhoneDigits(newCaregiver.phone);
      if (!phoneDigits) {
        setError('Telefone do cuidador é obrigatório (10 ou 11 dígitos com DDD).');
        return;
      }

      const schedules = rowsToSchedulePayload(newSchedules);

      await apiClient.request('/caregivers', {
        method: 'POST',
        body: JSON.stringify({
          ...newCaregiver,
          phone: phoneDigits,
          notes: newCaregiver.notes || undefined,
          healthUserIds: newHealthUserIds,
          schedules,
        }),
      });

      setNewCaregiver(INITIAL_FORM);
      setNewHealthUserIds([]);
      setNewSchedules(createDefaultScheduleRows());
      setMessage('Cuidador cadastrado com sucesso.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao cadastrar cuidador');
    } finally {
      setSaving(null);
    }
  }

  async function saveCaregiver(item: CaregiverItem) {
    const draft = draftById[item.id];
    if (!draft) return;

    setSaving(item.id);
    setError(null);
    setMessage(null);

    try {
      const phoneDigits = normalizeCaregiverPhoneDigits(draft.phone);
      if (!phoneDigits) {
        setError('Telefone do cuidador é obrigatório (10 ou 11 dígitos com DDD).');
        return;
      }

      const schedules = rowsToSchedulePayload(draft.schedules);

      await apiClient.request(`/caregivers/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name,
          email: draft.email,
          cpf: draft.cpf,
          phone: phoneDigits,
          notes: draft.notes || undefined,
          active: draft.active,
          healthUserIds: draft.healthUserIds,
          schedules,
        }),
      });

      setMessage('Cuidador atualizado com sucesso.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao salvar cuidador');
    } finally {
      setSaving(null);
    }
  }

  async function toggleCaregiverActive(item: CaregiverItem) {
    setSaving(item.id);
    setError(null);

    try {
      await apiClient.request(`/caregivers/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !item.active }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao alterar status');
    } finally {
      setSaving(null);
      setActionResetKey((key) => key + 1);
    }
  }

  async function deleteCaregiver(id: string) {
    if (!window.confirm('Excluir este cuidador permanentemente?')) return;

    setSaving(id);
    setError(null);

    try {
      await apiClient.request(`/caregivers/${id}`, { method: 'DELETE' });
      setMessage('Cuidador removido com sucesso.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao excluir cuidador');
    } finally {
      setSaving(null);
      setActionResetKey((key) => key + 1);
    }
  }

  async function executeAction(item: CaregiverItem, action: CaregiverAction) {
    if (action === 'SAVE') {
      await saveCaregiver(item);
    } else if (action === 'TOGGLE_ACTIVE') {
      await toggleCaregiverActive(item);
    } else if (action === 'DELETE') {
      await deleteCaregiver(item.id);
    }
    setActionResetKey((key) => key + 1);
  }

  return (
    <section className="stack admin-caregivers-page">
      <header className="page-header">
        <h2>Cuidadores <AjudaIcone id="cuidador-em-nome" capability="health" /></h2>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-ok">{message}</div>}

      <div className="card stack caregiver-form-card elemento" data-maint-id="qnovc1">
        <span className="maint-tag">qnovc1</span>
        <p className="card-title">Novo cuidador</p>
        <form className="form crud-form elemento" onSubmit={(e) => void createCaregiver(e)} data-maint-id="ecuid1">
          <span className="maint-tag">ecuid1</span>
          <fieldset className="crud-form-section elemento" data-maint-id="qdado1">
            <legend>Dados cadastrais</legend>
            <span className="maint-tag">qdado1</span>
            <div className="crud-form-grid caregiver-form-grid">
              <label className="crud-field-span-2">
                Nome
                <input
                  value={newCaregiver.name}
                  onChange={(e) => setNewCaregiver((state) => ({ ...state, name: e.target.value }))}
                  required
                />
              </label>
              <label className="crud-field-span-2">
                E-mail
                <input
                  type="email"
                  value={newCaregiver.email}
                  onChange={(e) => setNewCaregiver((state) => ({ ...state, email: e.target.value }))}
                  required
                />
              </label>
              <div className="caregiver-fields-compact crud-field-span-2">
                <label>
                  Telefone
                  <input
                    value={newCaregiver.phone}
                    onChange={(e) => setNewCaregiver((state) => ({ ...state, phone: e.target.value }))}
                    required
                    placeholder="(00) 00000-0000"
                  />
                </label>
                <label>
                  CPF
                  <input
                    value={newCaregiver.cpf}
                    onChange={(e) => setNewCaregiver((state) => ({ ...state, cpf: e.target.value }))}
                    maxLength={11}
                    inputMode="numeric"
                    required
                  />
                </label>
                <label>
                  Senha inicial
                  <input
                    type="password"
                    value={newCaregiver.password}
                    onChange={(e) => setNewCaregiver((state) => ({ ...state, password: e.target.value }))}
                    minLength={8}
                    required
                  />
                </label>
              </div>
              <label className="crud-field-span-2">
                Observações
                <textarea
                  rows={2}
                  value={newCaregiver.notes}
                  onChange={(e) => setNewCaregiver((state) => ({ ...state, notes: e.target.value }))}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="crud-form-section">
            <legend>Titulares HEALTH</legend>
            <CaregiverHealthUsersField
              users={healthUserOptions}
              linkedUsers={[]}
              selectedIds={newHealthUserIds}
              onChange={setNewHealthUserIds}
              onSearchUsers={searchHealthUsers}
              disabled={saving === 'create'}
            />
          </fieldset>

          <fieldset className="crud-form-section elemento" data-maint-id="qhora1">
            <legend>Horários semanais</legend>
            <span className="maint-tag">qhora1</span>
            <CaregiverScheduleEditor rows={newSchedules} onChange={setNewSchedules} disabled={saving === 'create'} />
          </fieldset>

          <div className="row caregiver-form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving === 'create'}>
              {saving === 'create' ? 'Salvando...' : 'Cadastrar cuidador'}
            </button>
          </div>
        </form>
      </div>

      <div className="card stack caregiver-manage-card elemento" data-maint-id="qgerc1">
        <span className="maint-tag">qgerc1</span>
        <p className="card-title">Gerenciar cuidadores</p>

        <CrudFilterBox title="Filtros">
          <div className="crud-filter-field-full">
            <CompositeFilterFields
              className="caregiver-composite-filter"
              twoRowLayout
              draft={filterDraft}
              onDraftChange={(patch) => setFilterDraft((prev) => ({ ...prev, ...patch }))}
              onApply={applyCaregiverFilters}
              onClear={clearCaregiverFilters}
            />
          </div>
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
          <CrudFilterField label="Ordem" className="crud-filter-field-ordem">
            <FitWidthSelect
              optionLabels={SORT_OPTIONS.map((option) => option.label)}
              extraChars={4}
              value={sortDir}
              onChange={(event) => setSortDir(event.target.value as SortDir)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FitWidthSelect>
          </CrudFilterField>
        </CrudFilterBox>

        {loading && <p className="loading-text">Carregando cuidadores...</p>}

        {!loading && (
          <CrudTableWrap>
            <table className="crud-table-editable caregiver-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Titulares HEALTH</th>
                  <th>Horários</th>
                  <th>Status</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredCaregivers.length === 0 && (
                  <tr>
                    <td colSpan={8} className="muted">
                      Nenhum cuidador encontrado para os filtros aplicados.
                    </td>
                  </tr>
                )}
                {filteredCaregivers.map((item) => {
                  const draft = draftById[item.id];
                  const disabled = saving === item.id || !draft;
                  const actions: { value: CaregiverAction; label: string }[] = [
                    { value: 'SAVE', label: 'Salvar alterações' },
                    {
                      value: 'TOGGLE_ACTIVE',
                      label: item.active ? 'Desativar' : 'Ativar',
                    },
                    { value: 'DELETE', label: 'Excluir' },
                  ];
                  const actionLabels = actions.map((action) => action.label);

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
                          value={draft?.email ?? item.email}
                          onChange={(e) => updateDraft(item.id, { email: e.target.value })}
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-cpf">
                        <input
                          value={draft?.cpf ?? item.cpf}
                          onChange={(e) => updateDraft(item.id, { cpf: e.target.value })}
                          maxLength={11}
                          disabled={disabled}
                        />
                      </td>
                      <td className="cell-phone">
                        <input
                          value={draft?.phone ?? item.phone ?? ''}
                          onChange={(e) => updateDraft(item.id, { phone: e.target.value })}
                          disabled={disabled}
                          required
                          placeholder="(00) 00000-0000"
                        />
                      </td>
                      <td className="caregiver-health-users-cell">
                        {draft && (
                          <CaregiverHealthUsersField
                            users={healthUserOptions}
                            linkedUsers={item.healthUsers ?? []}
                            selectedIds={draft.healthUserIds}
                            onChange={(healthUserIds) => updateDraft(item.id, { healthUserIds })}
                            onSearchUsers={searchHealthUsers}
                            disabled={disabled}
                          />
                        )}
                      </td>
                      <td className="caregiver-schedule-cell">
                        {draft && (
                          <CaregiverScheduleCell
                            caregiverName={draft.name || item.name}
                            rows={draft.schedules}
                            onChange={(rows) => updateDraft(item.id, { schedules: rows })}
                            disabled={disabled}
                          />
                        )}
                      </td>
                      <td>
                        <span className={`badge ${item.active ? 'badge-active' : 'badge-rejected'}`}>
                          {item.active ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="acoes-col">
                        <select
                          key={`${item.id}-${actionResetKey}`}
                          className="crud-action-select"
                          defaultValue=""
                          disabled={disabled}
                          style={selectWidthStyle([...actionLabels, 'Selecionar ação...'])}
                          onChange={(event) => {
                            const action = event.target.value as CaregiverAction;
                            if (!action) return;
                            void executeAction(item, action);
                          }}
                        >
                          <option value="">Selecionar ação...</option>
                          {actions.map((action) => (
                            <option key={action.value} value={action.value}>
                              {action.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CrudTableWrap>
        )}
      </div>
    </section>
  );
}
