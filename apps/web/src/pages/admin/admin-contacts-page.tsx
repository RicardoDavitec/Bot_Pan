import { FormEvent, useEffect, useState } from 'react';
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
  name: string;
  email: string;
  cpf: string;
  phone: string;
  contactUserId: string;
};

const INITIAL_CONTACT_FORM: NewContactForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  contactUserId: '',
};

export function AdminContactsPage() {
  const { apiClient } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newContact, setNewContact] = useState<NewContactForm>(INITIAL_CONTACT_FORM);
  const [associateUserByContactId, setAssociateUserByContactId] = useState<Record<string, string>>({});

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, contactsData] = await Promise.all([
        apiClient.request<UserItem[]>('/users'),
        apiClient.request<ContactItem[]>('/contacts'),
      ]);

      setUsers(usersData);
      setContacts(contactsData);
      setAssociateUserByContactId(
        Object.fromEntries(contactsData.map((contact) => [contact.id, contact.contactUserId ?? ''])),
      );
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

  async function createContact(event: FormEvent) {
    event.preventDefault();
    setSaving('create-contact');
    setError(null);
    setMessage(null);
    try {
      await apiClient.request('/contacts', {
        method: 'POST',
        body: JSON.stringify({
          ...newContact,
          contactUserId: newContact.contactUserId || undefined,
        }),
      });
      setMessage('Contato de emergência criado com sucesso.');
      setNewContact(INITIAL_CONTACT_FORM);
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao criar contato');
    } finally {
      setSaving(null);
    }
  }

  async function associateContact(contact: ContactItem) {
    setSaving(contact.id);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/contacts/${contact.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          contactUserId: associateUserByContactId[contact.id] || null,
        }),
      });
      setMessage('Contato associado com sucesso.');
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao associar contato');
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
      await loadAll();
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
        <p>Crie e associe contatos de emergência a usuários selecionáveis.</p>
      </div>

      <div className="card stack">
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
            <input value={newContact.phone} onChange={(e) => setNewContact((s) => ({ ...s, phone: e.target.value }))} required />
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

      <div className="card stack mt-16">
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-ok">{message}</div>}
        {loading && <p className="loading-text">Carregando contatos...</p>}

        {!loading && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>Usuário associado</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td><strong>{contact.name}</strong></td>
                    <td className="muted">{contact.email}</td>
                    <td>{contact.phone}</td>
                    <td>
                      <select
                        value={associateUserByContactId[contact.id] ?? ''}
                        onChange={(e) =>
                          setAssociateUserByContactId((prev) => ({
                            ...prev,
                            [contact.id]: e.target.value,
                          }))
                        }
                        disabled={saving === contact.id}
                      >
                        <option value="">Sem associação</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                        ))}
                      </select>
                    </td>
                    <td className="acoes-col">
                      <div className="row">
                        <button className="btn btn-sm btn-success" disabled={saving === contact.id} type="button" onClick={() => void associateContact(contact)}>
                          Associar
                        </button>
                        <button className="btn btn-sm btn-danger" disabled={saving === contact.id} type="button" onClick={() => void removeContact(contact.id)}>
                          Remover
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
