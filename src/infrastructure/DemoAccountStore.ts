import type { DemoAccount } from '@/domain/auth';
import { normalizeEmail } from '@/domain/validation';

/**
 * Almacén en memoria compartido por el login y el registro (research.md R3).
 * `null` representa una configuración de demo inválida: el almacén queda no disponible.
 * Invariante: no hay dos cuentas con el mismo correo normalizado (SC-004).
 */
export class DemoAccountStore {
  private readonly accounts: DemoAccount[] | null;

  constructor(initial: readonly DemoAccount[] | null) {
    this.accounts = initial ? [...initial] : null;
  }

  isAvailable(): boolean {
    return this.accounts !== null;
  }

  findByEmail(email: string): DemoAccount | undefined {
    const normalized = normalizeEmail(email);
    return this.accounts?.find((account) => normalizeEmail(account.email) === normalized);
  }

  add(account: DemoAccount): void {
    if (!this.accounts) throw new Error('Almacén de cuentas no disponible');
    if (this.findByEmail(account.email)) throw new Error('Correo ya registrado');
    this.accounts.push({ ...account });
  }
}
