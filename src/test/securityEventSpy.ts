import type { SecurityEventLogger } from '@/application/ports/SecurityEventLogger';
import type { SecurityEvent } from '@/domain/securityEvents';

/** Logger falso para pruebas de la capa de aplicación (sin depender de infraestructura). */
export function createSecurityEventSpy() {
  const events: SecurityEvent[] = [];
  const logger: SecurityEventLogger = { record: (event) => void events.push({ ...event }) };
  return { logger, events };
}
