/** Evento de seguridad estructurado, sin datos personales (data-model.md, SecurityEvent). */
export type SecurityEvent =
  | { type: 'login_succeeded'; occurredAt: string }
  | { type: 'login_failed'; reason: 'invalid-credentials' | 'unavailable'; occurredAt: string }
  | { type: 'registration_succeeded'; occurredAt: string }
  | {
      type: 'registration_rejected';
      reason: 'email-taken' | 'invalid' | 'unavailable';
      occurredAt: string;
    };

export type SecurityEventType = SecurityEvent['type'];
