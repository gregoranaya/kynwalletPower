# Contract: RegistrationGateway (puerto de registro) y almacén compartido

Interfaz entre la capa de aplicación y la infraestructura para crear cuentas (Constitución 2.4,
2.5, 3.4). Sigue el mismo patrón que `AuthGateway` de `001-login-billetera`: la UI recibe el caso
de uso `register` por inyección desde `src/main.tsx` y nunca conoce el adaptador.

```ts
// src/domain/registration.ts
export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};
export type RegisterResult =
  | { kind: 'success'; displayName: string }
  | { kind: 'email-taken' }
  | { kind: 'invalid' }
  | { kind: 'unavailable' };

// src/application/ports/RegistrationGateway.ts
export type NewAccount = { fullName: string; email: string; password: string };
export interface RegistrationGateway {
  register(account: NewAccount): Promise<RegisterResult>;
}

// src/application/register.ts
export type Register = (data: RegistrationData) => Promise<RegisterResult>;
export function createRegister(
  gateway: RegistrationGateway,
  logger: SecurityEventLogger, // contracts/security-events.md
  now?: () => Date,
): Register;
```

El puerto recibe `NewAccount`: solo lo que se guarda, ya validado y normalizado. La confirmación
y la aceptación de términos se resuelven en el caso de uso.

## Caso de uso `register`

| # | Dado | Resultado |
|---|---|---|
| U1 | Datos que incumplen `validateRegistration` | `invalid`; NO DEBE llamar al gateway |
| U2 | Datos válidos | Llama al gateway una vez con `email` normalizado y `fullName` recortado; devuelve lo que responda el gateway |
| U3 | El gateway lanza una excepción | `unavailable`; la promesa NO DEBE rechazarse |
| U4 | Cualquier resultado, incluido U1 | Registra un evento según contracts/security-events.md (E3, E4) |

## Comportamiento obligatorio de toda implementación del puerto

| # | Dado | Resultado |
|---|---|---|
| C1 | Correo que no existe en el almacén | Agrega la cuenta y devuelve `success` con `displayName = fullName` |
| C2 | Correo que ya existe (de demo o registrado en la sesión), sin distinguir mayúsculas ni espacios | `email-taken`; NO DEBE modificar el almacén ni revelar datos de la cuenta existente |
| C3 | Almacén no disponible (configuración inválida) | `unavailable` |
| C4 | Cualquier excepción interna | `unavailable`; la promesa NO DEBE rechazarse |
| C5 | Cualquier caso | NO DEBE registrar la contraseña ni incluirla en el resultado |
| C6 | Tras C1 | `AuthGateway.authenticate` con ese correo y contraseña devuelve `success` (FR-011a) |

## Implementación de la demostración

```ts
new DemoAccountStore(initial: DemoAccount[] | null)
new InMemoryRegistrationGateway(store: DemoAccountStore, options?: { delayMs?: number })
new InMemoryAuthGateway(store: DemoAccountStore, options?: { delayMs?: number }) // cambia la firma
```

- `delayMs` vale 1000 por defecto (FR-012); las pruebas usan 0 o temporizadores falsos.
- `main.tsx` crea **una sola** instancia de `DemoAccountStore` y la pasa a ambos adaptadores.
- `InMemoryAuthGateway` cumple sin cambios el contrato C1–C6 de `001` (`auth-gateway.md`).
  Antes `accounts === null` producía `unavailable`; ahora lo produce `store.isAvailable() ===
  false`.
- La configuración `VITE_DEMO_USERS` y `loadDemoAccounts` no cambian, salvo que
  `DISPLAY_NAME_MAX_LENGTH` se importa del dominio.
