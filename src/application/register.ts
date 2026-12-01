import type { RegisterResult, RegistrationData } from '@/domain/registration';
import { normalizeEmail, validateRegistration } from '@/domain/validation';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import type { SecurityEventLogger } from './ports/SecurityEventLogger';
import { recordSafely } from './recordSafely';

export type Register = (data: RegistrationData) => Promise<RegisterResult>;

/**
 * Caso de uso: valida en el límite (research.md R5), normaliza, delega en el puerto de registro
 * y registra el resultado como evento de seguridad (contracts/security-events.md).
 */
export function createRegister(
  gateway: RegistrationGateway,
  logger: SecurityEventLogger,
  now: () => Date = () => new Date(),
): Register {
  return async (data) => {
    let result: RegisterResult;
    if (Object.keys(validateRegistration(data)).length > 0) {
      result = { kind: 'invalid' };
    } else {
      try {
        result = await gateway.register({
          fullName: data.fullName.trim(),
          email: normalizeEmail(data.email),
          password: data.password,
        });
      } catch {
        result = { kind: 'unavailable' };
      }
    }
    const occurredAt = now().toISOString();
    recordSafely(
      logger,
      result.kind === 'success'
        ? { type: 'registration_succeeded', occurredAt }
        : { type: 'registration_rejected', reason: result.kind, occurredAt },
    );
    return result;
  };
}
