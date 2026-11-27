import type { FormEvent, KeyboardEvent } from 'react';
import { CrudFilterField } from './crud-filter-box';

export type CompositeFilterValues = {
  name: string;
  email: string;
  cpf: string;
  phone: string;
};

export const EMPTY_COMPOSITE_FILTER: CompositeFilterValues = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
};

type CompositeFilterFieldsProps = {
  draft: CompositeFilterValues;
  onDraftChange: (patch: Partial<CompositeFilterValues>) => void;
  onApply: () => void;
  onClear: () => void;
  /** Nome/e-mail na 1ª linha; CPF/telefone na 2ª (ex.: painel cuidadores). */
  twoRowLayout?: boolean;
  className?: string;
};

export function CompositeFilterFields({
  draft,
  onDraftChange,
  onApply,
  onClear,
  twoRowLayout = false,
  className,
}: CompositeFilterFieldsProps) {
  function handleEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      onApply();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onApply();
  }

  const hasDraft = Object.values(draft).some((value) => value.trim().length > 0);
  const formClassName = ['crud-composite-filter', className].filter(Boolean).join(' ');

  const nameField = (
    <CrudFilterField label="Nome">
      <input
        type="search"
        value={draft.name}
        placeholder="Filtrar por nome"
        autoComplete="off"
        onChange={(event) => onDraftChange({ name: event.target.value })}
        onKeyDown={handleEnter}
      />
    </CrudFilterField>
  );

  const emailField = (
    <CrudFilterField label="Email">
      <input
        type="search"
        value={draft.email}
        placeholder="Filtrar por email"
        autoComplete="off"
        onChange={(event) => onDraftChange({ email: event.target.value })}
        onKeyDown={handleEnter}
      />
    </CrudFilterField>
  );

  const cpfField = (
    <CrudFilterField label="CPF">
      <input
        type="search"
        value={draft.cpf}
        placeholder="Filtrar por CPF"
        autoComplete="off"
        inputMode="numeric"
        maxLength={11}
        onChange={(event) => onDraftChange({ cpf: event.target.value })}
        onKeyDown={handleEnter}
      />
    </CrudFilterField>
  );

  const phoneField = (
    <CrudFilterField label="Telefone">
      <input
        type="search"
        value={draft.phone}
        placeholder="Filtrar por telefone"
        autoComplete="off"
        onChange={(event) => onDraftChange({ phone: event.target.value })}
        onKeyDown={handleEnter}
      />
    </CrudFilterField>
  );

  return (
    <form className={`${formClassName} elemento`} onSubmit={handleSubmit} data-maint-id="cfilt1">
      <span className="maint-tag">cfilt1</span>
      {twoRowLayout ? (
        <>
          <div className="crud-composite-filter-row crud-composite-filter-row-primary">
            {nameField}
            {emailField}
          </div>
          <div className="crud-composite-filter-row crud-composite-filter-row-secondary">
            {phoneField}
            {cpfField}
          </div>
        </>
      ) : (
        <div className="crud-composite-filter-row">
          {nameField}
          {emailField}
          {cpfField}
          {phoneField}
        </div>
      )}
      <div className="crud-composite-filter-actions row">
        <button className="btn btn-sm btn-primary" type="submit">
          Buscar
        </button>
        {hasDraft && (
          <button className="btn btn-sm btn-ghost" type="button" onClick={onClear}>
            Limpar
          </button>
        )}
        <span className="muted small">Tab navega entre campos; Enter aplica a busca.</span>
      </div>
    </form>
  );
}

export function matchesCompositeFilter(
  values: CompositeFilterValues,
  contact: { name: string; email: string; cpf: string; phone: string },
): boolean {
  const nameQuery = values.name.trim().toLowerCase();
  const emailQuery = values.email.trim().toLowerCase();
  const cpfQuery = values.cpf.replace(/\D/g, '');
  const phoneQuery = values.phone.replace(/\D/g, '');

  if (nameQuery && !contact.name.toLowerCase().includes(nameQuery)) return false;
  if (emailQuery && !(contact.email ?? '').toLowerCase().includes(emailQuery)) return false;
  if (cpfQuery && !(contact.cpf ?? '').replace(/\D/g, '').includes(cpfQuery)) return false;
  if (phoneQuery && !contact.phone.replace(/\D/g, '').includes(phoneQuery)) return false;

  return true;
}
