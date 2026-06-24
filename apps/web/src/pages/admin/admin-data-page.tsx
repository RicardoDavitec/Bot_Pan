import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { canEditManagedUser, getAdminBranch, getUserFunctionLabel } from '../../admin/permissions';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';

type UserItem = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
  accountStatus: 'PENDING' | 'ACTIVE' | 'REJECTED';
  supportOnly?: boolean;
  active: boolean;
  registrationSource?: string;
  createdAt: string;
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

type DeviceTokenItem = {
  id: string;
  userId: string;
  token: string;
  platform?: string;
  createdAt?: string;
};

type NewUserForm = {
  name: string;
  email: string;
  cpf: string;
  password: string;
  role: 'USER' | 'ADMIN';
  accountStatus: 'ACTIVE' | 'PENDING' | 'REJECTED';
  supportOnly: boolean;
};

type NewContactForm = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  contactUserId: string;
};

const INITIAL_USER_FORM: NewUserForm = {
  name: '',
  email: '',
  cpf: '',
  password: '',
  role: 'USER',
  accountStatus: 'ACTIVE',
  supportOnly: false,
};

const INITIAL_CONTACT_FORM: NewContactForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  contactUserId: '',
};

export function AdminDataPage() {
  const { apiClient, user } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [tokens, setTokens] = useState<DeviceTokenItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [newUser, setNewUser] = useState<NewUserForm>(INITIAL_USER_FORM);
  const [newContact, setNewContact] = useState<NewContactForm>(INITIAL_CONTACT_FORM);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, contactsData, tokenData] = await Promise.all([
        apiClient.request<UserItem[]>('/users'),
        apiClient.request<ContactItem[]>('/contacts'),
        apiClient.request<DeviceTokenItem[]>('/device-tokens'),
      ]);
      setUsers(usersData);
      setContacts(contactsData);
      setTokens(tokenData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar dados');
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

  async function createUser(event: FormEvent) {
    event.preventDefault();
    setSaving('create-user');
    setError(null);
    setMessage(null);
    try {
      await apiClient.request('/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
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

  async function patchUser(userId: string, payload: Record<string, unknown>, successMessage: string) {
    setSaving(userId);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setMessage(successMessage);
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar usuário');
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

  async function patchContact(contact: ContactItem, payload: Record<string, unknown>, successMessage: string) {
    setSaving(contact.id);
    setError(null);
    setMessage(null);
    try {
      await apiClient.request(`/contacts/${contact.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setMessage(successMessage);
      await loadAll();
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
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao remover contato');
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
        <h2>Gerência de Usuários e Contatos</h2>
        <p>
          Usuários administrativos possuem leitura global. Edição segue o ramo do perfil: <strong>PÂNICO</strong> edita usuários da função Pânico e <strong>SAÚDE</strong> edita usuários da função Saúde.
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
            Senha inicial
            <input type="password" value={newUser.password} onChange={(e) => setNewUser((s) => ({ ...s, password: e.target.value }))} minLength={8} required />
          </label>
          <label>
            Perfil
            <select value={newUser.role} onChange={(e) => setNewUser((s) => ({ ...s, role: e.target.value as 'USER' | 'ADMIN' }))}>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <label>
            Status de conta
            <select value={newUser.accountStatus} onChange={(e) => setNewUser((s) => ({ ...s, accountStatus: e.target.value as 'ACTIVE' | 'PENDING' | 'REJECTED' }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PENDING">PENDING</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </label>
          <label>
            Função operacional
            <select value={newUser.supportOnly ? 'HEALTH' : 'PANIC'} onChange={(e) => setNewUser((s) => ({ ...s, supportOnly: e.target.value === 'HEALTH' }))}>
              <option value="PANIC">Pânico</option>
              <option value="HEALTH">Saúde</option>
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
          <p className="card-title">Usuários</p>
          <input placeholder="Buscar por nome, email ou CPF" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-ok">{message}</div>}
        {loading && <p className="loading-text">Carregando dados...</p>}

        {!loading && (
          <CrudTableWrap>
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Perfil</th>
                  <th>Função</th>
                  <th>Status</th>
                  <th>Fonte</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((item) => {
                  const canEdit = canEditManagedUser(user, item);
                  const disabled = !canEdit || saving === item.id;

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td className="muted">{item.email}</td>
                      <td>
                        <span className={`badge ${item.role === 'ADMIN_MASTER' ? 'badge-admin' : 'badge-active'}`}>
                          {item.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${item.supportOnly ? 'badge-pending' : 'badge-active'}`}>
                          {getUserFunctionLabel(item)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${item.accountStatus === 'ACTIVE' ? 'badge-active' : item.accountStatus === 'PENDING' ? 'badge-pending' : 'badge-rejected'}`}>
                          {item.accountStatus}
                        </span>
                      </td>
                      <td className="muted">{item.registrationSource ?? '-'}</td>
                      <td>
                        <div className="row">
                          <button
                            className="btn btn-sm btn-ghost"
                            disabled={disabled}
                            type="button"
                            onClick={() => void patchUser(item.id, { supportOnly: !item.supportOnly }, 'Função operacional atualizada.')}
                          >
                            Trocar Função
                          </button>
                          <button
                            className="btn btn-sm btn-ghost"
                            disabled={disabled}
                            type="button"
                            onClick={() =>
                              void patchUser(
                                item.id,
                                { accountStatus: item.accountStatus === 'ACTIVE' ? 'REJECTED' : 'ACTIVE' },
                                'Status da conta atualizado.',
                              )
                            }
                          >
                            {item.accountStatus === 'ACTIVE' ? 'Rejeitar' : 'Ativar'}
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            disabled={disabled}
                            type="button"
                            onClick={() => void deleteUser(item.id)}
                          >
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
          Seu ramo atual: <strong>{currentBranch ?? 'N/D'}</strong>. Administradores não-MASTER só editam usuários do mesmo ramo operacional.
        </p>
      </div>

      <div className="card stack mt-16">
        <p className="card-title">Contatos de Emergência</p>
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
            Vincular usuário existente (opcional)
            <select value={newContact.contactUserId} onChange={(e) => setNewContact((s) => ({ ...s, contactUserId: e.target.value }))}>
              <option value="">Criar/associar automaticamente por CPF e email</option>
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

        <CrudTableWrap className="mt-8">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Usuário vinculado</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  <td><strong>{contact.name}</strong></td>
                  <td className="muted">{contact.email}</td>
                  <td>{contact.phone}</td>
                  <td>
                    {contact.contactUser ? (
                      <span className="badge badge-active">{contact.contactUser.name}</span>
                    ) : (
                      <span className="badge badge-pending">Sem vínculo</span>
                    )}
                  </td>
                  <td>
                    <div className="row">
                      <button
                        className="btn btn-sm btn-success"
                        disabled={saving === contact.id}
                        type="button"
                        onClick={() =>
                          void patchContact(
                            contact,
                            {
                              name: contact.name,
                              email: contact.email,
                              cpf: contact.cpf,
                              phone: contact.phone,
                            },
                            'Vínculo de usuário garantido para o contato.',
                          )
                        }
                      >
                        Tornar User
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        disabled={saving === contact.id}
                        type="button"
                        onClick={() => void removeContact(contact.id)}
                      >
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CrudTableWrap>
      </div>

      <div className="card stack mt-16">
        <p className="card-title">Dispositivos vinculados (escopo do usuário autenticado)</p>
        <CrudTableWrap>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>User ID</th>
                <th>Plataforma</th>
                <th>Token</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {tokens.map((t) => (
                <tr key={t.id}>
                  <td className="mono">{t.id.slice(0, 8)}...</td>
                  <td className="mono">{t.userId.slice(0, 8)}...</td>
                  <td>{t.platform ?? '-'}</td>
                  <td className="mono">{t.token.slice(0, 18)}...</td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      disabled={saving === t.id}
                      type="button"
                      onClick={() => void removeDeviceToken(t.id)}
                    >
                      Remover dispositivo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CrudTableWrap>
      </div>
    </>
  );
}
