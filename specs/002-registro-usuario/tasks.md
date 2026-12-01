---

description: "Task list for 002-registro-usuario"
---

# Tasks: Pantalla de Registro de KynWallet

**Input**: Design documents from `/specs/002-registro-usuario/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-registro.md,
contracts/routing.md, contracts/registration-gateway.md, quickstart.md

**Tests**: OBLIGATORIAS. La Constitución (Principio I, TDD) exige escribir las pruebas antes
del código y verlas fallar. En cada historia, las tareas de prueba van antes que las de
implementación.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6, según spec.md)
- Rutas relativas a la raíz del repositorio. Las pruebas viven junto al código (`*.test.ts(x)`).
- Trazabilidad (Constitución 9.2): cada `it(...)` DEBE empezar con el ID del escenario, requisito
  o regla de contrato que verifica, p. ej. `it('US2-1: rechaza correo duplicado…')`,
  `it('C2: …')`, `it('M5: …')`.
- Las pruebas de UI consultan por rol y nombre accesible exactamente como en
  contracts/ui-registro.md.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar que el proyecto de `001` está sano antes de tocarlo

- [X] T001 Ejecutar `npm install` y `npm run verify` en la raíz del repositorio y confirmar que todo pasa antes de cualquier cambio (línea base de `001-login-billetera`); si algo falla, detenerse y reportarlo

- [X] T002 Confirmar que cada excepción de la sección "Excepciones a la Constitución" de `specs/002-registro-usuario/plan.md` tiene aprobador, fecha de aprobación y vencimiento registrados (Constitución 9.1); si alguna sigue **PENDIENTE**, detenerse y pedir la aprobación antes de pasar a la Phase 2

**Checkpoint**: `npm run verify` en verde sobre el código de `001` y excepciones aprobadas

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Dominio del registro, almacén compartido, enrutado y layout común que todas las
historias usan

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Dominio

- [X] T003 [P] Crear `src/domain/registration.ts` con los tipos `RegistrationData` y `RegisterResult` exactamente como en contracts/registration-gateway.md (data-model.md `RegistrationData.fullName`, `RegistrationData.email`, `RegistrationData.password`, `RegistrationData.confirmPassword`, `RegistrationData.acceptedTerms`; `RegisterResult.kind` con `success` + `displayName`, `email-taken`, `invalid`, `unavailable`)
- [X] T004 [P] Agregar a `src/domain/messages.ts` los textos del registro (fuente única): `FULL_NAME_REQUIRED: 'Ingresa tu nombre completo'`, `FULL_NAME_INVALID: 'Ingresa un nombre válido'`, `FULL_NAME_TOO_LONG: 'El nombre no puede superar 80 caracteres'`, `CONFIRM_PASSWORD_REQUIRED: 'Confirma tu contraseña'`, `PASSWORDS_DO_NOT_MATCH: 'Las contraseñas no coinciden'`, `TERMS_REQUIRED: 'Debes aceptar los términos y condiciones'`, `EMAIL_TAKEN: 'Ya existe una cuenta con este correo'`, `REGISTRATION_UNAVAILABLE: 'Servicio de registro no disponible. Intenta más tarde.'`, `REGISTRATION_SUCCESS: 'Tu cuenta fue creada. Inicia sesión para continuar.'`, `COMING_SOON: 'Próximamente'` y `TERMS_TEXT` (2–3 párrafos de ejemplo que digan explícitamente que es un texto de demostración) (research.md R7, R10)
- [X] T005 Escribir las pruebas (que deben fallar) de `validateRegistration` en `src/domain/validation.test.ts`, agregando un `describe` nuevo sin tocar los casos existentes: nombre vacío o solo espacios → requerido; 1 carácter → inválido; 81 caracteres → demasiado largo; "María José Núñez-O'Brien" y "Ana" válidos; dígitos, símbolos y separadores dobles ("Ana  Pérez", "Ana--Pérez") inválidos; correo y contraseña con los mismos mensajes que `validateCredentials`; confirmación vacía → requerida; confirmación distinta (incluido un espacio final) → no coinciden; `acceptedTerms: false` → términos requeridos; datos válidos → `{}`; un solo mensaje por campo en el orden de data-model.md
- [X] T006 Implementar en `src/domain/validation.ts` hasta pasar T005: exportar `validateEmail` y `validatePassword`; mover aquí `DISPLAY_NAME_MAX_LENGTH = 80` y agregar `FULL_NAME_MIN_LENGTH = 2`; agregar `RegistrationErrors` y `validateRegistration(data)` según data-model.md `RegistrationData.fullName` (patrón de research.md R4 con bandera `u`), `RegistrationData.email`, `RegistrationData.password`, `RegistrationData.confirmPassword` y `RegistrationData.acceptedTerms`
- [X] T007 Actualizar `src/infrastructure/loadDemoAccounts.ts` para importar `DISPLAY_NAME_MAX_LENGTH` desde `@/domain/validation` en lugar de su constante local; `src/infrastructure/loadDemoAccounts.test.ts` debe seguir pasando sin cambios

### Almacén compartido y adaptador de login

- [X] T008 [P] Escribir las pruebas (que deben fallar) de `DemoAccountStore` en `src/infrastructure/DemoAccountStore.test.ts` según data-model.md `DemoAccountStore`: `isAvailable()` es `false` con `null` y `true` con un arreglo; `findByEmail` ignora mayúsculas y espacios periféricos; `add` agrega y luego `findByEmail` la encuentra; `add` con un correo existente lanza un error (invariante SC-004)
- [X] T009 Implementar `src/infrastructure/DemoAccountStore.ts` hasta pasar T008 (copia defensiva del arreglo inicial; comparación con `normalizeEmail`)
- [X] T010 Actualizar `src/infrastructure/InMemoryAuthGateway.test.ts` para construir el adaptador con `new DemoAccountStore(...)` en lugar de un arreglo, manteniendo C1–C6 de `specs/001-login-billetera/contracts/auth-gateway.md`, y agregar `C4: almacén no disponible → unavailable` (deben fallar hasta T011)
- [X] T011 Cambiar `src/infrastructure/InMemoryAuthGateway.ts` para recibir `DemoAccountStore` (firma en contracts/registration-gateway.md) y buscar con `store.findByEmail` hasta pasar T010
- [X] T012 Actualizar `src/main.tsx`: crear **una** instancia de `DemoAccountStore` a partir de `loadDemoAccounts(import.meta.env.VITE_DEMO_USERS)` e inyectarla en `InMemoryAuthGateway`; comprobar con `npm run typecheck` y `npm test` que el login sigue funcionando

### Enrutado

- [X] T013 [P] Escribir las pruebas (que deben fallar) de `useRoute` en `src/ui/routing/useRoute.test.ts` (con `renderHook` y `window.history`) según contracts/routing.md N1–N4: carga en `/registro`; ruta desconocida y `/` → `replaceState` a `/login` sin aumentar `history.length`; `navigate('/registro')` hace `pushState`; un `popstate` actualiza la ruta; el listener se elimina al desmontar (data-model.md estado de la aplicación `route`)
- [X] T014 Implementar `src/ui/routing/useRoute.ts` hasta pasar T013 (data-model.md estado de la aplicación `route`: tipo `Route = '/login' | '/registro'`, rutas desconocidas normalizadas a `/login`; sin dependencias nuevas, research.md R1)

### Layout, panel de marca, casilla y soporte de pruebas

- [X] T015 [P] Escribir las pruebas (que deben fallar) de `BrandPanel` en `src/ui/layout/BrandPanel/BrandPanel.test.tsx`: muestra `title` y `subtitle` recibidos por props (con saltos de línea del diseño), mantiene el logo "KynWallet" y la tarjeta con `aria-hidden="true"`; con `hideOnMobile` aplica la clase que oculta el panel por debajo de 960 px; sin violaciones de `axe`
- [X] T016 Generalizar `src/ui/layout/BrandPanel/BrandPanel.tsx` y `BrandPanel.module.css` hasta pasar T015: props `title: ReactNode`, `subtitle: string`, `hideOnMobile?: boolean`; regla `@media (max-width: 959px) { .hiddenOnMobile { display: none; } }` (research.md R9)
- [X] T017 Mover `src/ui/features/login/LoginScreen.tsx` y `LoginScreen.module.css` a `src/ui/layout/AuthLayout/AuthLayout.tsx` y `AuthLayout.module.css` con props `brand: ReactNode` y `children`; cuando el panel está oculto, la grilla de escritorio no cambia y en móvil el formulario ocupa todo el ancho; borrar `LoginScreen.*`
- [X] T018 Actualizar `src/App.tsx` para usar `AuthLayout` con `<BrandPanel title={<>Tu dinero,<br />sin fronteras.</>} subtitle="Envía, recibe y paga en segundos. Una billetera pensada para tu día a día." />` en el login; `src/App.test.tsx` debe seguir pasando sin cambios
- [X] T019 [P] Escribir las pruebas (que deben fallar) de las props nuevas de `Checkbox` en `src/ui/components/Checkbox/Checkbox.test.tsx`, sin cambiar los casos existentes: `error` se muestra bajo la casilla, vinculado con `aria-describedby`, y pone `aria-invalid="true"`; `ref` permite enfocar la casilla; `children` se renderiza fuera del `<label>`; `ariaLabel` fija el nombre accesible; sin violaciones de `axe` (research.md R8)
- [X] T020 Implementar en `src/ui/components/Checkbox/Checkbox.tsx` y `Checkbox.module.css` las props opcionales `error`, `ref`, `children` y `ariaLabel` hasta pasar T019; reutilizar el estilo de error de `TextField` (`--danger-600`)
- [X] T021 [P] En `src/test/setup.ts`, si `HTMLDialogElement.prototype.showModal` o `close` no existen en jsdom, agregar un stub que alterne el atributo `open` y dispare el evento `close` (research.md R7)
- [X] T022 [P] Crear `src/test/registerStub.ts`: caso de uso de registro falso con `vi.fn`, resultado configurable (`RegisterResult`) y `defer()` / `release()`, con el mismo patrón que `src/test/authStub.ts`

### Eventos de seguridad (FR-016a; Constitución 5.5 y 8.7)

- [X] T023 [P] Crear `src/domain/securityEvents.ts` con el tipo `SecurityEvent` exactamente como en contracts/security-events.md (data-model.md `SecurityEvent.type`, `SecurityEvent.reason` y `SecurityEvent.occurredAt`) y el puerto `src/application/ports/SecurityEventLogger.ts` con `record(event: SecurityEvent): void`
- [X] T024 [P] Escribir las pruebas (que deben fallar) de `InMemorySecurityEventLogger` en `src/infrastructure/InMemorySecurityEventLogger.test.ts` según contracts/security-events.md: `record` guarda una copia; `events()` devuelve una copia en orden de llegada (modificarla no altera el logger); `countBy(type)` cuenta por tipo
- [X] T025 Implementar `src/infrastructure/InMemorySecurityEventLogger.ts` hasta pasar T024
- [X] T026 Actualizar `src/application/authenticate.test.ts` (que deben fallar): construir el caso de uso con un `InMemorySecurityEventLogger` y un reloj fijo, mantener los casos existentes y agregar E1 (`login_succeeded`), E2 (`login_failed` con `invalid-credentials`, con `unavailable` y cuando el gateway lanza), E5 (un evento por llamada con `occurredAt` del reloj), E6 (el evento no contiene correo, contraseña ni `displayName`) y E7 (si el logger lanza, el resultado no cambia)
- [X] T027 Cambiar `src/application/authenticate.ts` a `createAuthenticate(gateway, logger, now = () => new Date())` hasta pasar T026 (envolver `logger.record` en `try/catch`, E7); en `src/main.tsx` crear **una** instancia de `InMemorySecurityEventLogger` e inyectarla; actualizar `src/test/authStub.ts` solo si cambia algún tipo

**Checkpoint**: `npm test` en verde; el login se ve y funciona igual que en `001` y registra sus eventos

---

## Phase 3: User Story 1 - Crear una cuenta con datos válidos (Priority: P1) 🎯 MVP

**Goal**: La persona completa el formulario, crea su cuenta, llega a `/login` con el mensaje de
éxito y puede iniciar sesión con la cuenta nueva.

**Independent Test**: quickstart.md escenarios 1 y 2: registrar "Ana Pérez" y luego iniciar
sesión con su correo (en mayúsculas y con espacios) y su contraseña.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T028 [P] [US1] Escribir las pruebas (que deben fallar) del caso de uso en `src/application/register.test.ts` según contracts/registration-gateway.md U1–U3: datos inválidos → `invalid` sin llamar al gateway; datos válidos → una llamada con `email` normalizado y `fullName` recortado, contraseña intacta y sin `confirmPassword` ni `acceptedTerms`; excepción del gateway → `unavailable` sin rechazar la promesa; con un `InMemorySecurityEventLogger` y un reloj fijo, el registro exitoso registra `registration_succeeded` (contracts/security-events.md E3, E5, E6) y un fallo del logger no cambia el resultado (E7)
- [X] T029 [P] [US1] Escribir las pruebas (que deben fallar) del adaptador en `src/infrastructure/InMemoryRegistrationGateway.test.ts` según contracts/registration-gateway.md C1, C3, C4, C5 y C6: correo nuevo → `success` con `displayName`; almacén no disponible → `unavailable`; excepción interna → `unavailable`; el resultado nunca incluye la contraseña; tras C1, `InMemoryAuthGateway` sobre el mismo almacén autentica la cuenta nueva; espera configurable con `delayMs`; con temporizadores falsos y el valor por defecto, la respuesta llega a los 1000 ms (FR-012) y antes de 2000 ms (SC-002)
- [X] T030 [P] [US1] Escribir las pruebas (que deben fallar) del reducer en `src/ui/features/registro/registerReducer.test.ts` para las transiciones de data-model.md `RegisterFormState.status` (`editing` → `submitting` con datos válidos; `submit` repetido en `submitting` se ignora), `RegisterFormState.values` (los cambios de texto y de `acceptedTerms` se guardan) y `RegisterFormState.touched` (`submit` marca todos los campos)
- [X] T031 [P] [US1] Escribir las pruebas (que deben fallar) de `RegisterForm` en `src/ui/features/registro/RegisterForm.test.tsx` usando `registerStub`: US1-1 completar los cuatro campos, marcar la casilla y presionar "Crear cuenta" llama al caso de uso con los datos y luego a `onRegistered`; US1-6 (parte de UI) se envía el correo tal como se escribió; US1-4 durante el envío el botón tiene `aria-busy="true"`, está deshabilitado, muestra "Creando cuenta…" y un segundo clic no vuelve a llamar al caso de uso; US1-5 Enter en el campo de confirmación envía el formulario; título "Crea tu cuenta", subtítulo, etiquetas y placeholders del contrato de UI; sin violaciones de `axe`
- [X] T032 [P] [US1] Escribir las pruebas (que deben fallar) del mensaje de éxito en `src/ui/features/login/LoginForm.test.tsx` y `src/ui/features/login/loginReducer.test.ts`, agregando casos sin tocar los existentes: con la prop `successMessage` se muestra con `role="status"`; US1-3 desaparece al editar un campo y al enviar; `logout` no lo vuelve a mostrar (data-model.md `LoginFormState.successMessage`)
- [X] T033 [US1] Escribir las pruebas de integración (que deben fallar) en `src/App.test.tsx` con un `DemoAccountStore` real y adaptadores con `delayMs: 0`: en `/registro`, registrar "Ana Pérez" lleva a `/login` (`window.location.pathname`) con "Tu cuenta fue creada. Inicia sesión para continuar." y el foco en "Correo electrónico" (N6, M1, M2); US1-2 iniciar sesión con `" ANA.PEREZ@example.test "` y la contraseña muestra la bienvenida con "Ana Pérez" (FR-011a); M5 al volver a montar `App` en `/login` no hay mensaje de éxito

### Implementation for User Story 1

- [X] T034 [P] [US1] Crear el puerto `src/application/ports/RegistrationGateway.ts` con `NewAccount` y `register(account): Promise<RegisterResult>` (contracts/registration-gateway.md)
- [X] T035 [US1] Implementar `src/application/register.ts` (`createRegister(gateway, logger, now = () => new Date())` y el tipo `Register`, firma en contracts/registration-gateway.md) hasta pasar T028: valida, normaliza, delega y registra `registration_succeeded` con `logger.record` envuelto en `try/catch` (research.md R5, R12)
- [X] T036 [US1] Implementar `src/infrastructure/InMemoryRegistrationGateway.ts` hasta pasar T029: recibe `DemoAccountStore` y `{ delayMs = 1000 }`, espera, comprueba disponibilidad, agrega `{ email, password, displayName: fullName }` y responde `success`; todo envuelto en `try/catch` → `unavailable` (research.md R6)
- [X] T037 [US1] Implementar `src/ui/features/registro/registerReducer.ts` hasta pasar T030, con el estado y las acciones de data-model.md `RegisterFormState` (`status`, `values`, `touched`, `fieldErrors`, `submitError`, `notice`); la acción `result` con `success` no cambia de estado (la navegación la hace la vista); `submit` no pasa a `submitting` si `validateRegistration` devuelve errores (FR-010)
- [X] T038 [US1] Implementar `src/ui/features/registro/useRegisterForm.ts` (mismo patrón que `useLoginForm`: `inFlight` con `useRef` contra envíos dobles, `mounted` para no despachar tras desmontar) que expone `state`, `change`, `toggleTerms`, `blur`, `submit` y `showNotice`, y llama a `onRegistered()` cuando el resultado es `success`
- [X] T039 [US1] Implementar `src/ui/features/registro/RegisterForm.tsx` y `RegisterForm.module.css` hasta pasar T031, según contracts/ui-registro.md: `TextField` "Nombre completo" (`autocomplete=name`), `TextField` "Correo electrónico" (`type=email`, `autocomplete=email`), dos `PasswordField` (`autocomplete=new-password`), `Checkbox` con `ariaLabel="Acepto los términos y condiciones"`, `Button` "Crear cuenta" con `loadingLabel="Creando cuenta…"`, `Divider` "o regístrate con", `SocialButton` Google y Apple y el pie "¿Ya tienes cuenta?" + `Button variant="link"` "Inicia sesión" (por ahora sin comportamiento para los enlaces y botones sociales; se completan en US5 y US6); props `register: Register`, `onRegistered: () => void` y `onNavigateToLogin: () => void`; estilos con los tokens existentes y espaciados del diseño de Figma (nodo `31:2`)
- [X] T040 [US1] Implementar el mensaje de éxito en `src/ui/features/login/loginReducer.ts`, `useLoginForm.ts` y `LoginForm.tsx` hasta pasar T032: prop `successMessage?: string | null` que inicializa data-model.md `LoginFormState.successMessage`, mostrado con `Alert tone="info"` sobre el formulario y descartado en `change` y `submit`; con `successMessage`, el foco inicial va al campo de correo (N6)
- [X] T041 [US1] Actualizar `src/App.tsx` y `src/main.tsx` hasta pasar T033: `App` recibe `authenticate` y `register`, usa `useRoute`, guarda data-model.md estado de la aplicación `successMessage` (se asigna en `onRegistered` con `MESSAGES.REGISTRATION_SUCCESS` antes de `navigate('/login')` y se limpia al salir de `/login`, M4) y renderiza `AuthLayout` + `RegisterForm` en `/registro` con `<BrandPanel title={<>Comienza tu<br />camino financiero.</>} subtitle="Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar." hideOnMobile />`; `main.tsx` crea `createRegister(new InMemoryRegistrationGateway(store), logger)` con el **mismo** `store` y el **mismo** `logger` del login

**Checkpoint**: quickstart.md escenarios 1 y 2 funcionan; `npm test` en verde

---

## Phase 4: User Story 2 - Impedir registros inválidos o duplicados (Priority: P1)

**Goal**: El sistema rechaza correos duplicados, contraseñas distintas y la falta de aceptación
de los términos, con mensajes claros, y conserva los datos que corresponde.

**Independent Test**: quickstart.md escenarios 3, 5 y 6.

### Tests for User Story 2 ⚠️

- [X] T042 [P] [US2] Agregar a `src/infrastructure/InMemoryRegistrationGateway.test.ts` el caso C2 (que debe fallar): un correo existente, de demo o registrado antes, con otras mayúsculas o espacios → `email-taken` sin modificar el almacén ni incluir datos de la cuenta existente
- [X] T043 [P] [US2] Agregar a `src/ui/features/registro/registerReducer.test.ts` (que deben fallar): resultado `email-taken` o `unavailable` → `status: 'error'`, data-model.md `RegisterFormState.submitError` asignado, `password` y `confirmPassword` vacíos, `fullName` y `email` conservados; resultado `invalid` → `editing` con los errores visibles; `change` en estado `error` → `editing` y `submitError: null`
- [X] T044 [P] [US2] Agregar a `src/ui/features/registro/RegisterForm.test.tsx` (que deben fallar): US2-1 con `registerStub` en `email-taken` se muestra `role="alert"` "Ya existe una cuenta con este correo" con un `button` "Inicia sesión" que llama a `onNavigateToLogin`; US2-2 contraseñas distintas → "Las contraseñas no coinciden" junto a "Confirmar contraseña" y el caso de uso no se llama; US2-3 sin la casilla → "Debes aceptar los términos y condiciones" junto a la casilla y el caso de uso no se llama; US2-4 tras el rechazo, nombre y correo conservados, ambas contraseñas vacías y foco en "Correo electrónico"; FR-024 con `unavailable` se muestra `role="alert"` "Servicio de registro no disponible. Intenta más tarde.", ambas contraseñas quedan vacías y el foco va a "Nombre completo" (FR-016)
- [X] T045 [P] [US2] Agregar a `src/application/register.test.ts` (que deben fallar) los rechazos de contracts/security-events.md E4: `registration_rejected` con `reason` `invalid` (U1), `email-taken` y `unavailable` (también cuando el gateway lanza), un solo evento por llamada y sin datos personales (E5, E6)

### Implementation for User Story 2

- [X] T046 [US2] Completar `src/application/register.ts` hasta pasar T045: registrar `registration_rejected` con el `reason` correspondiente en cada rechazo
- [X] T047 [US2] Completar `src/infrastructure/InMemoryRegistrationGateway.ts` con la comprobación de duplicados mediante `store.findByEmail` antes de `add` hasta pasar T042
- [X] T048 [US2] Completar `src/ui/features/registro/registerReducer.ts` con los resultados `email-taken`, `unavailable` e `invalid` y la limpieza de `submitError` hasta pasar T043
- [X] T049 [US2] Completar `src/ui/features/registro/RegisterForm.tsx` hasta pasar T044: el `Alert tone="error"` para `submitError` (con el `Button variant="link"` "Inicia sesión" solo en `email-taken`), el error de la casilla mediante la prop `error` de `Checkbox` y el foco en el correo tras `email-taken` o en "Nombre completo" tras `unavailable` (FR-016, research.md R11)

**Checkpoint**: quickstart.md escenarios 3, 5 y 6 funcionan; US1 sigue en verde

---

## Phase 5: User Story 3 - Validar los campos antes de enviar (Priority: P2)

**Goal**: El formulario indica en línea qué falta o está mal, mueve el foco al primer error y
quita los mensajes al corregir.

**Independent Test**: quickstart.md escenario 4, más salir de cada campo con un valor inválido.

### Tests for User Story 3 ⚠️

- [X] T050 [P] [US3] Agregar a `src/ui/features/registro/registerReducer.test.ts` (que deben fallar): `blur` marca el campo en data-model.md `RegisterFormState.touched` y muestra solo su error en `RegisterFormState.fieldErrors`; los campos no tocados no muestran errores; corregir el valor quita el error; US3-5 cambiar `password` con `confirmPassword` tocada vuelve a evaluar "Las contraseñas no coinciden" en ambos sentidos
- [X] T051 [P] [US3] Agregar a `src/ui/features/registro/RegisterForm.test.tsx` (que deben fallar): US3-1 enviar el formulario vacío muestra los cinco mensajes de contracts/ui-registro.md y el foco va a "Nombre completo"; el foco va al primer campo con error en el orden nombre → correo → contraseña → confirmación → casilla; US3-2 "usuario@" al salir del campo → "Ingresa un correo electrónico válido"; US3-3 contraseña de 7 caracteres al salir → "La contraseña debe tener al menos 8 caracteres"; US3-4 corregir quita el mensaje; US3-6 cada campo con error tiene `aria-invalid="true"` y su mensaje como descripción accesible (`toHaveAccessibleDescription`); edge cases: nombre de 81 caracteres, correo de 255 caracteres y contraseña de 129 caracteres muestran su mensaje y el caso de uso no se llama; pegar texto (`userEvent.paste`) en el correo y en ambas contraseñas se valida igual que lo escrito

### Implementation for User Story 3

- [X] T052 [US3] Completar `src/ui/features/registro/registerReducer.ts` con la acción `blur` y el cálculo de errores visibles (solo campos tocados, con la nueva evaluación de la confirmación) hasta pasar T050, reutilizando `validateRegistration`
- [X] T053 [US3] Completar `src/ui/features/registro/useRegisterForm.ts` y `RegisterForm.tsx` hasta pasar T051: `onBlur` en cada campo y la casilla, `submit()` devuelve los errores y la vista enfoca el primer campo inválido con `ref`

**Checkpoint**: quickstart.md escenario 4 funciona; US1 y US2 siguen en verde

---

## Phase 6: User Story 4 - Mostrar u ocultar las contraseñas (Priority: P3)

**Goal**: Cada campo de contraseña tiene su propio control de visibilidad.

**Independent Test**: escribir en ambos campos y alternar cada control por separado.

### Tests for User Story 4 ⚠️

- [X] T054 [US4] Agregar a `src/ui/features/registro/RegisterForm.test.tsx`: US4-1/US4-2 el control de "Contraseña" alterna entre `type=password` y `type=text` con "Mostrar contraseña" / "Ocultar contraseña" y `aria-pressed`; US4-3 alternar uno no cambia el otro; US4-4 los dos controles se alcanzan con Tab y se activan con Enter o Espacio. Si alguna falla, ajustar `RegisterForm.tsx` (no `PasswordField`, que ya cumple esto en `001`)

**Checkpoint**: US4 verificada; las pruebas de `PasswordField` de `001` siguen en verde

---

## Phase 7: User Story 5 - Navegar entre registro, inicio de sesión y términos (Priority: P3)

**Goal**: "Inicia sesión", "Regístrate", atrás y adelante del navegador y el diálogo de términos
funcionan sin perder datos.

**Independent Test**: quickstart.md escenarios 7, 9 y 11.

### Tests for User Story 5 ⚠️

- [X] T055 [P] [US5] Escribir las pruebas (que deben fallar) de `TermsDialog` en `src/ui/features/registro/TermsDialog.test.tsx` según contracts/ui-registro.md: abierto expone `role="dialog"` con nombre "Términos y condiciones" y el texto de `MESSAGES.TERMS_TEXT`; el botón "Cerrar" y el evento `cancel` (Escape) llaman a `onClose`; sin violaciones de `axe`
- [X] T056 [P] [US5] Actualizar `src/ui/features/login/LoginForm.test.tsx` (que deben fallar): quitar "Regístrate" del `it.each` del aviso "Función no disponible…" y agregar `US5-2: "Regístrate" llama a onNavigateToRegister` (FR-019)
- [X] T057 [US5] Agregar a `src/ui/features/registro/RegisterForm.test.tsx` (que deben fallar): US5-4 con datos escritos, "términos y condiciones" abre el diálogo; al cerrarlo, el foco vuelve al enlace y los cuatro campos y la casilla conservan sus valores; abrir el enlace no marca ni desmarca la casilla; "Inicia sesión" del pie llama a `onNavigateToLogin`
- [X] T058 [US5] Agregar a `src/App.test.tsx` (que deben fallar), según contracts/routing.md: US5-1 "Inicia sesión" en `/registro` lleva a `/login` sin mensaje de éxito; US5-2 "Regístrate" lleva a `/registro` con el formulario vacío; US5-3 `history.back()` (o un `popstate`) vuelve a la pantalla anterior; N2 una ruta desconocida muestra el login; N5 `document.title` es "KynWallet · Crear cuenta" o "KynWallet · Iniciar sesión" y el foco va al `h1` de la pantalla nueva; M4 ir de `/login` con mensaje a `/registro` y volver no muestra el mensaje; M6 tras un registro exitoso, `localStorage` y `sessionStorage` están vacíos, `history.state` no contiene datos de la cuenta y la URL es exactamente `/login` (FR-014, FR-015)

### Implementation for User Story 5

- [X] T059 [US5] Implementar `src/ui/features/registro/TermsDialog.tsx` y `TermsDialog.module.css` hasta pasar T055: `<dialog>` con `aria-labelledby` hacia su `h2`, `showModal()`/`close()` controlados por la prop `open`, botón "Cerrar" y manejo del evento `cancel` (research.md R7)
- [X] T060 [US5] Completar `src/ui/features/registro/RegisterForm.tsx` hasta pasar T057: `Button variant="link"` "términos y condiciones" como `children` de `Checkbox`, el estado `open` del diálogo y el retorno del foco al enlace al cerrar; conectar "Inicia sesión" a `onNavigateToLogin`
- [X] T061 [US5] Actualizar `src/ui/features/login/LoginForm.tsx` hasta pasar T056: prop `onNavigateToRegister: () => void` en "Regístrate", en lugar de `notAvailable`
- [X] T062 [US5] Completar `src/App.tsx` hasta pasar T058: pasar `navigate` a ambas pantallas, actualizar `document.title` por ruta y mover el foco al `h1` en cada cambio de ruta, salvo la llegada tras el registro (N6); agregar `tabIndex={-1}` a los `h1` de `LoginForm` y `RegisterForm`
- [X] T063 [P] [US5] Actualizar `specs/001-login-billetera/contracts/ui-login.md`: la fila "Registro" pasa a "Navega a `/registro` (002-registro-usuario, FR-019)", y se agrega la fila del mensaje de éxito (`status`, ver `specs/002-registro-usuario/contracts/routing.md`)

**Checkpoint**: quickstart.md escenarios 7, 9 y 11 funcionan; todas las historias anteriores siguen en verde

---

## Phase 8: User Story 6 - Elementos del diseño fuera del alcance (Priority: P3)

**Goal**: Google y Apple muestran "Próximamente" sin perder los datos.

**Independent Test**: quickstart.md escenario 8.

### Tests for User Story 6 ⚠️

- [X] T064 [US6] Agregar a `src/ui/features/registro/RegisterForm.test.tsx` (que deben fallar): US6-1 con `it.each(['Google', 'Apple'])`, el botón muestra `role="status"` "Próximamente", el caso de uso no se llama y los campos conservan sus valores; y a `registerReducer.test.ts`: `showNotice` asigna data-model.md `RegisterFormState.notice` y `submit` lo limpia

### Implementation for User Story 6

- [X] T065 [US6] Completar `src/ui/features/registro/registerReducer.ts` y `RegisterForm.tsx` hasta pasar T064: los `SocialButton` llaman a `showNotice(MESSAGES.COMING_SOON)` y el aviso se muestra con `Alert tone="info"` bajo los botones sociales (research.md R10)

**Checkpoint**: todas las historias verificadas de forma independiente

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Accesibilidad, diseño responsivo, documentación y controles de cumplimiento

- [X] T066 [P] Agregar a `src/App.test.tsx` una auditoría `axe` (`expectNoA11yViolations`) de `/registro` en estado inicial, con errores y con el diálogo abierto, y de `/login` con el mensaje de éxito (SC-006, FR-022); agregar en `src/ui/features/registro/RegisterForm.test.tsx` una prueba que recorra con `userEvent.tab()` el orden de tabulación de contracts/ui-registro.md (FR-021)
- [X] T067 [P] Revisar `src/ui/features/registro/RegisterForm.module.css` y `src/ui/layout/AuthLayout/AuthLayout.module.css` a 320 px, 480 px, 960 px y 1440 px: sin scroll horizontal, solo el formulario por debajo de 960 px y dos paneles desde 960 px (FR-023, quickstart.md escenario 12); comparar con el diseño de Figma (nodo `31:2`) los textos, el orden y la jerarquía (SC-007)
- [X] T068 [P] Actualizar `README.md`: título y descripción para login + registro, enlace al diseño `04 · Registro`, rutas `/login` y `/registro`, la sección de arquitectura con `registration.ts`, `register.ts`, `RegistrationGateway`, `DemoAccountStore`, `InMemoryRegistrationGateway`, `ui/routing/`, `ui/layout/AuthLayout/` y `ui/features/registro/`, los eventos de seguridad (`SecurityEventLogger`, `InMemorySecurityEventLogger`, tipos de evento y que no llevan datos personales), las cuentas registradas que solo viven en memoria hasta recargar, y quitar "registro" de "Fuera de alcance"
- [X] T069 Ejecutar `npm run verify` y corregir hasta que todos los controles pasen (lint con la regla de capas, formato, tipos, cobertura ≥ 80 %, build, auditorías y secretos) (Constitución 9.4)
- [X] T070 Ejecutar manualmente los 13 escenarios de `specs/002-registro-usuario/quickstart.md` con `npm run dev` y anotar el resultado en una sección "Implementation Notes" de `specs/002-registro-usuario/plan.md`, junto con cualquier desviación respecto del diseño

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias
- **Foundational (Phase 2)**: depende de Setup, incluida la aprobación de las excepciones (T002); BLOQUEA todas las historias
- **US1 (Phase 3)**: depende de Foundational. Es el MVP
- **US2 (Phase 4)**: depende de US1 (completa el mismo adaptador, reducer y formulario)
- **US3 (Phase 5)**: depende de US1; puede ir en paralelo con US2 si se coordinan las ediciones de `registerReducer.ts` y `RegisterForm.tsx`
- **US4 (Phase 6)**: depende de US1 (solo verifica el formulario)
- **US5 (Phase 7)**: depende de US1 (necesita `App` con rutas)
- **US6 (Phase 8)**: depende de US1
- **Polish (Phase 9)**: depende de todas las historias

### Dentro de Foundational

- T003, T004 → T005 → T006 → T007
- T008 → T009 → T010 → T011 → T012
- T013 → T014
- T015 → T016 → T017 → T018
- T019 → T020
- T021 y T022 no tienen dependencias
- T023 → T024 → T025 → T026 → T027 (T027 también depende de T012, porque edita `main.tsx`)

### Dentro de cada historia

- Las pruebas se escriben y fallan antes de implementar (Principio I)
- Dominio → caso de uso → adaptador → reducer → hook → vista → `App`

### Archivos compartidos (evitar ediciones simultáneas)

- `src/ui/features/registro/RegisterForm.tsx` y `RegisterForm.test.tsx`: US1, US2, US3, US4, US5 y US6
- `src/ui/features/registro/registerReducer.ts` y su prueba: US1, US2, US3 y US6
- `src/App.tsx` y `src/App.test.tsx`: Foundational, US1, US5 y Polish

---

## Parallel Example: Foundational

```text
T003 Crear src/domain/registration.ts
T004 Agregar textos a src/domain/messages.ts
T008 Pruebas de DemoAccountStore
T013 Pruebas de useRoute
T015 Pruebas de BrandPanel
T019 Pruebas de Checkbox
T021 Stub de <dialog> en src/test/setup.ts
T022 src/test/registerStub.ts
T023 src/domain/securityEvents.ts + puerto SecurityEventLogger
T024 Pruebas de InMemorySecurityEventLogger
```

## Parallel Example: User Story 1

```text
# Todas las pruebas de US1 a la vez (archivos distintos):
T028 src/application/register.test.ts
T029 src/infrastructure/InMemoryRegistrationGateway.test.ts
T030 src/ui/features/registro/registerReducer.test.ts
T031 src/ui/features/registro/RegisterForm.test.tsx
T032 src/ui/features/login/LoginForm.test.tsx + loginReducer.test.ts

# Luego, en paralelo, el puerto y el caso de uso mientras otra persona hace el reducer:
T034 → T035   |   T037
```

## Parallel Example: User Story 2

```text
T042 Prueba C2 del adaptador
T043 Pruebas del reducer
T044 Pruebas del formulario
T045 Pruebas de eventos de rechazo en register.test.ts
```

## Parallel Example: User Story 5

```text
T055 Pruebas de TermsDialog
T056 Pruebas de "Regístrate" en el login
T063 Actualizar el contrato de UI de 001
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: confirmar la línea base de `001`
2. Phase 2: dominio, almacén, enrutado, layout y eventos de seguridad (el login debe seguir igual)
3. Phase 3: US1
4. **STOP and VALIDATE**: quickstart.md escenarios 1 y 2: registrarse e iniciar sesión con la cuenta nueva
5. Demo del MVP

### Incremental Delivery

1. Setup + Foundational → el login funciona igual, con rutas
2. US1 → registro de punta a punta (MVP)
3. US2 → rechazos claros (completa la prioridad P1)
4. US3 → validación en línea
5. US4, US5 y US6 → visibilidad, navegación completa con términos y avisos
6. Polish → accesibilidad, diseño responsivo, README y `npm run verify`

Cada incremento termina con `npm test` en verde y sin romper las historias anteriores.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Verify tests fail before implementing
- Commit after each task or logical group, referenciando el ID de tarea y el requisito (Constitución 9.2), p. ej. `feat(registro): T036 adaptador de registro simulado (FR-011)`
- Stop at any checkpoint to validate story independently
- No agregar dependencias nuevas (plan.md, Constitution Check 7)

---

## Phase 10: Convergence

- [X] T071 Garantizar que el mensaje de éxito de `/login` se anuncie al llegar desde el registro: asociarlo al campo "Correo electrónico", que recibe el foco (`aria-describedby` en `src/ui/features/login/LoginForm.tsx`), o publicarlo en una región `role="status"` que ya exista antes de llenarla; agregar en `src/ui/features/login/LoginForm.test.tsx` una prueba que verifique que el correo enfocado tiene el mensaje como descripción accesible per FR-011 (partial)
- [X] T072 Anteponer el ID del requisito, escenario o regla de contrato a cada `it(...)` de 002 que no lo tiene, en `src/infrastructure/DemoAccountStore.test.ts`, `src/infrastructure/InMemorySecurityEventLogger.test.ts`, `src/ui/features/registro/TermsDialog.test.tsx`, `src/ui/features/registro/registerReducer.test.ts`, `src/ui/components/Checkbox/Checkbox.test.tsx`, `src/ui/layout/BrandPanel/BrandPanel.test.tsx`, `src/ui/routing/useRoute.test.ts`, `src/ui/features/login/loginReducer.test.ts`, `src/ui/features/login/LoginForm.test.tsx` y las auditorías `axe` de `src/App.test.tsx` per tasks.md Format / Constitution 9.2 (partial)
