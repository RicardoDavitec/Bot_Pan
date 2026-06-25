import { UserSearchField, type UserSearchOption } from './user-search-field';

export type CaregiverHealthUserSummary = {
  id: string;
  name: string;
  email: string;
  service?: string;
};

type CaregiverHealthUsersFieldProps = {
  users: UserSearchOption[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
};

export function CaregiverHealthUsersField({
  users,
  selectedIds,
  onChange,
  disabled = false,
}: CaregiverHealthUsersFieldProps) {
  const selectedUsers = selectedIds
    .map((id) => users.find((user) => user.id === id))
    .filter((user): user is UserSearchOption => Boolean(user));

  function addUser(userId: string) {
    if (!userId || selectedIds.includes(userId)) return;
    onChange([...selectedIds, userId]);
  }

  function removeUser(userId: string) {
    onChange(selectedIds.filter((id) => id !== userId));
  }

  return (
    <div className="caregiver-health-users stack">
      <UserSearchField
        users={users.filter((user) => !selectedIds.includes(user.id))}
        selectedUserId=""
        onSelect={addUser}
        disabled={disabled}
        placeholder="Buscar titular HEALTH por nome ou e-mail..."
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
