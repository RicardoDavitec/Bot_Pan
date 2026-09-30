import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { SigsPatientSearchModal } from '../../components/sigs/sigs-patient-search-modal';
import { uiGlyph } from '../../lib/ui-glyphs';
import { contactForRole, isStaff } from '../../lib/profile';
import { ContactToggle } from '../../components/admin/contact-toggle';
import {
  approvalProfileOptionsForActor,
  isStaffProfileOption,
  profileToPayload,
  serviceRequiresSigs,
  userToProfileOption,
  type UserProfileOption,
} from '../../lib/titular-profile';

interface PendingUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  service?: string | null;
  contact?: boolean;
  signupJustification?: string | null;
  sigsMatricula?: string | null;
  registrationSource: string;
  createdAt: string;
}

type Draft = { profile: UserProfileOption | ''; contact: boolean; sigsMatricula: string };

function requestedProfile(row: { role: string; service?: string | null }): UserProfileOption | '' {
  const option = userToProfileOption(row);
  return isStaffProfileOption(option) ? '' : option;
}

export function PendingUsersPage() {
  const { user, apiClient } = useAuth();
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [sigsTarget, setSigsTarget] = useState<string | null>(null);

  const canApprove = isStaff(user);
  const approvalProfiles = approvalProfileOptionsForActor(user);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.request<PendingUser[]>('/users/pending');
      setUsers(data);
      setDrafts(
        Object.fromEntries(
          data.map((row) => [
            row.id,
            {
              profile: requestedProfile(row),
              contact: row.contact === true,
              sigsMatricula: row.sigsMatricula ?? '',
            },
          ]),
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar usuarios');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDecision(userId: string, status: 'ACTIVE' | 'REJECTED') {
    const draft = drafts[userId];
    if (status === 'ACTIVE' && !draft?.profile) {
      setError('Defina o perfil antes de aprovar.');
      return;
    }
    const payload = draft?.profile ? profileToPayload(draft.profile) : profileToPayload('USER_PANIC');
    if (status === 'ACTIVE' && serviceRequiresSigs(payload.service) && !draft?.sigsMatricula.trim()) {
      setError('Titular saúde / pânico & saúde exige matrícula SIGS antes de aprovar.');
      return;
    }
    setProcessing(userId);
    setError(null);
    try {
      const updated = await apiClient.request<{ approvalNotice?: string }>(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          accountStatus: status,
          ...(status === 'ACTIVE'
            ? { role: payload.role, service: payload.service, contact: contactForRole(payload.role, draft?.contact) }
            : {}),
          sigsMatricula: draft?.sigsMatricula || undefined,
        }),
      });
      setNotice(status === 'ACTIVE' ? updated.approvalNotice ?? 'Usuário aprovado.' : 'Usuário rejeitado.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao atualizar status');
    } finally {
      setProcessing(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Usuários Pendentes de Aprovação</h2>
        <p>Defina o perfil dentro da sua atribuição e, se for saúde, vincule a matrícula SIGS antes de aprovar.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-ok">{notice}</div>}

      {loading && <p className="loading-text">{uiGlyph('loading')} Carregando...</p>}

      {!loading && users.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{uiGlyph('doneEmpty')}</div>
          <p>Nenhum usuário pendente no momento.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <CrudTableWrap>
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Perfil</th>
                <th>SIGS</th>
                <th>Origem</th>
                <th>Cadastrado em</th>
                {canApprove && <th>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const draft: Draft = drafts[u.id] ?? {
                  profile: requestedProfile(u),
                  contact: u.contact === true,
                  sigsMatricula: u.sigsMatricula ?? '',
                };
                const needsSigs = draft.profile
                  ? serviceRequiresSigs(profileToPayload(draft.profile).service)
                  : false;
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      {u.signupJustification ? (
                        <div className="muted small" title="Justificativa do cadastro">
                          {u.signupJustification}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <select
                        value={draft.profile}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [u.id]: { ...draft, profile: e.target.value as UserProfileOption | '' },
                          }))
                        }
                      >
                        <option value="">Selecione o perfil</option>
                        {approvalProfiles.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {draft.profile ? (
                        <ContactToggle
                          role={profileToPayload(draft.profile).role}
                          checked={draft.contact}
                          onChange={(contact) => setDrafts((prev) => ({ ...prev, [u.id]: { ...draft, contact } }))}
                        />
                      ) : null}
                    </td>
                    <td>
                      {needsSigs ? (
                        <span className="row">
                          <input
                            value={draft.sigsMatricula}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [u.id]: { ...draft, sigsMatricula: e.target.value.replace(/\D/g, '') },
                              }))
                            }
                            placeholder="Matrícula"
                          />
                          <button type="button" className="btn btn-sm" onClick={() => setSigsTarget(u.id)}>
                            Busca SIGS
                          </button>
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                      {u.registrationSource}
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                      {new Date(u.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    {canApprove && (
                      <td>
                        <div className="row">
                          <button
                            className="btn btn-success btn-sm"
                            disabled={processing === u.id || !draft.profile}
                            onClick={() => void handleDecision(u.id, 'ACTIVE')}
                            type="button"
                          >
                            {uiGlyph('approve')} Aprovar
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            disabled={processing === u.id}
                            onClick={() => void handleDecision(u.id, 'REJECTED')}
                            type="button"
                          >
                            {uiGlyph('fail')} Rejeitar
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CrudTableWrap>
      )}
      <SigsPatientSearchModal
        open={sigsTarget != null}
        onClose={() => setSigsTarget(null)}
        initialQuery={users.find((u) => u.id === sigsTarget)?.name ?? ''}
        onSelect={(patient) => {
          if (!sigsTarget) return;
          setDrafts((prev) => ({
            ...prev,
            [sigsTarget]: {
              ...(prev[sigsTarget] ?? { profile: 'USER_PANIC', contact: false, sigsMatricula: '' }),
              sigsMatricula: patient.matricula,
            },
          }));
        }}
      />
    </>
  );
}
