# Contract: SecurityEventLogger (eventos de seguridad)

Puerto de observabilidad que usan los casos de uso `register` y `authenticate` (FR-016a;
Constitución 5.5 y 8.7; research R12). Forma del evento en
[data-model.md](../data-model.md#securityevent-dominio-valor).

```ts
// src/domain/securityEvents.ts
export type SecurityEvent =
  | { type: 'login_succeeded'; occurredAt: string }
  | { type: 'login_failed'; reason: 'invalid-credentials' | 'unavailable'; occurredAt: string }
  | { type: 'registration_succeeded'; occurredAt: string }
  | {
      type: 'registration_rejected';
      reason: 'email-taken' | 'invalid' | 'unavailable';
      occurredAt: string;
    };

// src/application/ports/SecurityEventLogger.ts
export interface SecurityEventLogger {
  record(event: SecurityEvent): void;
}

// Firmas de los casos de uso (cambia la de `001`)
createAuthenticate(gateway: AuthGateway, logger: SecurityEventLogger, now?: () => Date)
createRegister(gateway: RegistrationGateway, logger: SecurityEventLogger, now?: () => Date)
```

## Eventos que registra cada caso de uso

| # | Caso de uso y resultado | Evento |
|---|---|---|
| E1 | `authenticate` → `success` | `login_succeeded` |
| E2 | `authenticate` → `invalid-credentials` o `unavailable` (incluida una excepción) | `login_failed` con ese `reason` |
| E3 | `register` → `success` | `registration_succeeded` |
| E4 | `register` → `email-taken`, `invalid` o `unavailable` (incluida una excepción) | `registration_rejected` con ese `reason` |
| E5 | Cualquier caso | Exactamente un evento por llamada, con `occurredAt` de `now()` |
| E6 | Cualquier caso | El evento NO DEBE contener nombre, correo, contraseña ni `displayName` |
| E7 | El logger lanza una excepción | El caso de uso devuelve su resultado normal; un fallo del logger no cambia la respuesta a la persona |

## Implementación de la demostración: `InMemorySecurityEventLogger`

| Operación | Comportamiento |
|---|---|
| `record(event)` | Guarda una copia del evento |
| `events(): readonly SecurityEvent[]` | Copia de los eventos en orden de llegada |
| `countBy(type): number` | Métrica: cantidad de eventos de ese tipo |

Los eventos viven en memoria y se pierden al recargar, como las cuentas registradas.
