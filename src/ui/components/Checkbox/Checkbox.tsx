import { useId, type ReactNode, type Ref } from 'react';
import styles from './Checkbox.module.css';

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Mensaje de error bajo la casilla (002 FR-008). */
  error?: string;
  ref?: Ref<HTMLInputElement>;
  /** Nombre accesible cuando la etiqueta visible es parcial (research.md R8). */
  ariaLabel?: string;
  onBlur?: () => void;
  /** Contenido interactivo junto a la etiqueta, fuera del <label> (p. ej. un enlace). */
  children?: ReactNode;
};

export function Checkbox({
  label,
  checked,
  onChange,
  error,
  ref,
  ariaLabel,
  onBlur,
  children,
}: CheckboxProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <div className={styles.wrapper}>
        <input
          id={id}
          ref={ref}
          type="checkbox"
          className={[styles.box, error && styles.invalid].filter(Boolean).join(' ')}
          checked={checked}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.checked)}
          onBlur={onBlur}
        />
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {children}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
