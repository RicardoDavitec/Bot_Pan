import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { CrudFilterBox, CrudFilterField, FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { UserSearchField } from '../../components/admin/user-search-field';

type UserItem = {
  id: string;
  name: string;
  email: string;
};

type ContactStatus = 'PENDENTE' | 'ATIVO' | 'ENCERRADO' | 'CONVITE';

type ContactItem = {
  id: string;
  kind: 'LINK' | 'INVITE';
  status: ContactStatus;
  name: string;
  displayName?: string | null;
  phone: string;
  email?: string | null;
  contactUserId: string | null;
  contactUser?: { id: string; name: string } | null;
  invitedAt?: string | null;
  acceptedAt?: string | null;
  endedAt?: string | null;
  endedBy?: string | null;
  endReason?: string | null;
  expiresAt?: string | null;
  createdAt: string;
};

type AddMode = 'user' | 'invite';
type StatusFilter = 'OPEN' | 'ALL' | ContactStatus;

type InviteForm = { name: string; phone: string; email: string; cpf: string };

const EMPTY_INVITE: InviteForm = { name: '', phone: '', email: '', cpf: '' };

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'OPEN', label: 'Abertos' },
  { value: 'ALL', label: 'Todos' },
  { value: 'ATIVO', label: 'Ativos' },
  { value: 'PENDENTE', label: 'Aguardando aceite' },
  { value: 'CONVITE', label: 'Convites' },
  { value: 'ENCERRADO', label: 'Encerrados' },
];

const STATUS_BADGE: Record<ContactStatus, { className: string; label: string }> = {
  ATIVO: { className: 'badge badge-active', label: 'Ativo' },
  PENDENTE: { className: 'badge badge-pending', label: 'Aguardando aceite' },
  CONVITE: { className: 'badge badge-pending', label: 'Convite (sem conta)' },
  ENCERRADO: { className: 'badge badge-rejected', label: 'Encerrado' },
};

const ENDED_BY_LABEL: Record<string, string> = {
  CONTATO: 'pelo contato',
  TITULAR: 'pelo titular',
  OPERADOR: 'pelo operador',
  SISTEMA: 'pelo sistema',
};

export function AdminContactsPage() {
  const { apiClient } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('OPEN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [addMode, setAddMode] = useState<AddMode>('user');
  const [newContactUserId, setNewContactUserId] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [invite, setInvite] = useState<InviteForm>(EMPTY_INVITE);

  const linkableUsers = useMemo(
    () => users.filter((user) => user.id !== selectedOwnerId),
    [selectedOwnerId, users],
  );

  async function loadAll(ownerId?: string) {
    setLoading(true);
    setError(null);
    try {
      const usersData = await apiClient.request<UserItem[]>('/users');
      setUsers(usersData.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
      const owner = ownerId ?? selectedOwnerId;
      setContacts(owner ? await apiClient.request<ContactItem[]>(`/contacts/for-user/${owner}`) : []);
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

  const filteredContacts = useMemo(
    () =>
      contacts.filter((c) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'OPEN') return c.status !== 'ENCERRADO';
        return c.status === statusFilter;
      }),
    [contacts, statusFilter],
  );

  async function handleOwnerChange(userId: string) {
    setSelectedOwnerId(userId);
    setNewContactUserId('');
    setNewDisplayName('');
    setInvite(EMPTY_INVITE);
    setMessage(null);
    if (!userId) {
      setContacts([]);
      setLoading(false);
      return;
    }
    await loadAll(userId);
  }

  async function run(key: string, action: () => Promise<string>) {
    setSaving(key);
    setError(null);
    setMessage(null);
    try {
      setMessage(await action());
      await loadAll(selectedOwnerId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha na operação');
    } finally {
      setSaving(null);
    }
  }

  function addContact(event: FormEvent) {
    event.preventDefault();
    if (!selectedOwnerId) return;
    if (addMode === 'user') {
      if (!newContactUserId) {
        setError('Escolha o usuário que será convidado.');
        return;
      }
      void run('add', async () => {
        await apiClient.request(`/contacts/for-user/${selectedOwnerId}`, {
          method: 'POST',
          body: JSON.stringify({ contactUserId: newContactUserId, displayName: newDisplayName.trim() || undefined }),
        });
        setNewContactUserId('');
        setNewDisplayName('');
        return 'Convite enviado. O contato precisa aceitar pelo app.';
      });
      return;
    }
    const phone = invite.phone.replace(/\D/g, '');
    const cpf = invite.cpf.replace(/\D/g, '');
    if (phone.length !== 10 && phone.length !== 11) {
      setError('Celular é obrigatório (10 ou 11 dígitos com DDD).');
      return;
    }
    if (cpf && cpf.length !== 11) {
      setError('CPF deve ter 11 dígitos.');
      return;
    }
    void run('add', async () => {
      const res = await apiClient.request<{ message: string }>(`/contacts/for-user/${selectedOwnerId}/invite`, {
        method: 'POST',
        body: JSON.stringify({
          name: invite.name.trim(),
          phone,
          email: invite.email.trim() || undefined,
          cpf: cpf || undefined,
        }),
      });
      setInvite(EMPTY_INVITE);
      return res.message;
    });
  }

  function endContact(contact: ContactItem) {
    const isInvite = contact.kind === 'INVITE';
    const reason = window.prompt(
      isInvite ? `Cancelar convite de ${contact.name}? Motivo (opcional):` : `Encerrar vínculo com ${contact.name}? Motivo:`,
    );
    if (reason === null) return;
    void run(contact.id, async () => {
      await apiClient.request(`/contacts/for-user/${selectedOwnerId}/${contact.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      });
      return isInvite ? 'Convite cancelado.' : 'Vínculo encerrado.';
    });
  }

  return (
    <>
      <div className="page-header">
        <h2>Contatos</h2>
      </div>

      <div className="card stack">
        <p className="card-title">Selecionar titular</p>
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
          <div className="row">
            <label className="row">
              <input type="radio" checked={addMode === 'user'} onChange={() => setAddMode('user')} /> Usuário do app
            </label>
            <label className="row">
              <input type="radio" checked={addMode === 'invite'} onChange={() => setAddMode('invite')} /> Convite (entrada manual)
            </label>
          </div>
          <form className="form split elemento" onSubmit={addContact} data-maint-id="ectat1">
            <span className="maint-tag">ectat1</span>
            {addMode === 'user' ? (
              <>
                <label className="crud-field-span-2">
                  Pessoa
                  <UserSearchField
                    users={linkableUsers}
                    selectedUserId={newContactUserId}
                    onSelect={setNewContactUserId}
                    placeholder="Buscar usuário..."
                    hint="O vínculo nasce pendente até o contato aceitar no app."
                  />
                </label>
                <label>
                  Apelido (opcional)
                  <input value={newDisplayName} onChange={(e) => setNewDisplayName(e.target.value)} maxLength={80} />
                </label>
              </>
            ) : (
              <>
                <label>
                  Nome
                  <input value={invite.name} onChange={(e) => setInvite((s) => ({ ...s, name: e.target.value }))} required />
                </label>
                <label>
                  Celular
                  <input value={invite.phone} onChange={(e) => setInvite((s) => ({ ...s, phone: e.target.value }))} required placeholder="(00) 00000-0000" />
                </label>
                <label>
                  E-mail (opcional)
                  <input type="email" value={invite.email} onChange={(e) => setInvite((s) => ({ ...s, email: e.target.value }))} />
                </label>
                <label>
                  CPF (opcional)
                  <input value={invite.cpf} onChange={(e) => setInvite((s) => ({ ...s, cpf: e.target.value }))} maxLength={14} />
                </label>
              </>
            )}
            <div className="row end">
              <button className="btn btn-primary" disabled={saving === 'add'} type="submit">
                {saving === 'add' ? 'Enviando...' : 'Enviar convite'}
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
          <p className="muted">Selecione um titular acima para ver e gerenciar seus contatos.</p>
        )}

        {!loading && selectedOwnerId && (
          <>
            <div className="toolbar wrap">
              <p className="card-title">Contatos e convites</p>
            </div>

            <CrudFilterBox footer={<span className="muted small">Total filtrado: {filteredContacts.length}</span>}>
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
            </CrudFilterBox>

            <CrudTableWrap>
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Celular</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Datas</th>
                    <th>Encerramento</th>
                    <th className="acoes-col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContacts.length === 0 && (
                    <tr><td colSpan={7} className="muted">Nenhum contato para o filtro.</td></tr>
                  )}
                  {filteredContacts.map((contact) => {
                    const badge = STATUS_BADGE[contact.status];
                    const ended = contact.status === 'ENCERRADO';
                    return (
                      <tr key={contact.id} className={ended ? 'row-muted' : undefined}>
                        <td className="cell-name">
                          {contact.name}
                          {contact.contactUser && contact.displayName ? (
                            <div className="muted small">{contact.contactUser.name}</div>
                          ) : null}
                        </td>
                        <td>{contact.phone || <span className="muted small">—</span>}</td>
                        <td>{contact.email || <span className="muted small">—</span>}</td>
                        <td><span className={badge.className}>{badge.label}</span></td>
                        <td className="small">
                          {contact.invitedAt && <div>Convite {new Date(contact.invitedAt).toLocaleString('pt-BR')}</div>}
                          {contact.acceptedAt && <div>Aceite {new Date(contact.acceptedAt).toLocaleString('pt-BR')}</div>}
                          {contact.expiresAt && <div>Expira {new Date(contact.expiresAt).toLocaleString('pt-BR')}</div>}
                        </td>
                        <td className="small">
                          {ended ? (
                            <>
                              <div>
                                {contact.endedAt && new Date(contact.endedAt).toLocaleString('pt-BR')}{' '}
                                {contact.endedBy ? ENDED_BY_LABEL[contact.endedBy] ?? contact.endedBy : ''}
                              </div>
                              {contact.endReason && <div title={contact.endReason}>{contact.endReason}</div>}
                            </>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td className="acoes-col">
                          {!ended && (
                            <button
                              className="btn btn-sm btn-danger"
                              disabled={saving === contact.id}
                              type="button"
                              onClick={() => endContact(contact)}
                            >
                              {contact.kind === 'INVITE' ? 'Cancelar' : 'Encerrar'}
                            </button>
                          )}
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
