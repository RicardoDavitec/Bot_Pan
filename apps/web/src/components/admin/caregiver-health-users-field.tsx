import { UserSearchField, type UserSearchOption } from './user-search-field';

export type CaregiverHealthUserSummary = {
  id: string;
  name: string;
  email: string;
  service?: string;
};

type CaregiverHealthUsersFieldProps = {
  users: UserSearchOption[];
  linkedUsers: CaregiverHealthUserSummary[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  onSearchUsers?: (query: string) => Promise<UserSearchOption[]>;
  disabled?: boolean;
};

function toSearchOption(user: CaregiverHealthUserSummary): UserSearchOption {
  return { id: user.id, name: user.name, email: user.email };
}

export function CaregiverHealthUsersField({
  users,
  linkedUsers,
  selectedIds,
  onChange,
  onSearchUsers,
  disabled = false,
}: CaregiverHealthUsersFieldProps) {
  const optionById = new Map<string, UserSearchOption>();
  for (const user of users) optionById.set(user.id, user);
  for (const user of linkedUsers) optionById.set(user.id, toSearchOption(user));

  const selectedUsers = selectedIds
    .map((id) => optionById.get(id))
    .filter((user): user is UserSearchOption => Boolean(user));

  function addUser(userId: string) {
    if (!userId || selectedIds.includes(userId)) return;
    onChange([...selectedIds, userId]);
  }

  function removeUser(userId: string) {
    onChange(selectedIds.filter((id) => id !== userId));
  }

  return (
    <div className="caregiver-health-users stack elemento" data-maint-id="csaud1">
      <span className="maint-tag">csaud1</span>
      <UserSearchField
        users={users.filter((user) => !selectedIds.includes(user.id))}
        selectedUserId=""
        onSelect={addUser}
        onSearchUsers={onSearchUsers}
        disabled={disabled}
        placeholder="Buscar titular HEALTH por nome, e-mail ou CPF..."
        hint="Somente usuários titulares do serviço Saúde (HEALTH). Pânico não é permitido."
        compact
      />

      {selectedUsers.length === 0 ? (
        <p className="muted small">Nenhum titular HEALTH associado (opcional).</p>
      ) : (
        <ul className="caregiver-health-users-list">
          {selectedUsers.map((user) => (
            <li key={user.id} className="caregiver-health-users-item">
              <span>
                {user.name} <span className="muted">({user.email})</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={disabled}
                onClick={() => removeUser(user.id)}
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function healthUsersToIds(healthUsers: CaregiverHealthUserSummary[]): string[] {
  return healthUsers.map((user) => user.id);
}
