# Implementation Plan: Pantalla de Registro de KynWallet

**Branch**: `feature/gregor_anaya` (feature `002-registro-usuario`) | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuario/spec.md`

## Summary

Agregar a la demo solo-cliente de KynWallet la pantalla de registro (Figma `04 · Registro`, nodo
`31:2`) en `/registro`, y conectar el login existente en `/login`. La persona completa nombre,
correo, contraseña y confirmación, acepta los términos y presiona "Crear cuenta". El formulario
valida en línea y un registro simulado (1 s) agrega la cuenta a un almacén en memoria compartido
con el login. Tras un registro exitoso se redirige a `/login` con un mensaje de éxito, y la
persona puede iniciar sesión con la cuenta nueva mientras no recargue la página.

El diseño reutiliza la arquitectura de `001-login-billetera`. Agrega:

- Un caso de uso `register` con su puerto `RegistrationGateway`.
- Un almacén en memoria (`DemoAccountStore`) que usan tanto el adaptador de login como el de
  registro.
- Un enrutador mínimo propio sobre la History API, sin dependencias nuevas.
- Un diálogo de términos con `<dialog>` nativo.
- Un puerto `SecurityEventLogger` con un adaptador en memoria. Registra los resultados del
  registro y del login como eventos estructurados sin datos personales (FR-016a, Constitución
  5.5 y 8.7). Cubre también el login de `001`, que no registraba eventos.
- Generalizaciones pequeñas de componentes existentes (`BrandPanel`, `Checkbox`, el layout).

## Technical Context

**Language/Version**: TypeScript 5.x (`strict`), Node.js ≥ 20 LTS para herramientas (igual que
`001`)

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter`. **Sin dependencias
nuevas** (ver research R1 y R2).

**Storage**: N/A. Cuentas en memoria durante la sesión del navegador; sin `localStorage`,
`sessionStorage`, cookies ni `history.state` (FR-014, FR-011b).

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, `axe-core`
(helper `src/test/a11y.ts`), `@vitest/coverage-v8` (umbral 80 %)

**Target Platform**: Navegadores modernos (dos últimas versiones de Chrome, Firefox, Safari y
Edge), de 320 px a escritorio

**Project Type**: SPA solo frontend (proyecto único en la raíz del repositorio)

**Performance Goals**: resultado del registro en ≤ 2 s (SC-002), con espera simulada de 1 s

**Constraints**: sin backend ni base de datos; WCAG 2.1 AA; sin credenciales en archivos
versionados; sin scroll horizontal desde 320 px; móvil (< 960 px) muestra solo el formulario

**Scale/Scope**: 2 pantallas enrutadas (`/login`, `/registro`), 1 diálogo, ~6 módulos nuevos y
~8 módulos modificados

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Cada historia empieza con pruebas que fallan: dominio (`validateRegistration`) → caso de uso (`register`) → almacén y adaptadores → reducer → formulario → enrutado. Las pruebas existentes de `001` que cambian ("Regístrate") se actualizan primero para que fallen | ✅ |
| II. SOLID | `RegistrationGateway` separado de `AuthGateway` (ISP); ambos adaptadores comparten `DemoAccountStore` inyectado (DIP); `BrandPanel` y `Checkbox` se extienden por props sin cambiar su comportamiento actual (OCP) | ✅ |
| III. Clean Architecture | Nuevos tipos y reglas en `domain/`; caso de uso y puerto en `application/`; almacén y adaptador en `infrastructure/`; enrutador en `ui/routing/`. La raíz de composición (`main.tsx`) sigue siendo el único lugar que conoce las implementaciones. ESLint ya verifica las capas | ✅ |
| IV. DRY/KISS/YAGNI | Reutiliza `validateEmail`, `validatePassword`, `normalizeEmail`, los componentes de campo y el patrón reducer + hook. Enrutador de ~40 líneas en lugar de una librería (R1). Sin librerías de formularios ni de estado global | ✅ |
| V. Seguridad | Validación en el límite: en la UI y de nuevo en el caso de uso antes de escribir en el almacén (R5); mensaje de duplicado sin revelar otros datos; contraseñas fuera de logs, URL y almacenamiento del navegador; el mensaje de éxito viaja en estado de React, no en la URL; los casos de uso `register` y `authenticate` registran eventos de seguridad estructurados sin datos personales (5.5, R12) | ✅ con excepción aprobada (contraseñas en texto plano en memoria, ver Complexity Tracking) |
| VI. BRD/ARD | No existen. Los 8 requisitos funcionales del negocio se registran en la spec y se trazan en el contrato de UI | ✅ N/A |
| 7. Dependencias | Ninguna nueva | ✅ |
| 8.1 Pruebas | Unitarias (validación, caso de uso, almacén, adaptadores, reducer, enrutador) e integración (formulario, App con navegación); cobertura ≥ 80 % | ✅ |
| 8.2 Convenciones | ESLint + Prettier + `tsc --noEmit` sin cambios de configuración | ✅ |
| 8.3 Documentación | README: secciones de registro, rutas y arquitectura actualizadas; contratos nuevos en `contracts/` | ✅ |
| 8.4 Accesibilidad AA | Contrato de UI con roles y nombres; diálogo nativo con foco atrapado y retorno de foco; mensajes con `role=status`/`alert`; auditoría `axe` por pantalla; reutiliza los tokens accesibles de `001` | ✅ |
| 8.5 Reutilización | `TextField`, `PasswordField`, `Button`, `SocialButton`, `Divider`, `Alert`, `BrandPanel` y layout reutilizados | ✅ |
| 8.6 Sistema de diseño | Mismos tokens y la misma desviación de contraste ya registrada en `001` (R3); no se agregan desviaciones | ✅ excepción aprobada (ver Complexity Tracking) |
| 8.7 Observabilidad | Puerto `SecurityEventLogger` inyectado en los casos de uso; el adaptador `InMemorySecurityEventLogger` guarda eventos estructurados (`type`, `reason`, `occurredAt`) y ofrece el conteo por tipo como métrica. Sin `console` (`no-console` se mantiene). Corrige la omisión de `001` (R12) | ✅ |
| 9.2 Trazabilidad | Pruebas nombradas con el ID de escenario o requisito (`US1-2`, `FR-011b`) | ✅ |
| 9.3/9.4 Revisión y controles | `npm run verify` sin cambios; el repositorio ya es git (rama `feature/gregor_anaya`) | ✅ |

**Resultado del gate**: APROBADO. Las dos excepciones de Complexity Tracking están documentadas,
justificadas, aprobadas por Gregor Anaya el 2026-12-01 y vencen a más tardar el 2027-06-30
(Constitución 9.1). La tarea T002 verifica este registro antes de la Phase 2.

**Re-check post-diseño (Phase 1)**: el modelo de datos, los contratos y el quickstart mantienen
las conclusiones. No se introdujeron dependencias. El único cambio a código estable de `001` está
acotado y listado en "Cambios en `001-login-billetera`".

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuario/
├── plan.md                        # Este archivo
├── research.md                    # Phase 0
├── data-model.md                  # Phase 1
├── quickstart.md                  # Phase 1
├── contracts/
│   ├── registration-gateway.md    # Puerto de registro y almacén compartido
│   ├── routing.md                 # Rutas, navegación y mensaje de éxito
│   ├── security-events.md         # Puerto y eventos de seguridad
│   └── ui-registro.md             # Contrato observable de la UI
├── checklists/
│   └── requirements.md
└── tasks.md                       # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

Leyenda: `+` nuevo, `~` modificado.

```text
src/
├── main.tsx                         ~ crea DemoAccountStore y lo inyecta en ambos adaptadores
├── App.tsx                          ~ enruta /login y /registro; guarda el mensaje de éxito
├── domain/
│   ├── auth.ts                      (sin cambios)
│   ├── registration.ts              + RegistrationData, RegisterResult
│   ├── securityEvents.ts            + SecurityEvent
│   ├── validation.ts                ~ exporta validateEmail/validatePassword; +validateRegistration
│   └── messages.ts                  ~ textos nuevos del registro
├── application/
│   ├── ports/RegistrationGateway.ts + puerto de registro
│   ├── ports/SecurityEventLogger.ts + puerto de eventos de seguridad
│   ├── authenticate.ts              ~ registra login_succeeded / login_failed
│   └── register.ts                  + caso de uso: valida, normaliza, delega y registra el evento
├── infrastructure/
│   ├── DemoAccountStore.ts          + almacén en memoria compartido (find / add)
│   ├── InMemorySecurityEventLogger.ts + eventos estructurados en memoria y conteo por tipo
│   ├── InMemoryRegistrationGateway.ts + adaptador de registro simulado (1 s)
│   ├── InMemoryAuthGateway.ts       ~ lee del almacén en lugar de un arreglo fijo
│   └── loadDemoAccounts.ts          ~ usa DISPLAY_NAME_MAX_LENGTH del dominio
└── ui/
    ├── routing/
    │   └── useRoute.ts              + ruta actual, navigate(), popstate, ruta desconocida → /login
    ├── components/
    │   └── Checkbox/                ~ props opcionales error, ref y contenido adicional
    ├── layout/
    │   ├── BrandPanel/              ~ titular y subtítulo por props; variante "oculto en móvil"
    │   └── AuthLayout/              + layout de dos paneles (antes LoginScreen, con su .module.css)
    ├── features/login/
    │   ├── LoginForm.tsx            ~ props onNavigateToRegister y successMessage
    │   ├── useLoginForm.ts          ~ recibe y expone el mensaje de éxito
    │   └── loginReducer.ts          ~ el mensaje de éxito se descarta al editar o enviar
    └── features/registro/
        ├── RegisterForm.tsx         + formulario de registro (+ RegisterForm.module.css)
        ├── registerReducer.ts       + máquina de estados del formulario
        ├── useRegisterForm.ts       + hook: validación, envío y foco
        └── TermsDialog.tsx          + diálogo de términos con <dialog> nativo (+ TermsDialog.module.css)
src/test/
├── registerStub.ts                  + caso de uso de registro falso
└── setup.ts                         ~ stub de HTMLDialogElement.showModal/close si jsdom no los tiene
```

**Structure Decision**: se mantiene el proyecto único de frontend y las capas por carpeta de
`001`. El registro vive en `ui/features/registro/`, en paralelo a `ui/features/login/`. Lo que
ambas pantallas comparten pasa a `ui/layout/` y `ui/routing/`. Las pruebas siguen junto al
código (`*.test.ts(x)`).

### Cambios en `001-login-billetera`

| Cambio | Requisito | Efecto en pruebas existentes |
|---|---|---|
| "Regístrate" navega a `/registro` en lugar de mostrar el aviso | FR-019 | Se actualiza la prueba de US5-1 de `001` para "Regístrate" |
| `LoginForm` muestra el mensaje de éxito recibido por props y lo descarta al editar o enviar | FR-011, US1-3 | Pruebas nuevas; las existentes no cambian |
| `InMemoryAuthGateway` lee del almacén compartido | FR-011a | Las pruebas del adaptador construyen un `DemoAccountStore` |
| `LoginScreen` se reemplaza por `AuthLayout`; `BrandPanel` recibe sus textos por props | FR-001 | El login sigue mostrando "Tu dinero, sin fronteras."; la prueba visual no cambia |
| `createAuthenticate` recibe también un `SecurityEventLogger` y registra cada resultado | FR-016a | Las pruebas de `authenticate` pasan un logger en memoria; se agregan casos de eventos |

## Complexity Tracking

### Excepciones a la Constitución (requieren aprobación, regla 9.1)

| Excepción | Por qué es necesaria | Alternativa más simple rechazada porque | Aprobación | Vence |
|---|---|---|---|---|
| Las contraseñas de las cuentas registradas se guardan en texto plano en memoria (Constitución 5.4: cifrado en reposo) | Es una demo solo-cliente sin persistencia: las cuentas viven en la memoria de la pestaña y desaparecen al recargar. Las cuentas de demostración de `001` ya se manejan igual | Guardar un hash (Web Crypto SHA-256) volvería asíncrona la comparación en ambos adaptadores y no protege nada en el cliente, porque la memoria de la pestaña es igual de accesible que el hash. Si la demo pasa a tener backend, el hash se aplica ahí | Gregor Anaya, responsable de seguridad, 2026-12-01 | Al incorporar un backend, o el 2027-06-30, lo que ocurra primero |
| Colores de texto, botón y bordes distintos a los de Figma, heredados de `001` (Constitución 8.6) | Los tokens de Figma no alcanzan WCAG AA (8.4, obligatoria); detalle en `specs/001-login-billetera/research.md` R3 | Reproducir los colores exactos incumple 8.4 | Gregor Anaya, responsable de diseño, 2026-12-01 | Cuando el sistema de diseño publique tokens accesibles, o el 2027-06-30, lo que ocurra primero |

### Decisiones de simplicidad (no son excepciones)

| Decisión | Por qué | Alternativa rechazada porque |
|---|---|---|
| Enrutador propio en lugar de una librería de enrutado | Solo hay dos rutas sin parámetros (KISS/YAGNI, Constitución 7.4) | `react-router` agrega una dependencia, su auditoría de licencias y una API mucho mayor de lo que se usa; ver research R1 |

## Implementation Notes (2026-12-01)

- **Node 22.22 o superior**: `jsdom` 30 y `undici` 8 (ya fijados en el lockfile de `001`) no
  arrancan con Node 20. Se actualizaron `engines.node` (`>=22.22`) y el README. Verificado con
  Node 22.23.5.
- **Auditoría de dependencias**: la línea base de `001` fallaba `audit:deps` por advisories nuevos
  en `cross-spawn` (crítico) y `undici` (alto), dependencias transitivas de herramientas de
  desarrollo. Se aplicó `npm audit fix` sin cambios incompatibles (`cross-spawn` 7.1.2, `undici`
  8.14.0 y 6.29.1). Quedan 13 moderadas, por debajo del umbral `high` (Constitución 7.3).
- **`TERMS_TEXT`** se exporta aparte de `MESSAGES` (es un arreglo de párrafos, no un mensaje).
- **Títulos del documento**: se usa el formato existente de `index.html` ("KynWallet · Iniciar
  sesión", "KynWallet · Crear cuenta"); `contracts/routing.md` se actualizó.
- **`<dialog>` en jsdom**: confirmado que jsdom 30 no implementa `showModal()`/`close()`; el stub
  de `src/test/setup.ts` los cubre (research R7).
- **Regla de capas en pruebas**: las pruebas de `application/` no pueden importar
  infraestructura, así que usan `src/test/securityEventSpy.ts`. `recordSafely` (en
  `application/`) centraliza E7 para ambos casos de uso.
- **Props agregadas a componentes compartidos**: `Checkbox` también recibe `onBlur` (para la
  validación al salir de la casilla) y `Button` recibe `ref` (para devolver el foco al enlace de
  términos). Sin cambios de comportamiento en `001`.
- **TDD**: algunas pruebas pasaron al escribirse porque el comportamiento ya existía desde fases
  anteriores: US2-2 y US2-3 (validación de la Phase 2) y US4 (`PasswordField` de `001`). En
  `useRoute` (T013/T014) la prueba y la implementación se escribieron en el mismo paso.
- **Validación manual (2026-12-01, Chrome, `npm run dev`)**: los 13 escenarios de quickstart.md
  pasan. Resultado por escenario:
  1. Registro de "Ana Pérez" con "Creando cuenta…" y llegada a `/login` con el mensaje de éxito
     y el foco en el correo: ✅
  2. Inicio de sesión con " ANA.PEREZ@example.test " → "¡Bienvenido, Ana Pérez!": ✅
  3. Correo duplicado → alerta con "Inicia sesión", contraseñas vacías y foco en el correo: ✅
  4. Formulario vacío → cinco mensajes y foco en "Nombre completo": ✅
  5. Contraseñas distintas al salir del campo → "Las contraseñas no coinciden": ✅
  6. Sin la casilla → "Debes aceptar los términos y condiciones": ✅
  7. Diálogo modal con el foco dentro; Escape lo cierra, el foco vuelve al enlace y los datos
     se conservan: ✅
  8. Google → "Próximamente": ✅
  9. "Inicia sesión", "Regístrate", atrás y adelante del navegador, títulos y foco en el `h1`: ✅
  10. Tras recargar, la cuenta de Ana ya no existe y no hay mensaje de éxito: ✅
  11. `/otra-ruta` → `/login`: ✅
  12. 320 px (medido en un `iframe`) y 517 px (mínimo de la ventana): solo el formulario y sin
      scroll horizontal; 960 y 1440 px: dos paneles: ✅
  13. Teclado: cubierto por la prueba automatizada de orden de tabulación; foco visible: ✅
- **Defecto encontrado y corregido en la validación**: con `StrictMode` (solo en desarrollo), el
  `h1` "Crea tu cuenta" quedaba enfocado al cargar, porque el efecto de foco se ejecutaba dos
  veces. Se reemplazó la bandera de "primer render" por la última ruta enfocada, se agregó una
  prueba de regresión en `src/App.test.tsx` y se quitó el anillo de foco de los `h1`
  (enfocables solo por programa).
- La única clave en `localStorage` durante la validación (`position-logo`) la crea un widget de
  extensión del navegador, no la app: el código no usa almacenamiento del navegador (FR-014).
