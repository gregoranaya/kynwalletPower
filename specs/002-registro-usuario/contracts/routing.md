# Contract: Rutas y navegación

Contrato entre `App`, las pantallas y el navegador (FR-011, FR-011b, FR-019; research R1 y R2).

## Rutas

| Dirección | Pantalla | Título del documento |
|---|---|---|
| `/login` | Inicio de sesión (`001-login-billetera`) | "Iniciar sesión · KynWallet" |
| `/registro` | Registro (esta funcionalidad) | "Crear cuenta · KynWallet" |
| Cualquier otra (incluida `/`) | Se reemplaza por `/login` sin agregar una entrada al historial | — |

## Hook `useRoute`

```ts
// src/ui/routing/useRoute.ts
export type Route = '/login' | '/registro';
export function useRoute(): { route: Route; navigate: (to: Route) => void };
```

| # | Dado | Resultado |
|---|---|---|
| N1 | Carga inicial en `/registro` | `route === '/registro'` |
| N2 | Carga inicial en una ruta desconocida | `history.replaceState` a `/login`; `route === '/login'` |
| N3 | `navigate('/login')` | `history.pushState` a `/login`; `route` se actualiza |
| N4 | El usuario pulsa atrás o adelante (`popstate`) | `route` refleja la nueva dirección (US5-3) |
| N5 | Cambio de ruta | `document.title` cambia según la tabla, y el foco va al título (`h1`) de la pantalla nueva, salvo en N6 |
| N6 | Llegada a `/login` tras un registro exitoso | El foco va al campo "Correo electrónico" y el mensaje de éxito se anuncia por `role=status` |

## Mensaje de éxito

| # | Dado | Resultado |
|---|---|---|
| M1 | Registro exitoso | `App` asigna `successMessage = "Tu cuenta fue creada. Inicia sesión para continuar."` y llama a `navigate('/login')` |
| M2 | `/login` con `successMessage` | `LoginForm` lo muestra con `Alert tone="info"` |
| M3 | La persona edita un campo del login o envía el formulario | El mensaje desaparece (US1-3) |
| M4 | La persona sale de `/login` (por ejemplo a `/registro`) | `App` limpia `successMessage` |
| M5 | Recarga de la página o entrada directa a `/login` | No hay mensaje (FR-011b) |
| M6 | Cualquier caso | El mensaje y los datos de la cuenta NO DEBEN aparecer en la URL, en `history.state` ni en el almacenamiento del navegador |

## Despliegue

El servidor debe devolver `index.html` para `/login` y `/registro`. `vite` y `vite preview` ya lo
hacen; cualquier hosting estático futuro necesita la misma regla de reescritura.
