import type { SecurityEvent } from '@/domain/securityEvents';

/** Puerto de eventos de seguridad (contracts/security-events.md; Constitución 5.5 y 8.7). */
export interface SecurityEventLogger {
  record(event: SecurityEvent): void;
}
