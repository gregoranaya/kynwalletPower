# Contract: Interfaz de usuario de la pantalla de registro

Contrato observable por el usuario y por las pruebas (RTL consulta por rol y nombre accesible).
Textos exactos en español, tal como figuran en el diseño de Figma (nodo `31:2`) y en la spec. La
columna "Req." traza cada elemento a los requisitos de negocio (N1–N8) y a los de la spec (FR).

## Formulario

| Elemento | Rol / nombre accesible | Notas | Req. |
|---|---|---|---|
| Título | `heading` nivel 1 "Crea tu cuenta" | Subtítulo "Completa tus datos para comenzar" | FR-001 |
| Nombre | `textbox` "Nombre completo" | `autocomplete=name`, placeholder "Ej: Diego Martínez" | N1, FR-003 |
| Correo | `textbox` "Correo electrónico" | `type=email`, `autocomplete=email`, placeholder "tucorreo@ejemplo.com" | N1, FR-003 |
| Contraseña | campo con etiqueta "Contraseña" | `type=password` (o `text` si es visible), `autocomplete=new-password`, placeholder "••••••••" | N1, FR-017 |
| Confirmación | campo con etiqueta "Confirmar contraseña" | Igual que contraseña, `autocomplete=new-password` | N1, FR-017 |
| Visibilidad (×2) | `button` "Mostrar contraseña" / "Ocultar contraseña" | Uno por campo, independientes; `aria-pressed` refleja el estado | FR-017 |
| Términos | `checkbox` "Acepto los términos y condiciones" | Desmarcada al cargar | N2, FR-008 |
| Enlace de términos | `button` "términos y condiciones" | Al lado de la casilla, fuera de su etiqueta; abre el diálogo | FR-018 |
| Enviar | `button` "Crear cuenta" | En carga: `aria-busy=true`, deshabilitado, texto "Creando cuenta…" | N3, FR-012 |
| Separador | texto "o regístrate con" | Decorativo | FR-001 |
| Google / Apple | `button` "Google", `button` "Apple" | Muestran el aviso "Próximamente" | N4, FR-020 |
| Inicio de sesión | `button` "Inicia sesión" precedido por "¿Ya tienes cuenta?" | Navega a `/login` | N5, FR-019 |

**Errores por campo** (N7, FR-009): texto bajo el campo o la casilla, vinculado con
`aria-describedby`, y el control lleva `aria-invalid=true`. Se muestran al salir del campo y al
enviar, y desaparecen al corregir.

| Campo | Mensajes |
|---|---|
| Nombre completo | "Ingresa tu nombre completo" · "Ingresa un nombre válido" · "El nombre no puede superar 80 caracteres" |
| Correo electrónico | "Ingresa tu correo electrónico" · "Ingresa un correo electrónico válido" |
| Contraseña | "Ingresa tu contraseña" · "La contraseña debe tener al menos 8 caracteres" · "La contraseña no puede superar 128 caracteres" |
| Confirmar contraseña | "Confirma tu contraseña" · "Las contraseñas no coinciden" |
| Términos | "Debes aceptar los términos y condiciones" |

**Mensajes globales**:

| Caso | Rol | Texto | Req. |
|---|---|---|---|
| Correo ya registrado | `alert` | "Ya existe una cuenta con este correo" + `button` "Inicia sesión" | FR-013 |
| No disponible | `alert` | "Servicio de registro no disponible. Intenta más tarde." | FR-024 |
| Google / Apple | `status` | "Próximamente" | N4 |

## Diálogo de términos

| Elemento | Rol / nombre accesible | Notas |
|---|---|---|
| Diálogo | `dialog` modal "Términos y condiciones" | Abre con el enlace; Escape lo cierra |
| Contenido | Texto de ejemplo de la demostración | — |
| Cerrar | `button` "Cerrar" | Al cerrar, el foco vuelve a "términos y condiciones" y el formulario conserva sus datos (US5-4) |

## Pantalla de inicio de sesión tras el registro

| Elemento | Rol | Texto | Req. |
|---|---|---|---|
| Mensaje de éxito | `status` | "Tu cuenta fue creada. Inicia sesión para continuar." | N6, FR-011 |

Ver `routing.md` (M1–M6) para cuándo aparece y desaparece.

## Panel de marca

Logo "KynWallet", titular "Comienza tu camino financiero.", texto "Crea tu cuenta en minutos y
empieza a enviar, recibir y administrar tu dinero desde cualquier lugar." y la tarjeta ilustrativa
"Kyn Card" (decorativa, `aria-hidden=true`). Desde 960 px se ven los dos paneles; por debajo de
960 px el panel completo se oculta y solo queda el formulario (N8, FR-023).

## Teclado

Orden de tabulación: nombre → correo → contraseña → visibilidad → confirmación → visibilidad →
casilla → términos y condiciones → crear cuenta → Google → Apple → inicia sesión. Enter en
cualquier campo de texto envía el formulario. El foco siempre es visible (anillo de 2 px con
contraste ≥ 3:1, igual que en `001`).
