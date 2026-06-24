import { useEffect, useMemo, useRef, useState } from 'react';

export type UserSearchOption = {
  id: string;
  name: string;
  email: string;
};

type UserSearchFieldProps = {
  users: UserSearchOption[];
  selectedUserId: string;
  onSelect: (userId: string) => void;
  disabled?: boolean;
  placeholder?: string;
  hint?: string | null;
  compact?: boolean;
};

function formatUserLabel(user: UserSearchOption): string {
  return `${user.name} (${user.email})`;
}

export function UserSearchField({
  users,
  selectedUserId,
  onSelect,
  disabled = false,
  placeholder = 'Digite nome ou email do titular...',
  hint = 'Enter ou Tab confirma a primeira correspondencia e carrega os contatos.',
  compact = false,
}: UserSearchFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedUser = users.find((user) => user.id === selectedUserId) ?? null;

  useEffect(() => {
    if (selectedUser) {
      setQuery(formatUserLabel(selectedUser));
      return;
    }
    if (!selectedUserId) {
      setQuery('');
    }
  }, [selectedUser, selectedUserId]);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return users.slice(0, 12);
    }

    return users
      .filter(
        (user) =>
          user.name.toLowerCase().includes(normalized) ||
          user.email.toLowerCase().includes(normalized),
      )
      .slice(0, 15);
  }, [query, users]);

  useEffect(() => {
    setActiveIndex(0);
  }, [suggestions.length, query]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  function commitUser(user: UserSearchOption) {
    onSelect(user.id);
    setQuery(formatUserLabel(user));
    setOpen(false);
  }

  function commitFirstMatch() {
    const match = suggestions[activeIndex] ?? suggestions[0];
    if (match) {
      commitUser(match);
    }
  }

  return (
    <div className={`user-search-field ${compact ? 'user-search-field-compact' : ''}`.trim()} ref={rootRef}>
      <div className="user-search-input-wrap">
        <input
          type="search"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            if (selectedUserId && selectedUser && event.target.value !== formatUserLabel(selectedUser)) {
              onSelect('');
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setOpen(true);
              setActiveIndex((index) => Math.min(index + 1, Math.max(suggestions.length - 1, 0)));
              return;
            }

            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
              return;
            }

            if (event.key === 'Enter') {
              event.preventDefault();
              commitFirstMatch();
              return;
            }

            if (event.key === 'Tab' && open && suggestions.length > 0) {
              commitFirstMatch();
            }
          }}
        />

        {open && suggestions.length > 0 && (
          <ul className="user-search-suggestions" role="listbox">
            {suggestions.map((user, index) => (
              <li key={user.id}>
                <button
                  type="button"
                  className={index === activeIndex ? 'active' : undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commitUser(user)}
                >
                  <strong>{user.name}</strong>
                  <span className="muted small">{user.email}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {hint !== null && !compact && <p className="muted small user-search-hint">{hint}</p>}
    </div>
  );
}
