# Research: Pantalla de Registro de KynWallet

**Feature**: `002-registro-usuario` | **Date**: 2026-12-01

Las decisiones de stack, estilos, contraste, pruebas y controles de `001-login-billetera`
(research R1–R11 de esa funcionalidad) se mantienen sin cambios. Este documento cubre solo lo
nuevo.

## R1. Enrutado de `/login` y `/registro`

- **Decision**: un hook propio `useRoute` en `src/ui/routing/` sobre la History API. Lee
  `window.location.pathname`, expone `navigate(path)` (usa `history.pushState`) y escucha
  `popstate` para los botones atrás y adelante. Una ruta desconocida, incluida `/`, se reemplaza
  por `/login` con `history.replaceState`.
- **Rationale**: solo hay dos rutas, sin parámetros ni rutas anidadas. Unas 40 líneas cubren FR-019
  y la navegación del navegador sin agregar dependencias (Constitución IV y 7.4). El servidor de
  desarrollo de Vite y `vite preview` ya devuelven `index.html` para cualquier ruta, así que
  entrar directo a `/registro` funciona.
- **Alternatives considered**:
  - `react-router`: es el estándar, pero agrega una dependencia y su auditoría para usar el 5 %
    de su API. Se reconsidera si aparecen rutas con parámetros o rutas protegidas.
  - Rutas con hash (`#/registro`): no cumplen el requisito de negocio 5, que pide `/login`.
  - Estado de React sin URL: no cumple el requisito 5 ni el escenario US5-3 (atrás y adelante).

## R2. Mensaje de éxito tras el registro (FR-011, FR-011b)

- **Decision**: `App` guarda el mensaje en un estado de React (`successMessage`). Al registrarse,
  `RegisterForm` llama a `onRegistered()`. `App` guarda el mensaje y navega a `/login`, y
  `LoginForm` recibe el mensaje por props y lo muestra con `Alert tone="info"` (`role=status`).
  El reducer del login lo descarta al editar o enviar (US1-3), y `App` lo limpia al salir de
  `/login`.
- **Rationale**: un estado en memoria desaparece al recargar, que es lo que exige FR-011b. Tampoco
  queda en la URL (Constitución 5.4) ni se puede provocar entrando a `/login` desde un enlace.
- **Alternatives considered**:
  - `history.state`: sobrevive a la recarga, así que incumple FR-011b.
  - Parámetro en la URL (`/login?registrado=1`): se puede compartir o recargar y muestra el
    mensaje sin registro previo.
  - `sessionStorage`: prohibido por FR-014.

## R3. Almacén de cuentas compartido (FR-011, FR-011a)

- **Decision**: una clase `DemoAccountStore` en `infrastructure/`, creada una sola vez en
  `main.tsx` a partir de `loadDemoAccounts(...)`. Expone `isAvailable()`, `findByEmail(email)` y
  `add(account)`. `InMemoryAuthGateway` e `InMemoryRegistrationGateway` reciben la misma
  instancia por constructor. Si la configuración de demo es inválida, el almacén queda "no
  disponible" y ambos adaptadores responden `unavailable` (edge case "Servicio de registro no
  disponible").
- **Rationale**: el login tiene que ver las cuentas creadas en el registro. Un único almacén
  inyectado evita duplicar el estado y mantiene a los adaptadores sustituibles (DIP). Cada puerto
  sigue siendo específico de su cliente (ISP).
- **Alternatives considered**:
  - Un solo adaptador que implemente `AuthGateway` y `RegistrationGateway`: mezcla dos
    responsabilidades en una clase (SRP).
  - Un estado global de React (contexto) con las cuentas: lleva datos de infraestructura a la UI
    y rompe la regla de capas que verifica ESLint.

## R4. Validación del registro (FR-004 a FR-010)

- **Decision**: `validateRegistration(data)` en `domain/validation.ts` devuelve un error por
  campo, con este orden y estas reglas:
  - `fullName`: obligatorio; de 2 a 80 caracteres después de recortar; patrón
    `^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$` con la bandera `u`.
  - `email`: reutiliza `validateEmail` de `001`.
  - `password`: reutiliza `validatePassword` de `001`.
  - `confirmPassword`: obligatoria y debe ser igual a `password`, sin recortar.
  - `acceptedTerms`: debe ser `true`.
  - `validateEmail` y `validatePassword` pasan a exportarse. `DISPLAY_NAME_MAX_LENGTH` (80) se
    mueve de `loadDemoAccounts.ts` a `domain/validation.ts` para que haya una sola fuente.
- **Rationale**: reutiliza las reglas del login (DRY), como pide la spec en FR-005 y FR-006. El
  patrón del nombre es una lista de permitidos (Constitución 5.1): acepta "María José
  Núñez-O'Brien" y rechaza dígitos, símbolos y separadores dobles.
- **Alternatives considered**: una librería de esquemas (zod, valibot) es una dependencia nueva
  para cinco reglas; se rechaza.

## R5. Validación en el caso de uso

- **Decision**: `createRegister(gateway, logger, now)` vuelve a ejecutar `validateRegistration` antes de
  llamar al gateway. Si hay errores, responde `{ kind: 'invalid' }` sin escribir. Si no, normaliza
  el correo (`normalizeEmail`) y recorta el nombre. Cualquier excepción del gateway se convierte
  en `{ kind: 'unavailable' }`, igual que `authenticate`.
- **Rationale**: el registro escribe en el almacén. Validar en el límite de la aplicación, y no
  solo en la UI, cumple la Constitución 5.1 y evita que una llamada directa al caso de uso guarde
  datos inválidos.
- **Alternatives considered**: confiar en la validación de la UI (así lo hace el login, que no
  escribe nada); se rechaza porque aquí sí se escriben datos.

## R6. Duplicados y respuesta del adaptador

- **Decision**: `InMemoryRegistrationGateway.register` espera 1 s (configurable para pruebas,
  como en `001`). Si el correo normalizado ya existe en el almacén responde
  `{ kind: 'email-taken' }`; si no, agrega la cuenta y responde
  `{ kind: 'success', displayName }`. El formulario bloquea los envíos repetidos mientras
  espera (FR-012 y edge case "varios clics").
- **Rationale**: la spec pide un mensaje explícito para el correo duplicado (FR-013), a diferencia
  del mensaje genérico del login. En un producto real esto permite averiguar qué correos tienen
  cuenta; se acepta porque es la conducta que pide la spec y en la demo solo hay cuentas
  ficticias. Queda anotado para cuando exista backend (límite de intentos o verificación por
  correo).
- **Alternatives considered**: un mensaje genérico ("No pudimos crear la cuenta"); contradice
  FR-013 y US2-1.

## R7. Diálogo de términos y condiciones (FR-018, US5-4)

- **Decision**: `TermsDialog` con el elemento nativo `<dialog>` y `showModal()`. Tiene un título
  ("Términos y condiciones"), un texto de ejemplo y un botón "Cerrar"; Escape también lo cierra.
  Al cerrarse, el foco vuelve al enlace que lo abrió. El texto de ejemplo vive en
  `domain/messages.ts` como contenido estático.
- **Rationale**: el diálogo nativo atrapa el foco, cierra con Escape y se anuncia como diálogo
  modal sin código extra ni dependencias. Al no cambiar de pantalla, el formulario conserva sus
  datos.
- **Alternatives considered**:
  - Una ruta `/terminos`: desmonta el formulario y obligaría a guardar el borrador en algún lado.
  - Una sección desplegable bajo la casilla: más simple, pero empuja el botón "Crear cuenta"
    fuera de la vista y se aleja del diseño.
- **Riesgo de pruebas**: jsdom no implementa `showModal()` y `close()` en todas las versiones. Si
  faltan, `src/test/setup.ts` agrega un stub mínimo que alterna el atributo `open`. El
  comportamiento real se verifica a mano (quickstart, escenario 7).

## R8. Casilla de términos con enlace y error (FR-008, FR-022)

- **Decision**: `Checkbox` gana tres props opcionales, sin cambiar su uso actual en el login:
  - `error`: el texto bajo la casilla, vinculado con `aria-describedby`, con `aria-invalid`.
  - `ref`: para mover el foco a la casilla cuando es el primer error.
  - `children`: contenido después de la etiqueta.

  El registro usa como etiqueta "Acepto los" y pasa el botón "términos y condiciones" como
  `children`, fuera del `<label>`. El nombre accesible completo de la casilla ("Acepto los
  términos y condiciones") se fija con `aria-label`.
- **Rationale**: un botón dentro de un `<label>` marcaría la casilla al pulsarlo y es contenido
  interactivo anidado (falla de `axe`). Poner el enlace fuera de la etiqueta mantiene el diseño
  visual y deja dos controles independientes y accesibles.
- **Alternatives considered**: la etiqueta completa con el enlace dentro; se rechaza por el
  problema de contenido anidado.

## R9. Layout y diseño responsivo (FR-001, FR-023, requisito de negocio 8)

- **Decision**: `LoginScreen` pasa a llamarse `AuthLayout` (`ui/layout/AuthLayout/`) y recibe el
  `BrandPanel` configurado y el formulario. `BrandPanel` recibe `title`, `subtitle` y
  `hideOnMobile`. El registro usa "Comienza tu camino financiero." y su subtítulo, con
  `hideOnMobile`: por debajo de 960 px el panel no se muestra. El login conserva su
  comportamiento (solo logo por debajo de 960 px).
- **Rationale**: ambas pantallas comparten la misma grilla de dos columnas (8.5, DRY). El
  requisito de negocio 8 pide "solo formulario" en móvil para el registro. Dejar el login igual
  evita cambiar algo que ya fue aprobado en `001`.
- **Alternatives considered**: copiar el layout en `features/registro/` (duplicación); cambiar
  también el login para ocultar el panel (cambia un comportamiento aprobado sin que nadie lo
  pidiera).

## R10. Aviso "Próximamente" (requisito de negocio 4)

- **Decision**: Google y Apple muestran `Alert tone="info"` (`role=status`) con "Próximamente",
  el mismo patrón de avisos del login. El texto se agrega a `MESSAGES` como `COMING_SOON`. El
  login sigue mostrando "Función no disponible en esta demostración" para sus botones.
- **Rationale**: el supuesto de la spec interpreta "alert" como aviso dentro de la página. Un
  `window.alert()` bloquea la página, no sigue el estilo del diseño y es difícil de probar.
- **Alternatives considered**: `window.alert("Próximamente")`, que es la lectura literal del
  requisito; se puede cambiar en una línea si el negocio lo exige.

## R11. Foco y envío

- **Decision**: igual que el login. Al enviar con errores, el foco va al primer campo inválido en
  el orden nombre → correo → contraseña → confirmación → casilla. Tras `email-taken`, el foco va
  al correo y ambas contraseñas se vacían; tras `unavailable`, el foco va a "Nombre completo"
  (FR-016). Mientras se envía, el botón muestra
  "Creando cuenta…" con `aria-busy` y un `ref` evita envíos dobles. Al llegar a `/login` tras el
  registro, el foco va al campo de correo y el mensaje de éxito se anuncia con `role=status`.
- **Rationale**: es la conducta que los usuarios ya conocen del login (Constitución 8.4 y FR-021).
- **Alternatives considered**: ninguna relevante.

## R12. Eventos de seguridad y observabilidad (FR-016a; Constitución 5.5 y 8.7)

- **Decision**: un puerto `SecurityEventLogger` en `application/ports/` con un único método
  `record(event: SecurityEvent): void`. Los casos de uso `register` y `authenticate` lo reciben por
  inyección y registran un evento por cada resultado. El adaptador de la demo,
  `InMemorySecurityEventLogger`, guarda los eventos como objetos estructurados (`type`, `reason`,
  `occurredAt`) y ofrece `countBy(type)` como métrica. `main.tsx` crea una sola instancia y la
  comparte. Los eventos nunca llevan nombre, correo ni contraseña.
- **Rationale**: la constitución obliga a registrar los eventos de seguridad de forma estructurada
  (5.5) y a emitir logs y métricas (8.7). El login de `001` no lo hacía. Un puerto deja la
  implementación sustituible (DIP): en un despliegue real se cambia por un adaptador que envíe los
  eventos a un colector, sin tocar los casos de uso. Registrar en la capa de aplicación, y no en
  la UI, garantiza que ningún camino se salte el evento.
- **Alternatives considered**:
  - `console.info` con JSON: rompe la regla `no-console` del proyecto y no deja verificar los
    eventos en pruebas sin espiar la consola.
  - Registrar el correo con un hash para correlacionar intentos: sigue siendo un dato personal
    derivado (5.4); sin backend no aporta nada.
  - Una excepción formal a 5.5 y 8.7: el puerto cuesta poco y deja resuelto el patrón para
    cuando exista backend.
