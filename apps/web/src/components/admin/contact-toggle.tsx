import { contactForRole } from '../../lib/profile';

type Props = {
  role: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
};

/** Chave «Também é contato»; perfil Contato fica marcado e travado. */
export function ContactToggle({ role, checked, disabled, onChange }: Props) {
  const locked = role === 'CONTATO';
  return (
    <label className="bool-check elemento" data-maint-id="ctog1" title={locked ? 'Perfil Contato é sempre contato' : undefined}>
      <span className="maint-tag">ctog1</span>
      <input
        className="bool-check-input"
        type="checkbox"
        checked={contactForRole(role, checked)}
        disabled={disabled || locked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="bool-check-text">
        <span className="bool-check-label">Também é contato</span>
      </span>
    </label>
  );
}
