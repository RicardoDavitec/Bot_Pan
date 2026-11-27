import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import {
  CompositeFilterFields,
  EMPTY_COMPOSITE_FILTER,
  matchesCompositeFilter,
  type CompositeFilterValues,
} from '../../components/admin/composite-filter-fields';
import { CrudFilterBox, CrudFilterField, FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { UserSearchField, type UserSearchOption } from '../../components/admin/user-search-field';
import { StationMapPicker } from '../../components/map/station-map-picker';
import { useBreakpoint } from '../../hooks/use-breakpoint';
import { selectWidthStyle } from '../../lib/select-fit-width';

type StationKind = 'FIXED' | 'MOBILE';
type StationService = 'PANIC' | 'HEALTH' | 'ADMINISTRATIVE';

type StationItem = {
  id: string;
  name: string;
  kind: StationKind;
  service: StationService;
  description?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  scheduleNotes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  garageLatitude?: number | null;
  garageLongitude?: number | null;
  operationalLatitude?: number | null;
  operationalLongitude?: number | null;
  mobilityState?: string | null;
  active: boolean;
  trackerUserId?: string | null;
  trackerUser?: UserSearchOption | null;
  lastPositionAt?: string | null;
  createdAt: string;
};

type StationDraft = {
  name: string;
  kind: StationKind;
  service: StationService;
  description: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  scheduleNotes: string;
  latitude: string;
  longitude: string;
  garageLatitude: string;
  garageLongitude: string;
  operationalLatitude: string;
  operationalLongitude: string;
  active: boolean;
  trackerUserId: string;
};

type SortBy = 'name' | 'kind' | 'createdAt';
type SortDir = 'asc' | 'desc';
type KindFilter = 'ALL' | StationKind;
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const INITIAL_DRAFT: StationDraft = {
  name: '',
  kind: 'FIXED',
  service: 'PANIC',
  description: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  scheduleNotes: '',
  latitude: '',
  longitude: '',
  garageLatitude: '',
  garageLongitude: '',
  operationalLatitude: '',
  operationalLongitude: '',
  active: true,
  trackerUserId: '',
};

const KIND_OPTIONS = [
  { value: 'FIXED', label: 'Fixa' },
  { value: 'MOBILE', label: 'Movel' },
] as const;

const SERVICE_OPTIONS = [
  { value: 'PANIC', label: 'Panico' },
  { value: 'HEALTH', label: 'Saude' },
  { value: 'ADMINISTRATIVE', label: 'Administrativo' },
] as const;

function parseCoord(value: string): number | null {
  const trimmed = value.trim().replace(',', '.');
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatCoord(value: number | null | undefined) {
  return value == null || !Number.isFinite(value) ? '' : String(value);
}

function draftFromStation(station: StationItem): StationDraft {
  return {
    name: station.name,
    kind: station.kind,
    service: station.service ?? 'PANIC',
    description: station.description ?? '',
    contactName: station.contactName ?? '',
    contactPhone: station.contactPhone ?? '',
    contactEmail: station.contactEmail ?? '',
    scheduleNotes: station.scheduleNotes ?? '',
    latitude: formatCoord(station.latitude),
    longitude: formatCoord(station.longitude),
    garageLatitude: formatCoord(station.garageLatitude),
    garageLongitude: formatCoord(station.garageLongitude),
    operationalLatitude: formatCoord(station.operationalLatitude),
    operationalLongitude: formatCoord(station.operationalLongitude),
    active: station.active,
    trackerUserId: station.trackerUserId ?? '',
  };
}

function payloadFromDraft(draft: StationDraft) {
  const latitude = parseCoord(draft.latitude);
  const longitude = parseCoord(draft.longitude);

  return {
    name: draft.name.trim(),
    kind: draft.kind,
    service: draft.service,
    description: draft.description.trim() || undefined,
    contactName: draft.contactName.trim() || undefined,
    contactPhone: draft.contactPhone.trim() || undefined,
    contactEmail: draft.contactEmail.trim() || undefined,
    scheduleNotes: draft.scheduleNotes.trim() || undefined,
    latitude,
    longitude,
    garageLatitude: draft.kind === 'MOBILE' ? parseCoord(draft.garageLatitude) : undefined,
    garageLongitude: draft.kind === 'MOBILE' ? parseCoord(draft.garageLongitude) : undefined,
    operationalLatitude: draft.kind === 'MOBILE' ? parseCoord(draft.operationalLatitude) : undefined,
    operationalLongitude: draft.kind === 'MOBILE' ? parseCoord(draft.operationalLongitude) : undefined,
    active: draft.active,
    trackerUserId: draft.kind === 'MOBILE' ? draft.trackerUserId || null : null,
  };
}

export function AdminStationsPage() {
  const { apiClient } = useAuth();
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const breakpoint = useBreakpoint();
  const isMobileList = breakpoint === 'mobile';

  const [stations, setStations] = useState<StationItem[]>([]);
  const [users, setUsers] = useState<UserSearchOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [createDraft, setCreateDraft] = useState<StationDraft>(INITIAL_DRAFT);
  const [editId, setEditId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<StationDraft>(INITIAL_DRAFT);

  const [kindFilter, setKindFilter] = useState<KindFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [filterDraft, setFilterDraft] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [filterApplied, setFilterApplied] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filtersOpen, setFiltersOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [stationsRes, usersRes] = await Promise.all([
        apiClient.request<StationItem[]>('/stations'),
        apiClient.request<{ id: string; name: string; email: string }[]>('/users'),
      ]);
      setStations(stationsRes);
      setUsers(usersRes.map((user) => ({ id: user.id, name: user.name, email: user.email })));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar estacoes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [apiClient]);

  const filteredStations = useMemo(() => {
    let rows = stations.filter((station) => {
      if (kindFilter !== 'ALL' && station.kind !== kindFilter) return false;
      if (statusFilter === 'ACTIVE' && !station.active) return false;
      if (statusFilter === 'INACTIVE' && station.active) return false;
      return matchesCompositeFilter(filterApplied, {
        name: station.name,
        email: station.contactEmail ?? '',
        cpf: '',
        phone: station.contactPhone ?? '',
      });
    });

    rows = rows.slice().sort((a, b) => {
      const factor = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'createdAt') {
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * factor;
      }
      if (sortBy === 'kind') {
        return a.kind.localeCompare(b.kind) * factor;
      }
      return a.name.localeCompare(b.name, 'pt-BR') * factor;
    });

    return rows;
  }, [stations, kindFilter, statusFilter, filterApplied, sortBy, sortDir]);

  function applyStationFilters() {
    setFilterApplied({ ...filterDraft });
    setFiltersOpen(false);
  }

  function clearStationFilters() {
    setFilterDraft(EMPTY_COMPOSITE_FILTER);
    setFilterApplied(EMPTY_COMPOSITE_FILTER);
    setFiltersOpen(false);
  }

  function openEdit(station: StationItem) {
    resetMessages();
    setShowCreate(false);
    setEditId(station.id);
    setEditDraft(draftFromStation(station));
  }

  function renderFiltersBox() {
    return (
      <CrudFilterBox title="Filtrar estacoes">
        <div className="crud-filter-field-full">
          <CompositeFilterFields
            draft={filterDraft}
            onDraftChange={(patch) => setFilterDraft((prev) => ({ ...prev, ...patch }))}
            onApply={applyStationFilters}
            onClear={clearStationFilters}
          />
        </div>
        <CrudFilterField label="Tipo">
          <FitWidthSelect
            optionLabels={['Todos', 'Fixa', 'Movel']}
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as KindFilter)}
            style={selectWidthStyle(['ALL', 'FIXED', 'MOBILE'])}
          >
            <option value="ALL">Todos</option>
            <option value="FIXED">Fixa</option>
            <option value="MOBILE">Movel</option>
          </FitWidthSelect>
        </CrudFilterField>
        <CrudFilterField label="Status">
          <FitWidthSelect
            optionLabels={['Todos', 'Ativas', 'Inativas']}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            style={selectWidthStyle(['ALL', 'ACTIVE', 'INACTIVE'])}
          >
            <option value="ALL">Todos</option>
            <option value="ACTIVE">Ativas</option>
            <option value="INACTIVE">Inativas</option>
          </FitWidthSelect>
        </CrudFilterField>
        <CrudFilterField label="Ordenar">
          <FitWidthSelect
            optionLabels={['Nome A-Z', 'Tipo', 'Mais recentes']}
            value={`${sortBy}:${sortDir}`}
            onChange={(e) => {
              const [field, dir] = e.target.value.split(':') as [SortBy, SortDir];
              setSortBy(field);
              setSortDir(dir);
            }}
            style={selectWidthStyle(['name:asc', 'kind:asc', 'createdAt:desc'])}
          >
            <option value="name:asc">Nome A-Z</option>
            <option value="kind:asc">Tipo</option>
            <option value="createdAt:desc">Mais recentes</option>
          </FitWidthSelect>
        </CrudFilterField>
      </CrudFilterBox>
    );
  }

  function renderStationCard(station: StationItem) {
    const isEditing = editId === station.id;
    return (
      <article key={station.id} className="station-mobile-card">
        <div className="station-mobile-card-header">
          <strong>{station.name}</strong>
          <span className={`badge ${station.active ? 'badge-success' : 'badge-muted'}`}>
            {station.active ? 'Ativa' : 'Inativa'}
          </span>
        </div>
        <div className="station-mobile-card-meta">
          <span>{station.kind === 'FIXED' ? 'Fixa' : 'Movel'}</span>
          <span>
            {station.service === 'HEALTH'
              ? 'Saude'
              : station.service === 'ADMINISTRATIVE'
                ? 'Administrativo'
                : 'Panico'}
          </span>
        </div>
        {(station.contactName || station.contactPhone) && (
          <div className="station-mobile-card-line">
            {station.contactName && <span>{station.contactName}</span>}
            {station.contactPhone && <span>{station.contactPhone}</span>}
          </div>
        )}
        <div className="station-mobile-card-line muted small">
          {Number.isFinite(station.latitude) && Number.isFinite(station.longitude)
            ? `${Number(station.latitude).toFixed(4)}, ${Number(station.longitude).toFixed(4)}`
            : 'Sem coordenadas'}
        </div>
        {station.trackerUser?.name && (
          <div className="station-mobile-card-line small">Rastreador: {station.trackerUser.name}</div>
        )}
        <div className="station-mobile-card-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (isEditing) {
                setEditId(null);
                return;
              }
              openEdit(station);
            }}
          >
            {isEditing ? 'Fechar' : 'Editar'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-danger-text"
            onClick={() => void handleDelete(station.id, station.name)}
          >
            Remover
          </button>
        </div>
      </article>
    );
  }

  function resetMessages() {
    setError(null);
    setSuccess(null);
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    resetMessages();
    setSaving(true);
    try {
      await apiClient.request('/stations', {
        method: 'POST',
        body: JSON.stringify(payloadFromDraft(createDraft)),
      });
      setSuccess('Estacao cadastrada.');
      setShowCreate(false);
      setCreateDraft(INITIAL_DRAFT);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao cadastrar estacao');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(id: string) {
    resetMessages();
    setSaving(true);
    try {
      await apiClient.request(`/stations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payloadFromDraft(editDraft)),
      });
      setSuccess('Estacao atualizada.');
      setEditId(null);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar estacao');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Remover estacao "${name}"?`)) return;
    resetMessages();
    try {
      await apiClient.request(`/stations/${id}`, { method: 'DELETE' });
      setSuccess('Estacao removida.');
      if (editId === id) setEditId(null);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao remover estacao');
    }
  }

  function renderForm(
    draft: StationDraft,
    setDraft: (next: StationDraft | ((prev: StationDraft) => StationDraft)) => void,
    onSubmit: (event: FormEvent) => void,
    submitLabel: string,
  ) {
    const latitude = parseCoord(draft.latitude) ?? null;
    const longitude = parseCoord(draft.longitude) ?? null;

    return (
      <form className="stack station-form elemento" onSubmit={onSubmit} data-maint-id="eesta1">
        <span className="maint-tag">eesta1</span>
        <div className="crud-form-grid station-form-grid">
          <label>
            Nome
            <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </label>
          <label>
            Tipo
            <select
              value={draft.kind}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  kind: e.target.value as StationKind,
                  trackerUserId: e.target.value === 'FIXED' ? '' : draft.trackerUserId,
                })
              }
            >
              {KIND_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Servico
            <select
              value={draft.service}
              onChange={(e) => setDraft({ ...draft, service: e.target.value as StationService })}
            >
              {SERVICE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="crud-field-span-2">
            Descricao
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </label>
          <label>
            Contato (nome)
            <input value={draft.contactName} onChange={(e) => setDraft({ ...draft, contactName: e.target.value })} />
          </label>
          <label>
            Contato (telefone)
            <input value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} />
          </label>
          <label>
            Contato (e-mail)
            <input
              type="email"
              value={draft.contactEmail}
              onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
            />
          </label>
          <label className="crud-field-span-2">
            Horarios / observacoes
            <textarea
              rows={2}
              value={draft.scheduleNotes}
              onChange={(e) => setDraft({ ...draft, scheduleNotes: e.target.value })}
            />
          </label>
          <label>
            Latitude
            <input
              value={draft.latitude}
              onChange={(e) => setDraft({ ...draft, latitude: e.target.value })}
              placeholder="-20.5386"
            />
          </label>
          <label>
            Longitude
            <input
              value={draft.longitude}
              onChange={(e) => setDraft({ ...draft, longitude: e.target.value })}
              placeholder="-47.4008"
            />
          </label>
          {draft.kind === 'MOBILE' && (
            <>
              <label className="crud-field-span-2">
                Rastreador (usuario do app)
                <UserSearchField
                  users={users}
                  selectedUserId={draft.trackerUserId}
                  onSelect={(userId) => setDraft({ ...draft, trackerUserId: userId })}
                  placeholder="Busque usuario que enviara GPS da viatura/tablet..."
                  hint="Um usuario so pode rastrear uma estacao movel por vez."
                />
              </label>
              <p className="crud-field-span-2 card-title" style={{ marginTop: 8 }}>
                Bases da unidade movel
              </p>
              <label>
                Garagem (latitude)
                <input
                  value={draft.garageLatitude}
                  onChange={(e) => setDraft({ ...draft, garageLatitude: e.target.value })}
                  placeholder="-20.5386"
                />
              </label>
              <label>
                Garagem (longitude)
                <input
                  value={draft.garageLongitude}
                  onChange={(e) => setDraft({ ...draft, garageLongitude: e.target.value })}
                  placeholder="-47.4008"
                />
              </label>
              <label>
                Base operacional (latitude)
                <input
                  value={draft.operationalLatitude}
                  onChange={(e) => setDraft({ ...draft, operationalLatitude: e.target.value })}
                />
              </label>
              <label>
                Base operacional (longitude)
                <input
                  value={draft.operationalLongitude}
                  onChange={(e) => setDraft({ ...draft, operationalLongitude: e.target.value })}
                />
              </label>
              <div className="crud-field-span-2">
                <StationMapPicker
                  apiKey={mapsApiKey}
                  latitude={parseCoord(draft.garageLatitude)}
                  longitude={parseCoord(draft.garageLongitude)}
                  onChange={({ latitude: lat, longitude: lng }) =>
                    setDraft({
                      ...draft,
                      garageLatitude: String(lat),
                      garageLongitude: String(lng),
                    })
                  }
                />
                <p className="muted small">Picker da garagem (ponto de saida/retorno).</p>
              </div>
              <div className="crud-field-span-2">
                <StationMapPicker
                  apiKey={mapsApiKey}
                  latitude={parseCoord(draft.operationalLatitude)}
                  longitude={parseCoord(draft.operationalLongitude)}
                  onChange={({ latitude: lat, longitude: lng }) =>
                    setDraft({
                      ...draft,
                      operationalLatitude: String(lat),
                      operationalLongitude: String(lng),
                    })
                  }
                />
                <p className="muted small">Picker da base operacional (QRV / posto avancado).</p>
              </div>
            </>
          )}
          <label className="station-active-field">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
            />
            Ativa
          </label>
        </div>

        <StationMapPicker
          apiKey={mapsApiKey}
          latitude={latitude}
          longitude={longitude}
          onChange={({ latitude: lat, longitude: lng }) =>
            setDraft({
              ...draft,
              latitude: String(lat),
              longitude: String(lng),
            })
          }
        />

        <div className="crud-form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Salvando...' : submitLabel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <section className="stack admin-stations-page">
      <div className="page-header">
        <h2>Estacoes de Acompanhamento</h2>
        <p>Cadastre pontos fixos ou viaturas moveis para exibir no mapa ao vivo.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="crud-toolbar station-toolbar">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetMessages();
            setShowCreate((prev) => !prev);
            setEditId(null);
          }}
        >
          {showCreate ? 'Fechar cadastro' : 'Nova estacao'}
        </button>
        {isMobileList && (
          <button type="button" className="btn btn-ghost" onClick={() => setFiltersOpen(true)}>
            Filtros
          </button>
        )}
      </div>

      {showCreate && (
        <div className="card station-form-card">
          <h3>Nova estacao</h3>
          {renderForm(createDraft, setCreateDraft, handleCreate, 'Cadastrar estacao')}
        </div>
      )}

      {!isMobileList && renderFiltersBox()}

      {isMobileList && filtersOpen && (
        <>
          <button
            type="button"
            className="station-filters-backdrop"
            aria-label="Fechar filtros"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="station-filters-drawer" role="dialog" aria-label="Filtros de estacoes">
            <div className="station-filters-drawer-header">
              <strong>Filtros</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFiltersOpen(false)}>
                Fechar
              </button>
            </div>
            {renderFiltersBox()}
          </div>
        </>
      )}

      {loading && <p className="loading-text">Carregando estacoes...</p>}

      {!loading && !isMobileList && (
      <CrudTableWrap>
        <table className="crud-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Tipo</th>
              <th>Servico</th>
              <th>Contato</th>
              <th>Coordenadas</th>
              <th>Rastreador</th>
              <th>Status</th>
              <th>Acoes</th>
            </tr>
          </thead>
          <tbody>
            {filteredStations.map((station) => {
              const isEditing = editId === station.id;
              return (
                <tr key={station.id}>
                  <td>{station.name}</td>
                  <td>{station.kind === 'FIXED' ? 'Fixa' : 'Movel'}</td>
                  <td>{station.service === 'HEALTH' ? 'Saude' : station.service === 'ADMINISTRATIVE' ? 'Administrativo' : 'Panico'}</td>
                  <td>
                    {station.contactName || station.contactPhone || station.contactEmail ? (
                      <div className="station-contact-cell">
                        {station.contactName && <span>{station.contactName}</span>}
                        {station.contactPhone && <span>{station.contactPhone}</span>}
                        {station.contactEmail && <span>{station.contactEmail}</span>}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {Number.isFinite(station.latitude) && Number.isFinite(station.longitude)
                      ? `${Number(station.latitude).toFixed(4)}, ${Number(station.longitude).toFixed(4)}`
                      : '—'}
                  </td>
                  <td>{station.trackerUser?.name ?? '—'}</td>
                  <td>
                    <span className={`badge ${station.active ? 'badge-success' : 'badge-muted'}`}>
                      {station.active ? 'Ativa' : 'Inativa'}
                    </span>
                  </td>
                  <td className="crud-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        resetMessages();
                        setShowCreate(false);
                        if (isEditing) {
                          setEditId(null);
                          return;
                        }
                        openEdit(station);
                      }}
                    >
                      {isEditing ? 'Fechar' : 'Editar'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-danger-text"
                      onClick={() => void handleDelete(station.id, station.name)}
                    >
                      Remover
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CrudTableWrap>
      )}

      {!loading && isMobileList && (
        <div className="station-mobile-list">
          {filteredStations.map((station) => renderStationCard(station))}
        </div>
      )}

      {!loading && filteredStations.length === 0 && (
        <p className="empty-text">Nenhuma estacao encontrada.</p>
      )}

      {editId && (
        <div className="card station-form-card">
          <h3>Editar estacao</h3>
          {renderForm(editDraft, setEditDraft, (event) => {
            event.preventDefault();
            void handleUpdate(editId);
          }, 'Salvar alteracoes')}
        </div>
      )}
    </section>
  );
}
