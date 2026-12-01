import type { AuthResult, LoginCredentials } from '@/domain/auth';
import { normalizeEmail } from '@/domain/validation';
import type { AuthGateway } from './ports/AuthGateway';
import type { SecurityEventLogger } from './ports/SecurityEventLogger';
import { recordSafely } from './recordSafely';

export type Authenticate = (credentials: LoginCredentials) => Promise<AuthResult>;

/**
 * Caso de uso: inicia sesión delegando en el puerto de autenticación y registra el resultado
 * como evento de seguridad (002 FR-016a, contracts/security-events.md E1, E2).
 */
export function createAuthenticate(
  gateway: AuthGateway,
  logger: SecurityEventLogger,
  now: () => Date = () => new Date(),
): Authenticate {
  return async ({ email, password }) => {
    let result: AuthResult;
    try {
      result = await gateway.authenticate({ email: normalizeEmail(email), password });
    } catch {
      result = { kind: 'unavailable' };
    }
    const occurredAt = now().toISOString();
    recordSafely(
      logger,
      result.kind === 'success'
        ? { type: 'login_succeeded', occurredAt }
        : { type: 'login_failed', reason: result.kind, occurredAt },
    );
    return result;
  };
}
