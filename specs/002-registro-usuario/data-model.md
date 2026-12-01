# Data Model: Pantalla de Registro de KynWallet

**Feature**: `002-registro-usuario` | **Date**: 2026-12-01

No hay persistencia: todos los datos viven en memoria durante la sesión de la pestaña. Las
entidades de `001-login-billetera` (`DemoAccount`, `LoginCredentials`, `AuthResult`,
`LoginFormState`) se mantienen; aquí solo se describe lo nuevo o lo que cambia.

## RegistrationData (dominio, valor)

Datos que la persona ingresa en el formulario.

| Campo | Tipo | Reglas (FR) | Mensaje si falla |
|---|---|---|---|
| `fullName` | string | Obligatorio; de 2 a 80 caracteres tras recortar; solo letras (con tildes y eñes), espacios, apóstrofes y guiones entre palabras (FR-004, research R4) | "Ingresa tu nombre completo" / "Ingresa un nombre válido" / "El nombre no puede superar 80 caracteres" |
| `email` | string | Reglas de `001`: obligatorio, formato válido, máximo 254, sin distinguir mayúsculas y sin espacios periféricos (FR-005) | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| `password` | string | Reglas de `001`: obligatoria, de 8 a 128 caracteres, sin recortar (FR-006) | "Ingresa tu contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| `confirmPassword` | string | Obligatoria; igual a `password` carácter por carácter (FR-007) | "Confirma tu contraseña" / "Las contraseñas no coinciden" |
| `acceptedTerms` | boolean | Debe ser `true` (FR-008) | "Debes aceptar los términos y condiciones" |

`validateRegistration(data)` devuelve `RegistrationErrors = Partial<Record<keyof
RegistrationData, string>>`, que queda vacío cuando todo es válido. Cuando un campo incumple
varias reglas se informa solo la primera, en el orden de la tabla.

**Normalización antes de guardar** (caso de uso `register`): `email` → `normalizeEmail` (recorta
y pasa a minúsculas); `fullName` → recorta. Las contraseñas no se modifican.

## RegisterResult (dominio, unión discriminada)

| `kind` | Datos | Cuándo |
|---|---|---|
| `success` | `displayName: string` | La cuenta se agregó al almacén |
| `email-taken` | — | El correo normalizado ya existe (de demo o registrado en la sesión) (FR-013) |
| `invalid` | — | El caso de uso rechazó datos que no cumplen `validateRegistration`; en la UI no debería ocurrir (research R5) |
| `unavailable` | — | Configuración de demo inválida o error inesperado (FR-024) |

## DemoAccount (dominio, sin cambios de forma)

Se reutiliza tal cual: `{ email, password, displayName }`. Una cuenta registrada se convierte en
un `DemoAccount` con `displayName = fullName` normalizado y se agrega al almacén.

## DemoAccountStore (infraestructura)

Almacén único en memoria que comparten login y registro (research R3).

| Operación | Comportamiento |
|---|---|
| `constructor(initial: DemoAccount[] \| null)` | `null` = configuración inválida: el almacén queda no disponible |
| `isAvailable(): boolean` | `false` si se creó con `null` |
| `findByEmail(email): DemoAccount \| undefined` | Compara con `normalizeEmail` |
| `add(account): void` | Agrega la cuenta. Lanza un error si el correo ya existe; los adaptadores lo evitan comprobando antes con `findByEmail` |

**Invariante**: no hay dos cuentas con el mismo correo normalizado (SC-004).

## RegisterFormState (UI, máquina de estados)

Estado del reducer `registerReducer`, con el mismo patrón que `LoginFormState`.

| Campo | Tipo | Notas |
|---|---|---|
| `status` | `'editing' \| 'submitting' \| 'error'` | No hay estado de éxito: al registrarse se navega a `/login` |
| `values` | `{ fullName, email, password, confirmPassword: string; acceptedTerms: boolean }` | — |
| `touched` | `Record<campo, boolean>` | Un error solo se muestra si el campo fue tocado (al salir del campo o al enviar) |
| `fieldErrors` | `RegistrationErrors` | Se recalculan al cambiar un valor; incluye volver a evaluar `confirmPassword` cuando cambia `password` (US3-5) |
| `submitError` | `'email-taken' \| 'unavailable' \| null` | Mensaje global del intento rechazado |
| `notice` | `string \| null` | "Próximamente" (Google o Apple) |

**Transiciones**:

```text
editing --submit (con errores)--> editing        (todos los campos se marcan como tocados)
editing --submit (válido)-------> submitting
submitting --submit-------------> submitting     (se ignora: un solo intento)
submitting --result success-----> [navega a /login con el mensaje de éxito]
submitting --result email-taken-> error          (contraseñas vacías; foco en el correo)
submitting --result unavailable-> error          (contraseñas vacías)
submitting --result invalid-----> editing        (se vuelve a validar y se muestran los errores)
error --change------------------> editing        (submitError = null)
cualquiera --showNotice---------> mismo estado con notice
```

## Estado de la aplicación (UI, `App`)

| Campo | Tipo | Notas |
|---|---|---|
| `route` | `'/login' \| '/registro'` | Lo da `useRoute`; cualquier otra ruta se normaliza a `/login` |
| `successMessage` | `string \| null` | Se asigna al registrarse y se limpia al salir de `/login`. No sobrevive a la recarga (FR-011b) |

## LoginFormState (UI, cambio menor)

Se agrega `successMessage: string \| null`, que se inicializa con la prop recibida de `App`. Las
acciones `change` y `submit` lo ponen en `null` (US1-3). `logout` vuelve al estado inicial sin
mensaje.

## SecurityEvent (dominio, valor)

Evento estructurado que registran los casos de uso `register` y `authenticate` (FR-016a,
research R12).

| Campo | Tipo | Reglas |
|---|---|---|
| `type` | `'login_succeeded' \| 'login_failed' \| 'registration_succeeded' \| 'registration_rejected'` | Obligatorio |
| `reason` | `'invalid-credentials' \| 'unavailable' \| 'email-taken' \| 'invalid'` | Obligatorio en `login_failed` (`invalid-credentials` o `unavailable`) y en `registration_rejected` (`email-taken`, `invalid` o `unavailable`); ausente en los tipos `_succeeded` |
| `occurredAt` | string ISO 8601 | Obligatorio; lo asigna el caso de uso con un reloj inyectable para las pruebas |

**Invariante**: un evento NO DEBE contener ningún otro campo. En particular, nunca lleva nombre,
correo, contraseña ni `displayName` (Constitución 5.4 y 5.5).
