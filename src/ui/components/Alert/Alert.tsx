import type { ReactNode } from 'react';
import styles from './Alert.module.css';

type AlertProps = {
  tone: 'error' | 'info';
  children: ReactNode;
  /** Permite referenciar el mensaje desde un campo (aria-describedby). */
  id?: string;
};

/** Mensaje global anunciado por tecnologías de asistencia (FR-015). */
export function Alert({ tone, children, id }: AlertProps) {
  return (
    <div
      id={id}
      role={tone === 'error' ? 'alert' : 'status'}
      className={`${styles.alert} ${styles[tone]}`}
    >
      {children}
    </div>
  );
}
