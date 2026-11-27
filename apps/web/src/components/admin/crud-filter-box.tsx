import type { ReactNode, SelectHTMLAttributes } from 'react';
import { selectWidthStyle } from '../../lib/select-fit-width';

type CrudFilterBoxProps = {
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function CrudFilterBox({ title = 'Filtros', children, footer }: CrudFilterBoxProps) {
  return (
    <div className="crud-filter-box elemento" data-maint-id="qfilt1">
      <span className="maint-tag">qfilt1</span>
      <p className="crud-filter-title">{title}</p>
      <div className="crud-filter-grid">{children}</div>
      {footer}
    </div>
  );
}

type CrudFilterFieldProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function CrudFilterField({ label, children, className }: CrudFilterFieldProps) {
  return (
    <label className={`crud-filter-field ${className ?? ''}`.trim()}>
      <span>{label}</span>
      {children}
    </label>
  );
}

type FitWidthSelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  optionLabels: string[];
  extraChars?: number;
};

export function FitWidthSelect({ optionLabels, extraChars, style, ...rest }: FitWidthSelectProps) {
  return <select {...rest} style={{ ...selectWidthStyle(optionLabels, extraChars ?? 2), ...style }} />;
}
