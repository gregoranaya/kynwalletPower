import type { SecurityEvent } from '@/domain/securityEvents';
import type { SecurityEventLogger } from './ports/SecurityEventLogger';

/**
 * Registra un evento sin que un fallo del logger cambie la respuesta a la persona
 * (contracts/security-events.md E7).
 */
export function recordSafely(logger: SecurityEventLogger, event: SecurityEvent): void {
  try {
    logger.record(event);
  } catch {
    // El fallo del registro no se propaga: la respuesta del caso de uso no depende de él.
  }
}
