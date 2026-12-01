import type { SecurityEvent } from '@/domain/securityEvents';
import { InMemorySecurityEventLogger } from './InMemorySecurityEventLogger';

const at = '2026-12-01T10:00:00.000Z';

describe('InMemorySecurityEventLogger (contracts/security-events.md)', () => {
  it('FR-016a: record guarda los eventos y events() los devuelve en orden de llegada', () => {
    const logger = new InMemorySecurityEventLogger();
    logger.record({ type: 'login_succeeded', occurredAt: at });
    logger.record({ type: 'registration_rejected', reason: 'email-taken', occurredAt: at });
    expect(logger.events()).toEqual([
      { type: 'login_succeeded', occurredAt: at },
      { type: 'registration_rejected', reason: 'email-taken', occurredAt: at },
    ]);
  });

  it('FR-016a: guarda una copia: modificar el evento original no altera el registro', () => {
    const logger = new InMemorySecurityEventLogger();
    const event: SecurityEvent = { type: 'login_succeeded', occurredAt: at };
    logger.record(event);
    event.occurredAt = 'cambiado';
    expect(logger.events()[0]?.occurredAt).toBe(at);
  });

  it('FR-016a: events() devuelve una copia que no altera el logger', () => {
    const logger = new InMemorySecurityEventLogger();
    logger.record({ type: 'login_succeeded', occurredAt: at });
    const copy = logger.events() as SecurityEvent[];
    copy.pop();
    expect(logger.events()).toHaveLength(1);
  });

  it('FR-016a (8.7): countBy cuenta los eventos de un tipo (métrica)', () => {
    const logger = new InMemorySecurityEventLogger();
    logger.record({ type: 'login_failed', reason: 'invalid-credentials', occurredAt: at });
    logger.record({ type: 'login_failed', reason: 'unavailable', occurredAt: at });
    logger.record({ type: 'registration_succeeded', occurredAt: at });
    expect(logger.countBy('login_failed')).toBe(2);
    expect(logger.countBy('registration_succeeded')).toBe(1);
    expect(logger.countBy('login_succeeded')).toBe(0);
  });
});
