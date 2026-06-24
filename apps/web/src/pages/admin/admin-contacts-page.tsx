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
import { UserSearchField } from '../../components/admin/user-search-field';

type UserItem = {
  id: string;
  name: string;
  email: string;
};

type ContactItem = {
  id: string;
  userId: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  contactUserId: string | null;
  leaveJustification?: string | null;
  leftAt?: string | null;
  createdAt: string;
  contactUser?: {
    id: string;
    name: string;
    email: string;
    cpf: string;
    role: string;
    active: boolean;
  } | null;
};

type NewContactForm = {
  ownerUserId: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  contactUserId: string;
};

type ContactDraft = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  contactUserId: string;
};

type ContactSortBy = 'name' | 'email' | 'cpf' | 'createdAt';
type SortDir = 'asc' | 'desc';
type AssociationFilter = 'ALL' | 'ASSOCIATED' | 'UNASSOCIATED';

const INITIAL_CONTACT_FORM: NewContactForm = {
  ownerUserId: '',
  name: '',
  email: '',
  cpf: '',
  phone: '',
  contactUserId: '',
};

const ASSOCIATION_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ASSOCIATED', label: 'Associados' },
  { value: 'UNASSOCIATED', label: 'Sem vínculo' },
] as const;

const CONTACT_SORT_OPTIONS = [
  { value: 'name', label: 'Nome' },
  { value: 'email', label: 'Email' },
  { value: 'cpf', label: 'CPF' },
  { value: 'createdAt', label: 'Data' },
] as const;

const CONTACT_ORDER_OPTIONS = [
  { value: 'asc', label: 'A-Z' },
  { value: 'desc', label: 'Z-A' },
] as const;

function compareText(a: string, b: string, dir: SortDir) {
  return dir === 'asc' ? a.localeCompare(b, 'pt-BR') : b.localeCompare(a, 'pt-BR');
}

export function AdminContactsPage() {
  const { apiClient } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [filterDraft, setFilterDraft] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [filterApplied, setFilterApplied] = useState<CompositeFilterValues>(EMPTY_COMPOSITE_FILTER);
  const [sortBy, setSortBy] = useState<ContactSortBy>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [associationFilter, setAssociationFilter] = useState<AssociationFilter>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newContact, setNewContact] = useState<NewContactForm>(INITIAL_CONTACT_FORM);
  const [draftByContactId, setDraftByContactId] = useState<Record<string, ContactDraft>>({});

  const linkableUsers = useMemo(
    () => users.filter((user) => user.id !== selectedOwnerId),
    [selectedOwnerId, users],
  );

  async function loadAll(ownerId?: string) {
    setLoading(true);
    setError(null);
    try {
      const usersData = await apiClient.request<UserItem[]>('/users');
      const sortedUsers = usersData.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      setUsers(sortedUsers);

      const owner = ownerId ?? selectedOwnerId;
      if (owner) {
        const contactsData = await apiClient.request<ContactItem[]>(`/contacts/for-user/${owner}`);
        setContacts(contactsData);
        setDraftByContactId(
          Object.fromEntries(
            contactsData.map((contact) => [
              contact.id,
              {
                name: contact.name,
                email: contact.email ?? '',
                cpf: contact.cpf,
                phone: contact.phone ?? '',
                contactUserId: contact.contactUserId ?? '',
              },
            ]),
          ),
        );
      } else {
        setContacts([]);
        setDraftByContactId({});
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar contatos');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredContacts = useMemo(() => {
    const filtered = contacts.filter((contact) => {
      const draft = draftByContactId[contact.id];
      const isAssociated = Boolean(draft?.contactUserId ?? contact.contactUserId);

      const contactValues = {
        name: draft?.name ?? contact.name,
        email: draft?.email ?? contact.email ?? '',
        cpf: draft?.cpf ?? contact.cpf,
        phone: draft?.phone ?? contact.phone ?? '',
      };

      const matchesFilters = matchesCompositeFilter(filterApplied, contactValues);

      const matchesAssociation =
        associationFilter === 'ALL' ||
        (associationFilter === 'ASSOCIATED' && isAssociated) ||
        (associationFilter === 'UNASSOCIATED' && !isAssociated);

      return matchesFilters && matchesAssociation;
    });

    return filtered.sort((a, b) => {
      const aDraft = draftByContactId[a.id];
      const bDraft = draftByContactId[b.id];
      if (sortBy === 'name') {
        return compareText(aDraft?.name ?? a.name, bDraft?.name ?? b.name, sortDir);
      }
      if (sortBy === 'email') {
        return compareText(aDraft?.email ?? a.email ?? '', bDraft?.email ?? b.email ?? '', sortDir);
      }
      if (sortBy === 'cpf') {
        return compareText(aDraft?.cpf ?? a.cpf, bDraft?.cpf ?? b.cpf, sortDir);
      }

      return sortDir === 'asc'
        ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [associationFilter, contacts, draftByContactId, filterApplied, sortBy, sortDir]);

  function updateContactDraft(contactId: string, patch: Partial<ContactDraft>) {
    setDraftByContactId((prev) => ({
      ...prev,
      [contactId]: {
        ...(prev[contactId] ?? {
          name: '',
          email: '',
          cpf: '',
          phone: '',
          contactUserId: '',
        }),
        ...patch,
      },
    }));
  }

  function applyContactFilters() {
    setFilterApplied({ ...filterDraft });
  }

  function clearContactFilters() {
    setFilterDraft(EMPTY_COMPOSITE_FILTER);
    setFilterApplied(EMPTY_COMPOSITE_FILTER);
  }

  async function handleOwnerChange(userId: string) {
    setSelectedOwnerId(userId);
    setNewContact((state) => ({ ...state, ownerUserId: userId, contactUserId: '' }));
    clearContactFilters();
    if (!userId) {
      setContacts([]);
      setDraftByContactId({});
      setLoading(false);
      return;
    }
    await loadAll(userId);
  }

  async function createContact(event: FormEvent) {
    event.preventDefault();
    if (!newContact.ownerUserId) {
      setError('Selecione o usuário dono do contato.');
      return;
    }
    if (!newContact.email.trim()) {
      setError('Email do contato é obrigatório.');
      return;
    }
    const phoneDigits = newContact.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
      setError('Telefone do contato é obrigatório (10 ou 11 dígitos com DDD).');
      return;
    }
    setSaving('create-contact');
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/contacts/for-user/${newContact.ownerUserId}`, {
        method: 'POST',
        body: JSON.stringify({
          name: newContact.name,
          email: newContact.email.trim(),
          cpf: newContact.cpf,
          phone: phoneDigits,
          contactUserId: newContact.contactUserId || undefined,
        }),
      });
      setMessage('Contato de emergência criado com sucesso.');
      setNewContact((state) => ({ ...INITIAL_CONTACT_FORM, ownerUserId: state.ownerUserId }));
      await loadAll(newContact.ownerUserId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao criar contato');
    } finally {
      setSaving(null);
    }
  }

  async function saveContact(contact: ContactItem) {
    const draft = draftByContactId[contact.id];
    if (!draft) return;
    if (!draft.email.trim()) {
      setError('Email do contato é obrigatório.');
      return;
    }
    const phoneDigits = draft.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
      setError('Telefone do contato é obrigatório (10 ou 11 dígitos com DDD).');
      return;
    }

    setSaving(contact.id);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/contacts/${contact.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name,
          email: draft.email.trim(),
          cpf: draft.cpf,
          phone: phoneDigits,
          contactUserId: draft.contactUserId || null,
        }),
      });
      setMessage('Contato atualizado com sucesso.');
      await loadAll(selectedOwnerId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar contato');
    } finally {
      setSaving(null);
    }
  }

  async function removeContact(contactId: string) {
    if (!confirm('Remover contato de emergência?')) return;
    setSaving(contactId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/contacts/${contactId}`, { method: 'DELETE' });
      setMessage('Contato removido com sucesso.');
      await loadAll(selectedOwnerId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao remover contato');
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Contatos</h2>
      </div>

      <div className="card stack">
        <p className="card-title">Selecionar usuário proprietário dos contatos</p>
        <label>
          Usuário titular
          <UserSearchField
            users={users}
            selectedUserId={selectedOwnerId}
            onSelect={(userId) => void handleOwnerChange(userId)}
            disabled={loading && users.length === 0}
          />
        </label>
      </div>

      {selectedOwnerId && (
        <div className="card stack mt-16">
          <p className="card-title">Novo contato de emergência</p>
          <form className="form split" onSubmit={createContact}>
            <label>
              Nome do contato
              <input value={newContact.name} onChange={(e) => setNewContact((s) => ({ ...s, name: e.target.value }))} required />
            </label>
            <label>
              Email
              <input type="email" value={newContact.email} onChange={(e) => setNewContact((s) => ({ ...s, email: e.target.value }))} required />
            </label>
            <label>
              CPF
              <input value={newContact.cpf} onChange={(e) => setNewContact((s) => ({ ...s, cpf: e.target.value }))} pattern="\d{11}" maxLength={11} required />
            </label>
            <label>
              Telefone
              <input value={newContact.phone} onChange={(e) => setNewContact((s) => ({ ...s, phone: e.target.value }))} required placeholder="(00) 00000-0000" />
            </label>
            <label className="crud-field-span-2">
              Usuário vinculado (opcional)
              <UserSearchField
                users={linkableUsers}
                selectedUserId={newContact.contactUserId}
                onSelect={(userId) => setNewContact((state) => ({ ...state, contactUserId: userId }))}
                placeholder="Buscar usuario para vincular..."
                hint="Opcional. Enter ou Tab confirma o usuario vinculado."
              />
            </label>
            <div className="row end">
              <button className="btn btn-primary" disabled={saving === 'create-contact'} type="submit">
                {saving === 'create-contact' ? 'Salvando...' : 'Criar contato'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card stack mt-16">
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-ok">{message}</div>}
        {loading && <p className="loading-text">Carregando contatos...</p>}

        {!loading && !selectedOwnerId && (
          <p className="muted">Selecione um usuário acima para ver e gerenciar seus contatos.</p>
        )}

        {!loading && selectedOwnerId && (
          <>
            <div className="toolbar wrap">
              <p className="card-title">Gerenciar contatos</p>
            </div>

            <CrudFilterBox footer={<span className="muted small">Total filtrado: {filteredContacts.length}</span>}>
              <div className="crud-filter-field-full">
                <CompositeFilterFields
                  draft={filterDraft}
                  onDraftChange={(patch) => setFilterDraft((prev) => ({ ...prev, ...patch }))}
                  onApply={applyContactFilters}
                  onClear={clearContactFilters}
                />
              </div>
              <CrudFilterField label="Vínculo">
                <FitWidthSelect
                  optionLabels={ASSOCIATION_OPTIONS.map((option) => option.label)}
                  value={associationFilter}
                  onChange={(event) => setAssociationFilter(event.target.value as AssociationFilter)}
                >
                  {ASSOCIATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </FitWidthSelect>
              </CrudFilterField>
              <CrudFilterField label="Ordenar por">
                <FitWidthSelect
                  optionLabels={CONTACT_SORT_OPTIONS.map((option) => option.label)}
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as ContactSortBy)}
                >
                  {CONTACT_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </FitWidthSelect>
              </CrudFilterField>
              <CrudFilterField label="Ordem">
                <FitWidthSelect
                  optionLabels={CONTACT_ORDER_OPTIONS.map((option) => option.label)}
                  value={sortDir}
                  onChange={(event) => setSortDir(event.target.value as SortDir)}
                >
                  {CONTACT_ORDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </FitWidthSelect>
              </CrudFilterField>
            </CrudFilterBox>

            <CrudTableWrap>
              <table className="crud-table-editable">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>CPF</th>
                    <th>Telefone</th>
                    <th>Usuário associado</th>
                    <th>Status</th>
                    <th>Justificativa saida</th>
                    <th className="acoes-col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContacts.length === 0 && (
                    <tr><td colSpan={8} className="muted">Nenhum contato encontrado para os filtros aplicados.</td></tr>
                  )}
                  {filteredContacts.map((contact) => {
                    const draft = draftByContactId[contact.id];
                    const isLeft = Boolean(contact.leftAt);
                    return (
                      <tr key={contact.id} className={isLeft ? 'row-muted' : undefined}>
                        <td className="cell-name">
                          <input
                            value={draft?.name ?? contact.name}
                            onChange={(e) => updateContactDraft(contact.id, { name: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td className="cell-email">
                          <input
                            type="email"
                            value={draft?.email ?? contact.email ?? ''}
                            onChange={(e) => updateContactDraft(contact.id, { email: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td className="cell-cpf">
                          <input
                            value={draft?.cpf ?? contact.cpf}
                            onChange={(e) => updateContactDraft(contact.id, { cpf: e.target.value })}
                            maxLength={11}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td className="cell-phone">
                          <input
                            value={draft?.phone ?? contact.phone ?? ''}
                            onChange={(e) => updateContactDraft(contact.id, { phone: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td className="cell-linked-user">
                          <UserSearchField
                            users={linkableUsers}
                            selectedUserId={draft?.contactUserId ?? contact.contactUserId ?? ''}
                            onSelect={(userId) => updateContactDraft(contact.id, { contactUserId: userId })}
                            disabled={saving === contact.id || isLeft}
                            compact
                            hint={null}
                            placeholder="Buscar usuario..."
                          />
                        </td>
                        <td>
                          {isLeft ? (
                            <span className="badge badge-muted">
                              Saiu em {new Date(contact.leftAt!).toLocaleString('pt-BR')}
                            </span>
                          ) : (
                            <span className="badge badge-ok">Ativo</span>
                          )}
                        </td>
                        <td>
                          {contact.leaveJustification ? (
                            <span className="small" title={contact.leaveJustification}>
                              {contact.leaveJustification}
                            </span>
                          ) : (
                            <span className="muted small">—</span>
                          )}
                        </td>
                        <td className="acoes-col">
                          <div className="row">
                            <button className="btn btn-sm btn-primary" disabled={saving === contact.id || isLeft} type="button" onClick={() => void saveContact(contact)}>
                              Salvar
                            </button>
                            <button className="btn btn-sm btn-danger" disabled={saving === contact.id || isLeft} type="button" onClick={() => void removeContact(contact.id)}>
                              Remover
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CrudTableWrap>
          </>
        )}
      </div>
    </>
  );
}
