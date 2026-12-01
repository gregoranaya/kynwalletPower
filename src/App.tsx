import { useCallback, useEffect, useRef, useState } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { RegisterForm } from '@/ui/features/registro/RegisterForm';
import { AuthLayout } from '@/ui/layout/AuthLayout/AuthLayout';
import { BrandPanel } from '@/ui/layout/BrandPanel/BrandPanel';
import { useRoute, type Route } from '@/ui/routing/useRoute';

/** Títulos del documento por ruta (contracts/routing.md N5). */
const TITLES: Record<Route, string> = {
  '/login': 'KynWallet · Iniciar sesión',
  '/registro': 'KynWallet · Crear cuenta',
};

type AppProps = {
  authenticate: Authenticate;
  register: Register;
};

export function App({ authenticate, register }: AppProps) {
  const { route, navigate } = useRoute();
  // data-model.md, estado de la aplicación: solo en memoria, no sobrevive a la recarga (FR-011b).
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [previousRoute, setPreviousRoute] = useState(route);

  // M4: el mensaje se limpia al salir de /login (también con atrás y adelante del navegador).
  if (route !== previousRoute) {
    setPreviousRoute(route);
    if (route !== '/login') setSuccessMessage(null);
  }

  const containerRef = useRef<HTMLDivElement>(null);
  /** Última ruta enfocada: evita mover el foco en la carga inicial (también con StrictMode). */
  const focusedRoute = useRef(route);
  /** N6: al llegar tras el registro, LoginForm enfoca el correo en lugar del h1. */
  const skipHeadingFocus = useRef(false);

  // N5: título por ruta y foco en el h1 al cambiar de pantalla (no en la carga inicial ni en N6,
  // donde LoginForm enfoca el correo).
  useEffect(() => {
    document.title = TITLES[route];
    if (focusedRoute.current === route) return;
    focusedRoute.current = route;
    if (skipHeadingFocus.current) {
      skipHeadingFocus.current = false;
      return;
    }
    containerRef.current?.querySelector<HTMLElement>('h1')?.focus();
  }, [route]);

  const handleRegistered = useCallback(() => {
    setSuccessMessage(MESSAGES.REGISTRATION_SUCCESS);
    skipHeadingFocus.current = true;
    navigate('/login');
  }, [navigate]);

  const goToLogin = useCallback(() => navigate('/login'), [navigate]);
  const goToRegister = useCallback(() => navigate('/registro'), [navigate]);

  return <div ref={containerRef}>{renderScreen()}</div>;

  function renderScreen() {
    if (route === '/registro') {
      return (
        <AuthLayout
          brand={
            <BrandPanel
              title={
                <>
                  Comienza tu
                  <br />
                  camino financiero.
                </>
              }
              subtitle="Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar."
              hideOnMobile
            />
          }
        >
          <RegisterForm
            register={register}
            onRegistered={handleRegistered}
            onNavigateToLogin={goToLogin}
          />
        </AuthLayout>
      );
    }

    return (
      <AuthLayout
        brand={
          <BrandPanel
            title={
              <>
                Tu dinero,
                <br />
                sin fronteras.
              </>
            }
            subtitle="Envía, recibe y paga en segundos. Una billetera pensada para tu día a día."
          />
        }
      >
        <LoginForm
          authenticate={authenticate}
          successMessage={successMessage}
          onNavigateToRegister={goToRegister}
        />
      </AuthLayout>
    );
  }
}
