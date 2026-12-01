import type { RegisterResult } from '@/domain/registration';

/** Datos que se guardan, ya validados y normalizados (contracts/registration-gateway.md). */
export type NewAccount = { fullName: string; email: string; password: string };

/** Puerto de registro (contracts/registration-gateway.md). */
export interface RegistrationGateway {
  register(account: NewAccount): Promise<RegisterResult>;
}
