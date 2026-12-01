import { useCallback, useEffect, useState } from 'react';

/** Rutas de la app (data-model.md, estado de la aplicación `route`; contracts/routing.md). */
export type Route = '/login' | '/registro';

const ROUTES: readonly Route[] = ['/login', '/registro'];
const DEFAULT_ROUTE: Route = '/login';

function isRoute(path: string): path is Route {
  return (ROUTES as readonly string[]).includes(path);
}

/** Lee la ruta actual; una ruta desconocida se reemplaza por /login sin agregar historial (N2). */
function resolveCurrentRoute(): Route {
  const path = window.location.pathname;
  if (isRoute(path)) return path;
  window.history.replaceState(null, '', DEFAULT_ROUTE);
  return DEFAULT_ROUTE;
}

/** Enrutador mínimo sobre la History API (research.md R1). */
export function useRoute(): { route: Route; navigate: (to: Route) => void } {
  const [route, setRoute] = useState<Route>(resolveCurrentRoute);

  useEffect(() => {
    const onPopState = () => setRoute(resolveCurrentRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: Route) => {
    window.history.pushState(null, '', to);
    setRoute(to);
  }, []);

  return { route, navigate };
}
