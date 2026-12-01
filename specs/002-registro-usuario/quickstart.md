# Quickstart: Pantalla de Registro de KynWallet

Guía para comprobar de punta a punta que el registro funciona. La configuración es la misma de
`001-login-billetera` (ver `README.md`).

## Prerrequisitos

- Node.js 20 LTS o superior y npm 10 o superior.
- `npm install` ejecutado.
- `.env.local` con al menos una cuenta ficticia en `VITE_DEMO_USERS` (formato en
  `specs/001-login-billetera/contracts/auth-gateway.md`). En los escenarios se asume la cuenta
  `steven.luna@example.test`.

## Ejecutar

```bash
npm run dev
# abre http://localhost:5173/registro
```

## Verificar calidad (Constitución 9.4)

```bash
npm test                      # todas las pruebas
npx vitest run src/ui/features/registro   # solo las pruebas del registro
npm run verify                # lint, formato, tipos, cobertura ≥ 80 %, build, auditorías y secretos
```

Todos los controles deben pasar. Las pruebas se nombran con el escenario o requisito que
verifican (por ejemplo, `US2-1`, `FR-011b`).

## Escenarios de validación manual

| # | Pasos | Resultado esperado | Ref. |
|---|---|---|---|
| 1 | En `/registro`, completa "Ana Pérez", `ana.perez@example.test`, `clave-segura-1` dos veces, marca los términos y presiona "Crear cuenta" | El botón muestra "Creando cuenta…" ~1 s; llegas a `/login` con "Tu cuenta fue creada. Inicia sesión para continuar." | US1-1, US1-4 |
| 2 | Continúa del paso 1: inicia sesión con `ANA.PEREZ@example.test ` y `clave-segura-1` | Vista de bienvenida con "Ana Pérez" | US1-2, US1-6, FR-011a |
| 3 | Vuelve a `/registro` e intenta registrar `steven.luna@example.test` | "Ya existe una cuenta con este correo" con "Inicia sesión"; ambas contraseñas vacías; el foco en el correo | US2-1, US2-4 |
| 4 | Presiona "Crear cuenta" con el formulario vacío | Cinco mensajes junto a cada campo y la casilla; el foco en "Nombre completo" | US3-1 |
| 5 | Escribe contraseñas distintas y sal del campo de confirmación | "Las contraseñas no coinciden" | US2-2 |
| 6 | Completa todo correctamente salvo la casilla y envía | "Debes aceptar los términos y condiciones"; no hay espera de carga | US2-3 |
| 7 | Con datos escritos, abre "términos y condiciones" y ciérralo con Escape | El diálogo atrapa el foco; al cerrar, el foco vuelve al enlace y los datos siguen ahí | US5-4 |
| 8 | Presiona "Google" y luego "Apple" | Aviso "Próximamente"; los datos se conservan | US6-1 |
| 9 | Presiona "Inicia sesión"; luego, en el login, "Regístrate"; luego el botón atrás del navegador | `/login` sin mensaje de éxito → `/registro` vacío → `/login` | US5-1, US5-2, US5-3 |
| 10 | Tras el escenario 1, recarga `/login` e intenta entrar con la cuenta de Ana | No hay mensaje de éxito y el acceso falla con "Correo o contraseña incorrectos" | FR-011b, edge case de recarga |
| 11 | Abre `http://localhost:5173/otra-ruta` | Se muestra `/login` | edge case de ruta desconocida |
| 12 | Reduce la ventana a 320 px de ancho | Solo el formulario, sin desplazamiento horizontal | FR-023 |
| 13 | Recorre la pantalla solo con teclado | El orden sigue el contrato de UI y el foco siempre es visible | FR-021 |

Contratos de referencia: [ui-registro.md](./contracts/ui-registro.md),
[routing.md](./contracts/routing.md) y
[registration-gateway.md](./contracts/registration-gateway.md). Modelo de datos:
[data-model.md](./data-model.md).
