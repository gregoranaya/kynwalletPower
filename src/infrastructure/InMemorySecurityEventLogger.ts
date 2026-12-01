import type { SecurityEventLogger } from '@/application/ports/SecurityEventLogger';
import type { SecurityEvent, SecurityEventType } from '@/domain/securityEvents';

/**
 * Registro de eventos de seguridad en memoria (contracts/security-events.md, research.md R12).
 * Sustituible por un adaptador que envíe los eventos a un colector cuando exista backend.
 */
export class InMemorySecurityEventLogger implements SecurityEventLogger {
  private readonly log: SecurityEvent[] = [];

  record(event: SecurityEvent): void {
    this.log.push({ ...event });
  }

  events(): readonly SecurityEvent[] {
    return this.log.map((event) => ({ ...event }));
  }

  /** Métrica: cantidad de eventos de un tipo (Constitución 8.7). */
  countBy(type: SecurityEventType): number {
    return this.log.filter((event) => event.type === type).length;
  }
}
