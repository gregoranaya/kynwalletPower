# Feature Specification: Pantalla de Registro de KynWallet

**Feature Branch**: `002-registro-usuario`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Pantalla 04 · Registro de KynWallet (billetera virtual), según el
prototipo de Figma (archivo "Billetera Virtual - Prototipos", nodo 31:2). Layout de escritorio en
dos columnas: a la izquierda un panel de marca con degradado naranja, logo KynWallet, titular
"Comienza tu camino financiero.", subtítulo "Crea tu cuenta en minutos y empieza a enviar, recibir
y administrar tu dinero desde cualquier lugar." y una tarjeta de ejemplo "Kyn Card" (5294 ••••
•••• 4827, STEVEN LUNA, 12/29). A la derecha el formulario "Crea tu cuenta" / "Completa tus datos
para comenzar" con los campos: Nombre completo (placeholder "Ej: Diego Martínez"), Correo
electrónico (placeholder "tucorreo@ejemplo.com"), Contraseña (enmascarada, con icono de ojo para
mostrar/ocultar), Confirmar contraseña (enmascarada, con icono de ojo). Checkbox "Acepto los
términos y condiciones" con enlace a los términos. Botón principal "Crear cuenta". Separador "o
regístrate con" y botones de registro social "Google" y "Apple". Pie: "¿Ya tienes cuenta? Inicia
sesión" con enlace a la pantalla de inicio de sesión. Idioma de la interfaz: español."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`). Compuesto por un panel de
marca (logo KynWallet, titular "Comienza tu camino financiero.", texto de apoyo y tarjeta
ilustrativa "Kyn Card") y un panel de formulario ("Crea tu cuenta", campos Nombre completo, Correo
electrónico, Contraseña y Confirmar contraseña con control de visibilidad, casilla de términos y
condiciones, botón "Crear cuenta", registro con Google y Apple, y enlace "Inicia sesión").

**Relación con otras funcionalidades**: continúa la demostración de `001-login-billetera`.
Comparte su panel de marca, sus componentes de formulario y sus reglas de validación de correo y
contraseña. Habilita el enlace "Regístrate" del login, que en `001` solo mostraba un aviso.

**Requisitos funcionales del negocio** (entregados por el usuario, 2026-12-01):

1. Formulario con los campos: nombre completo, correo electrónico, contraseña y confirmar
   contraseña.
2. Checkbox de aceptación de términos y condiciones.
3. Botón "Crear cuenta" que valide todos los campos antes de enviar.
4. Botones de Google y Apple que muestren alert "Próximamente".
5. Link "¿Ya tienes cuenta? Inicia sesión" que lleve a /login.
6. Registro exitoso → redirige a /login con mensaje de éxito.
7. Validaciones inline: correo válido, contraseña mínimo 8 caracteres, contraseñas coinciden,
   todos los campos obligatorios.
8. Responsive: desktop (2 paneles) y mobile (solo formulario).

## Clarifications

### Session 2026-12-01

- Q: Tras un registro exitoso, ¿qué ve la persona? → A: Se redirige a `/login` con un mensaje de
  éxito, y en esa pantalla puede iniciar sesión con la cuenta recién creada mientras no recargue
  la página (opción B; coincide con el requisito de negocio 6).
- Q: ¿El registro con Google y Apple forma parte del alcance? → A: No. Los botones muestran el
  aviso "Próximamente" (requisito de negocio 4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como persona que aún no tiene cuenta en KynWallet, quiero registrar mi nombre, mi correo y una
contraseña, para empezar a usar la billetera.

**Why this priority**: es el propósito central de la pantalla; sin este flujo no existe valor
demostrable.

**Independent Test**: se completan los cuatro campos con datos válidos de una persona nueva, se
marca la casilla de términos, se presiona "Crear cuenta", se verifica la redirección a `/login`
con el mensaje de éxito y se inicia sesión con la cuenta recién creada.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** la persona completa los cuatro campos con
   datos válidos, marca "Acepto los términos y condiciones" y presiona "Crear cuenta", **Then** la
   cuenta se registra y la persona es redirigida a `/login`, donde se muestra el mensaje "Tu
   cuenta fue creada. Inicia sesión para continuar."
2. **Given** la persona fue redirigida a `/login` tras registrarse, **When** ingresa el correo y
   la contraseña de su cuenta nueva y presiona "Iniciar sesión", **Then** accede a la vista de
   bienvenida con su nombre completo, como cualquier cuenta de demostración.
3. **Given** el mensaje de éxito en `/login`, **When** la persona modifica algún campo del login
   o intenta iniciar sesión, **Then** el mensaje de éxito desaparece.
4. **Given** el formulario enviado con datos válidos, **When** el registro simulado está en
   curso, **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no
   admite envíos adicionales.
5. **Given** la persona está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
6. **Given** la persona escribe el correo con mayúsculas o espacios al inicio o al final, **When**
   la cuenta se registra, **Then** el correo se guarda sin espacios periféricos y en minúsculas.

---

### User Story 2 - Impedir registros inválidos o duplicados (Priority: P1)

Como persona que se registra, quiero que el sistema me indique con claridad por qué no se pudo
crear mi cuenta, para corregirlo e intentarlo de nuevo.

**Why this priority**: un registro que acepta correos repetidos, contraseñas que no coinciden o
la falta de aceptación de los términos deja a la demostración en un estado inconsistente.

**Independent Test**: se intenta registrar un correo que ya pertenece a una cuenta de
demostración, luego con contraseñas distintas y luego sin marcar los términos, y se verifica el
mensaje de cada caso.

**Acceptance Scenarios**:

1. **Given** un correo que ya pertenece a una cuenta (de demostración o registrada en esta
   sesión), **When** la persona presiona "Crear cuenta", **Then** no se crea la cuenta, se muestra
   "Ya existe una cuenta con este correo" y se ofrece el enlace "Inicia sesión".
2. **Given** que "Contraseña" y "Confirmar contraseña" no coinciden, **When** la persona envía el
   formulario, **Then** se muestra "Las contraseñas no coinciden" junto a "Confirmar contraseña"
   y no se ejecuta el registro.
3. **Given** la casilla de términos sin marcar, **When** la persona envía el formulario, **Then**
   se muestra "Debes aceptar los términos y condiciones" junto a la casilla y no se ejecuta el
   registro.
4. **Given** un intento rechazado, **When** se muestra el error, **Then** el nombre y el correo
   se conservan, los dos campos de contraseña se vacían y el foco se coloca en el campo
   "Correo electrónico" si el correo ya existe, o en "Nombre completo" si el servicio no está
   disponible.

---

### User Story 3 - Validar los campos antes de enviar (Priority: P2)

Como persona que se registra, quiero que el formulario me indique qué datos faltan o tienen
formato incorrecto antes de intentar el registro, para corregir errores rápidamente.

**Why this priority**: mejora la usabilidad y evita intentos de registro innecesarios, pero el
flujo principal (P1) es demostrable sin ella.

**Independent Test**: se envía el formulario vacío y luego con un correo mal formado y una
contraseña corta, y se verifican los mensajes asociados a cada campo.

**Acceptance Scenarios**:

1. **Given** todos los campos vacíos y la casilla de términos sin marcar, **When** la persona
   presiona "Crear cuenta", **Then** se muestran "Ingresa tu nombre completo", "Ingresa tu correo
   electrónico", "Ingresa tu contraseña", "Confirma tu contraseña" y "Debes aceptar los términos
   y condiciones" junto a cada campo y a la casilla, no se ejecuta el registro y el foco se mueve
   al primer campo con error.
2. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** la
   persona sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
3. **Given** una contraseña con menos de 8 caracteres, **When** la persona sale del campo o envía
   el formulario, **Then** se muestra "La contraseña debe tener al menos 8 caracteres".
4. **Given** un campo con mensaje de validación, **When** la persona corrige el valor, **Then** el
   mensaje de ese campo desaparece.
5. **Given** que la persona cambia "Contraseña" después de haber completado "Confirmar
   contraseña", **When** sale del campo, **Then** la coincidencia se vuelve a evaluar.
6. **Given** un campo con error, **When** un lector de pantalla lee el campo, **Then** se anuncia
   el mensaje de error asociado.

---

### User Story 4 - Mostrar u ocultar las contraseñas (Priority: P3)

Como persona que se registra, quiero ver temporalmente lo que escribí en cada campo de
contraseña, para confirmar que lo ingresé bien y que ambos coinciden.

**Why this priority**: es una mejora de conveniencia presente en el diseño, no imprescindible
para el registro.

**Independent Test**: se escribe una contraseña en cada campo, se activa el control de
visibilidad de cada uno y se verifica que solo ese campo cambia.

**Acceptance Scenarios**:

1. **Given** una contraseña ingresada y oculta, **When** la persona activa el control de
   visibilidad de ese campo, **Then** el texto se muestra legible y el control indica "Ocultar
   contraseña".
2. **Given** la contraseña visible, **When** la persona vuelve a activar el control, **Then** el
   texto se oculta y el control indica "Mostrar contraseña".
3. **Given** ambos campos de contraseña, **When** la persona muestra uno de ellos, **Then** el
   otro conserva su propio estado.
4. **Given** el control de visibilidad, **When** la persona lo opera solo con teclado, **Then**
   puede alcanzarlo y activarlo, y su estado es anunciado por tecnologías de asistencia.

---

### User Story 5 - Navegar entre registro, inicio de sesión y términos (Priority: P3)

Como persona que ya tiene cuenta o que quiere leer las condiciones, quiero moverme entre la
pantalla de registro, la de inicio de sesión y los términos, sin perder lo que ya escribí.

**Why this priority**: conecta esta pantalla con el login existente y permite un consentimiento
informado, pero es navegación de apoyo.

**Independent Test**: se activa cada enlace y se verifica el destino; al cerrar los términos, el
formulario conserva sus datos.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** la persona activa "Inicia sesión", **Then** se
   navega a `/login` y se muestra la pantalla de inicio de sesión de `001-login-billetera`, sin
   mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** la persona activa "Regístrate", **Then** se
   navega a `/registro` y se muestra el formulario de registro vacío.
3. **Given** la persona usa los botones atrás y adelante del navegador, **When** se mueve entre
   `/login` y `/registro`, **Then** se muestra la pantalla correspondiente a cada dirección.
4. **Given** un formulario parcialmente completado, **When** la persona activa "términos y
   condiciones", **Then** puede leer los términos y, al cerrarlos, encuentra el formulario con los
   datos que ya había escrito y el foco vuelve al enlace.

---

### User Story 6 - Elementos del diseño fuera del alcance de la demostración (Priority: P3)

Como persona que usa la demostración, quiero que los botones "Google" y "Apple" me informen que
no están disponibles, para no quedar con la impresión de un error.

**Why this priority**: mantiene la fidelidad al diseño sin ampliar el alcance funcional (YAGNI),
con el mismo criterio que `001-login-billetera`.

**Independent Test**: se activa cada botón y se verifica el aviso informativo.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** la persona activa "Google" o "Apple", **Then** se
   muestra el aviso "Próximamente" y el formulario conserva los datos ingresados.

---

### Edge Cases

- La persona presiona "Crear cuenta" varias veces seguidas: solo se procesa un intento y se crea
  una sola cuenta.
- El nombre contiene tildes, eñes, apóstrofes o guiones (por ejemplo, "María José Núñez-O'Brien"):
  se acepta.
- El nombre tiene solo espacios: se trata como vacío. Los espacios al inicio y al final se
  ignoran.
- El correo coincide con una cuenta existente salvo por mayúsculas o espacios: se considera el
  mismo correo y se rechaza como duplicado.
- Las contraseñas contienen espacios: se respetan tal cual, sin recortarlos, también al comparar
  ambos campos.
- Nombre, correo o contraseña exceden su longitud máxima (nombre > 80, correo > 254, contraseña >
  128 caracteres): se rechaza con mensaje de validación y no se ejecuta el registro.
- La persona pega texto en los campos, incluidas las contraseñas: se acepta y se valida igual que
  el texto escrito.
- La configuración de cuentas de demostración no está disponible: la pantalla se carga
  normalmente y, al presionar "Crear cuenta" con datos válidos, muestra "Servicio de registro no
  disponible. Intenta más tarde." sin exponer detalles internos.
- La persona recarga la página después de registrarse: las cuentas creadas en la sesión se
  pierden (no existe persistencia) y `/login` se muestra sin mensaje de éxito.
- La persona entra directamente a una dirección desconocida: se muestra la pantalla de inicio de
  sesión.
- Ventana estrecha (dispositivo móvil): el formulario permanece completamente utilizable sin
  desplazamiento horizontal.

## Requirements *(mandatory)*

### Functional Requirements

**Contenido y presentación**

- **FR-001**: La pantalla DEBE reproducir la estructura, textos y jerarquía visual del diseño de
  referencia de Figma (`04 · Registro`), aplicando los tokens y componentes ya usados en
  `001-login-billetera`.
- **FR-002**: La tarjeta "Kyn Card" DEBE ser solo ilustrativa: sus datos (5294 •••• •••• 4827,
  STEVEN LUNA, 12/29) son fijos de ejemplo y no se asocian a ninguna cuenta.
- **FR-003**: La pantalla DEBE permitir ingresar nombre completo, correo electrónico, contraseña y
  confirmación de contraseña, con las etiquetas y los placeholders del diseño ("Ej: Diego
  Martínez", "tucorreo@ejemplo.com").

**Validación**

- **FR-004**: El sistema DEBE validar que el nombre completo sea obligatorio, tenga entre 2 y 80
  caracteres sin contar los espacios periféricos y contenga solo letras (incluidas tildes y eñes),
  espacios, apóstrofes y guiones.
- **FR-005**: El sistema DEBE validar el correo con las mismas reglas que `001-login-billetera`:
  obligatorio, formato de correo válido y máximo 254 caracteres, ignorando espacios periféricos.
- **FR-006**: El sistema DEBE validar la contraseña con las mismas reglas que
  `001-login-billetera`: obligatoria y de 8 a 128 caracteres.
- **FR-007**: El sistema DEBE validar que "Confirmar contraseña" sea obligatoria y coincida
  exactamente con "Contraseña".
- **FR-008**: El sistema DEBE exigir que la casilla "Acepto los términos y condiciones" esté
  marcada; la casilla DEBE aparecer desmarcada al cargar la pantalla.
- **FR-009**: El sistema DEBE mostrar los mensajes de validación junto al campo correspondiente,
  al salir del campo y al intentar enviar, y DEBE ocultarlos cuando el valor se corrija.
- **FR-010**: El sistema NO DEBE ejecutar el registro mientras existan errores de validación.

**Registro simulado**

- **FR-011**: El sistema DEBE simular el registro sin servicios backend ni base de datos,
  rechazando correos que ya pertenezcan a una cuenta de demostración o a una cuenta registrada en
  la misma sesión. Ante un registro exitoso, el sistema DEBE redirigir a `/login` y mostrar ahí el
  mensaje de éxito "Tu cuenta fue creada. Inicia sesión para continuar.", anunciado
  automáticamente por tecnologías de asistencia.
- **FR-011a**: La pantalla de inicio de sesión DEBE aceptar las cuentas creadas en la sesión con
  las mismas reglas que las cuentas de demostración, mostrando el nombre completo registrado en
  la vista de bienvenida.
- **FR-011b**: El mensaje de éxito DEBE mostrarse solo al llegar a `/login` desde un registro
  exitoso; NO DEBE mostrarse al entrar a `/login` por otro camino ni tras recargar la página.
- **FR-012**: El registro simulado DEBE incluir una espera breve (aprox. 1 segundo) con indicador
  de carga, durante la cual el envío queda deshabilitado.
- **FR-013**: Ante un correo duplicado, el sistema DEBE mostrar "Ya existe una cuenta con este
  correo" junto con un acceso a "Inicia sesión", sin revelar ningún otro dato de esa cuenta.
- **FR-014**: Las cuentas creadas DEBEN existir solo en memoria durante la sesión del navegador;
  NO DEBEN guardarse en el almacenamiento del navegador, en URL ni en registros de diagnóstico.
- **FR-015**: El sistema NO DEBE registrar ni mostrar las contraseñas en mensajes, registros de
  diagnóstico, URL ni almacenamiento del navegador.
- **FR-016**: Tras un intento rechazado, el sistema DEBE conservar el nombre y el correo, vaciar
  ambos campos de contraseña y mover el foco a "Correo electrónico" si el correo ya existe, o a
  "Nombre completo" si el servicio no está disponible.
- **FR-016a**: El sistema DEBE registrar como eventos de seguridad estructurados cada registro
  exitoso y cada registro rechazado (con el motivo), y también cada inicio de sesión exitoso o
  fallido de `001-login-billetera` (Constitución 5.5 y 8.7). Los eventos NO DEBEN incluir
  nombre, correo, contraseña ni ningún otro dato personal.

**Contraseñas**

- **FR-017**: Los campos "Contraseña" y "Confirmar contraseña" DEBEN ocultar los caracteres por
  defecto y ofrecer, cada uno, un control accesible e independiente para mostrarlos u ocultarlos.

**Términos y navegación**

- **FR-018**: El enlace "términos y condiciones" DEBE mostrar el texto de los términos sin salir
  de la pantalla de registro ni perder los datos ingresados.
- **FR-019**: La pantalla de registro DEBE estar disponible en la dirección `/registro` y la de
  inicio de sesión en `/login`. El enlace "¿Ya tienes cuenta? Inicia sesión" DEBE llevar a
  `/login`, y el enlace "Regístrate" del login DEBE llevar a `/registro` (reemplaza el aviso
  "Función no disponible" que `001` definía para "Regístrate"). Las direcciones DEBEN funcionar
  con los botones atrás y adelante del navegador.
- **FR-020**: Los botones "Google" y "Apple" DEBEN mostrarse según el diseño y, al activarse,
  mostrar el aviso "Próximamente", sin perder los datos del formulario.

**Accesibilidad, adaptación y errores**

- **FR-021**: El formulario DEBE poder enviarse con la tecla Enter y operarse completamente con
  teclado, con orden de foco lógico y foco visible.
- **FR-022**: La pantalla DEBE cumplir WCAG 2.1 nivel AA: etiquetas asociadas a cada campo y a la
  casilla, errores anunciados por tecnologías de asistencia, mensajes de resultado anunciados de
  forma automática y contraste suficiente.
- **FR-023**: La pantalla DEBE adaptarse a anchos desde 320 px hasta escritorio sin
  desplazamiento horizontal: en escritorio DEBE mostrar los dos paneles (marca y formulario) y en
  móvil DEBE mostrar solo el formulario, ocultando el panel de marca.
- **FR-024**: Los errores inesperados DEBEN mostrarse con un mensaje comprensible para la persona,
  sin revelar detalles técnicos.

### Key Entities

- **Cuenta de demostración**: la misma entidad de `001-login-billetera` (correo único sin
  distinguir mayúsculas, contraseña y nombre del titular). Las cuentas creadas en esta pantalla
  se agregan al conjunto de la sesión con el nombre completo como nombre del titular.
- **Solicitud de registro**: datos ingresados en el formulario (nombre, correo, contraseña,
  confirmación y aceptación de términos) y su resultado: error de validación, correo duplicado o
  registro exitoso. No se persiste.
- **Evento de seguridad**: registro estructurado de un resultado de registro o de inicio de
  sesión. Atributos: tipo de evento, motivo (cuando es un rechazo o un fallo) y fecha y hora. No
  contiene datos personales. Vive en memoria durante la sesión.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona nueva completa el registro en menos de 60 segundos desde que la
  pantalla se muestra.
- **SC-002**: El resultado de un intento (registro exitoso o error) se muestra en un máximo de 2
  segundos tras presionar "Crear cuenta".
- **SC-003**: El 100 % de los escenarios de aceptación de las historias P1 y P2 se verifican
  mediante pruebas automatizadas que pasan.
- **SC-004**: Ningún correo queda asociado a más de una cuenta durante la sesión.
- **SC-005**: El 90 % de los participantes de una prueba de usabilidad completa el registro en el
  primer intento sin asistencia.
- **SC-006**: La pantalla no presenta incumplimientos WCAG 2.1 AA en una auditoría automatizada
  de accesibilidad y es operable solo con teclado.
- **SC-007**: La revisión visual frente al diseño de Figma no detecta diferencias en textos,
  orden de elementos ni jerarquía visual.
- **SC-008**: El análisis de secretos no detecta credenciales en el código fuente versionado.

## Assumptions

- La demostración sigue siendo exclusivamente del lado del cliente: no hay backend, base de
  datos, envío de correos, verificación de correo ni sesión persistente.
- Las cuentas de demostración de `001-login-billetera` (configuración externa) son el punto de
  partida para detectar correos duplicados.
- La política de contraseña (8 a 128 caracteres) es la misma del login; la demo no implementa
  reglas de complejidad adicionales.
- El texto de los términos y condiciones es un texto de ejemplo de la demostración; no se
  registra la versión ni la fecha de aceptación, porque no hay persistencia.
- El registro con Google y Apple, la verificación de identidad (KYC) y la verificación de correo
  quedan fuera del alcance.
- El "alert 'Próximamente'" del requisito de negocio 4 se interpreta como un aviso accesible
  dentro de la página (el mismo patrón de avisos de `001-login-billetera`), no como un diálogo
  nativo del navegador.
- La dirección de la pantalla de registro es `/registro`; los requisitos de negocio solo fijan
  `/login`.
- El nombre completo tiene un máximo de 80 caracteres, igual que el nombre del titular de las
  cuentas de demostración de `001-login-billetera`.
- El idioma de la interfaz es español.
- No existen BRD ni ARD para esta funcionalidad; si se incorporan, esta especificación DEBE
  alinearse con ellos (Constitución, Principio VI).
- El diseño de referencia corresponde a escritorio (1440 × 1024); los estados de error y carga y
  la adaptación a móvil se derivan del mismo diseño y de `001-login-billetera`.
