import type { NewAccount, RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type { RegisterResult } from '@/domain/registration';
import type { DemoAccountStore } from './DemoAccountStore';

const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Registro simulado sobre el almacén compartido (contracts/registration-gateway.md, R6). */
export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly store: DemoAccountStore;
  private readonly delayMs: number;

  constructor(store: DemoAccountStore, options: { delayMs?: number } = {}) {
    this.store = store;
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async register(account: NewAccount): Promise<RegisterResult> {
    await wait(this.delayMs);
    try {
      if (!this.store.isAvailable()) return { kind: 'unavailable' };
      // C2: el duplicado no modifica el almacén ni revela datos de la cuenta existente.
      if (this.store.findByEmail(account.email)) return { kind: 'email-taken' };
      this.store.add({
        email: account.email,
        password: account.password,
        displayName: account.fullName,
      });
      return { kind: 'success', displayName: account.fullName };
    } catch {
      return { kind: 'unavailable' };
    }
  }
}
