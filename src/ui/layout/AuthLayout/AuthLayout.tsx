import type { ReactNode } from 'react';
import styles from './AuthLayout.module.css';

type AuthLayoutProps = {
  /** Panel de marca configurado para la pantalla (BrandPanel). */
  brand: ReactNode;
  children: ReactNode;
};

/** Layout de dos paneles compartido por el login y el registro (research.md R9). */
export function AuthLayout({ brand, children }: AuthLayoutProps) {
  return (
    <div className={styles.screen}>
      {brand}
      <main className={styles.formPanel}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
