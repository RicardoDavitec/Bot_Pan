import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';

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

function compareText(a: string, b: string, dir: SortDir) {
  return dir === 'asc' ? a.localeCompare(b, 'pt-BR') : b.localeCompare(a, 'pt-BR');
}

export function AdminContactsPage() {
  const { apiClient } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<ContactSortBy>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [associationFilter, setAssociationFilter] = useState<AssociationFilter>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newContact, setNewContact] = useState<NewContactForm>(INITIAL_CONTACT_FORM);
  const [draftByContactId, setDraftByContactId] = useState<Record<string, ContactDraft>>({});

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
    const normalized = query.trim().toLowerCase();
    const filtered = contacts.filter((contact) => {
      const draft = draftByContactId[contact.id];
      const name = (draft?.name ?? contact.name).toLowerCase();
      const email = (draft?.email ?? contact.email ?? '').toLowerCase();
      const cpf = draft?.cpf ?? contact.cpf;
      const phone = (draft?.phone ?? contact.phone ?? '').toLowerCase();
      const isAssociated = Boolean(draft?.contactUserId ?? contact.contactUserId);

      const matchesQuery = !normalized ||
        name.includes(normalized) ||
        email.includes(normalized) ||
        cpf.includes(normalized) ||
        phone.includes(normalized);

      const matchesAssociation = associationFilter === 'ALL' ||
        (associationFilter === 'ASSOCIATED' && isAssociated) ||
        (associationFilter === 'UNASSOCIATED' && !isAssociated);

      return matchesQuery && matchesAssociation;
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
  }, [associationFilter, contacts, draftByContactId, query, sortBy, sortDir]);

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

  async function handleOwnerChange(userId: string) {
    setSelectedOwnerId(userId);
    setNewContact((s) => ({ ...s, ownerUserId: userId }));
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
      setNewContact((s) => ({ ...INITIAL_CONTACT_FORM, ownerUserId: s.ownerUserId }));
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
        <p>Cadastro convencional com inclusão, edição, exclusão, filtros e ordenação alfabética.</p>
      </div>

      <div className="card stack">
        <p className="card-title">Selecionar usuário proprietário dos contatos</p>
        <label>
          Usuário
          <select
            value={selectedOwnerId}
            onChange={(e) => void handleOwnerChange(e.target.value)}
          >
            <option value="">Selecione um usuário</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
            ))}
          </select>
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
            <label>
              Usuário vinculado (opcional)
              <select value={newContact.contactUserId} onChange={(e) => setNewContact((s) => ({ ...s, contactUserId: e.target.value }))}>
                <option value="">Sem vínculo inicial</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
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
              <span className="muted small">Total filtrado: {filteredContacts.length}</span>
            </div>

            <div className="toolbar wrap">
              <input
                placeholder="Buscar por nome, email, CPF ou telefone"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select value={associationFilter} onChange={(e) => setAssociationFilter(e.target.value as AssociationFilter)}>
                <option value="ALL">Todos</option>
                <option value="ASSOCIATED">Apenas associados</option>
                <option value="UNASSOCIATED">Apenas sem associação</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as ContactSortBy)}>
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

            <div className="table-wrap">
              <table>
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
                        <td>
                          <input
                            value={draft?.name ?? contact.name}
                            onChange={(e) => updateContactDraft(contact.id, { name: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td>
                          <input
                            type="email"
                            value={draft?.email ?? contact.email ?? ''}
                            onChange={(e) => updateContactDraft(contact.id, { email: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td>
                          <input
                            value={draft?.cpf ?? contact.cpf}
                            onChange={(e) => updateContactDraft(contact.id, { cpf: e.target.value })}
                            maxLength={11}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td>
                          <input
                            value={draft?.phone ?? contact.phone ?? ''}
                            onChange={(e) => updateContactDraft(contact.id, { phone: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          />
                        </td>
                        <td>
                          <select
                            value={draft?.contactUserId ?? contact.contactUserId ?? ''}
                            onChange={(e) => updateContactDraft(contact.id, { contactUserId: e.target.value })}
                            disabled={saving === contact.id || isLeft}
                          >
                            <option value="">Sem associação</option>
                            {users.map((u) => (
                              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                            ))}
                          </select>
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
            </div>
          </>
        )}
      </div>
    </>
  );
}