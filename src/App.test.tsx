import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthenticate } from '@/application/authenticate';
import { createRegister } from '@/application/register';
import { DemoAccountStore } from '@/infrastructure/DemoAccountStore';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { InMemorySecurityEventLogger } from '@/infrastructure/InMemorySecurityEventLogger';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { App } from './App';

beforeEach(() => {
  window.history.replaceState(null, '', '/login');
});

/** App con los casos de uso reales sobre un almacén compartido (sin espera simulada). */
function renderRealApp() {
  const store = new DemoAccountStore([TEST_ACCOUNT]);
  const logger = new InMemorySecurityEventLogger();
  const authenticate = createAuthenticate(new InMemoryAuthGateway(store, { delayMs: 0 }), logger);
  const register = createRegister(new InMemoryRegistrationGateway(store, { delayMs: 0 }), logger);
  const view = render(<App authenticate={authenticate} register={register} />);
  return { ...view, store, logger, authenticate, register };
}

async function registerAna(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez');
  await user.type(screen.getByLabelText('Correo electrónico'), 'ana.perez@example.test');
  await user.type(screen.getByLabelText('Contraseña'), 'clave-segura-1');
  await user.type(screen.getByLabelText('Confirmar contraseña'), 'clave-segura-1');
  await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

const SUCCESS = 'Tu cuenta fue creada. Inicia sesión para continuar.';

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  it('vista de login sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={createRegisterStub().register} />,
    );
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={createRegisterStub().register} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={createRegisterStub().register} />,
    );
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });
});

describe('App · US1 registro de punta a punta (FR-011, FR-011a, contracts/routing.md)', () => {
  it('M1/M2/N6: registrarse lleva a /login con el mensaje de éxito y el foco en el correo', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    renderRealApp();
    await registerAna(user);
    expect(await screen.findByRole('status')).toHaveTextContent(SUCCESS);
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' })).toBeVisible();
    expect(screen.getByLabelText('Correo electrónico')).toHaveFocus();
  });

  it('US1-2: inicia sesión con la cuenta nueva (correo con mayúsculas y espacios)', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    renderRealApp();
    await registerAna(user);
    await screen.findByRole('status');
    await user.type(screen.getByLabelText('Correo electrónico'), ' ANA.PEREZ@example.test ');
    await user.type(screen.getByLabelText('Contraseña'), 'clave-segura-1');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(
      await screen.findByRole('heading', { name: '¡Bienvenido, Ana Pérez!' }),
    ).toBeInTheDocument();
  });

  it('M5 (FR-011b): al montar de nuevo en /login no hay mensaje de éxito', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    const { unmount } = renderRealApp();
    await registerAna(user);
    await screen.findByRole('status');
    unmount();
    renderRealApp();
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });
});

describe('App · US5 navegación (contracts/routing.md)', () => {
  it('US5-1: "Inicia sesión" en /registro lleva a /login sin mensaje de éxito', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    renderRealApp();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' })).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('US5-2: "Regístrate" lleva a /registro con el formulario vacío', async () => {
    const user = userEvent.setup();
    renderRealApp();
    await user.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(window.location.pathname).toBe('/registro');
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('');
  });

  it('US5-3: atrás del navegador (popstate) vuelve a la pantalla anterior', async () => {
    const user = userEvent.setup();
    renderRealApp();
    await user.click(screen.getByRole('button', { name: 'Regístrate' }));
    act(() => {
      window.history.replaceState(null, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' })).toBeVisible();
  });

  it('N2: una ruta desconocida muestra el login', () => {
    window.history.replaceState(null, '', '/otra-ruta');
    renderRealApp();
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' })).toBeVisible();
  });

  it('N5: cambia el título del documento y enfoca el h1 de la pantalla nueva', async () => {
    const user = userEvent.setup();
    renderRealApp();
    expect(document.title).toBe('KynWallet · Iniciar sesión');
    await user.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(document.title).toBe('KynWallet · Crear cuenta');
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(document.title).toBe('KynWallet · Iniciar sesión');
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' })).toHaveFocus();
  });

  it('M4: ir de /login con mensaje a /registro y volver no muestra el mensaje', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    renderRealApp();
    await registerAna(user);
    await screen.findByText(SUCCESS);
    await user.click(screen.getByRole('button', { name: 'Regístrate' }));
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });

  it('M6 (FR-014, FR-015): tras registrarse no queda nada en el navegador ni en la URL', async () => {
    window.history.replaceState(null, '', '/registro');
    localStorage.clear();
    sessionStorage.clear();
    const user = userEvent.setup();
    renderRealApp();
    await registerAna(user);
    await screen.findByText(SUCCESS);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(window.history.state).toBeNull();
    expect(window.location.href).toBe(`${window.location.origin}/login`);
  });
});

describe('App · accesibilidad del registro (FR-022, SC-006)', () => {
  it('SC-006: /registro en estado inicial sin violaciones', async () => {
    window.history.replaceState(null, '', '/registro');
    const { container } = renderRealApp();
    await expectNoA11yViolations(container);
  });

  it('SC-006: /registro con errores y aviso visibles sin violaciones', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    const { container } = renderRealApp();
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await user.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('SC-006: /registro con correo duplicado sin violaciones', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    const { container } = renderRealApp();
    await user.type(screen.getByLabelText('Nombre completo'), 'Steven Luna');
    await user.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await user.type(screen.getByLabelText('Contraseña'), 'clave-segura-1');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'clave-segura-1');
    await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await screen.findByRole('alert');
    await expectNoA11yViolations(container);
  });

  it('SC-006: /registro con el diálogo de términos abierto sin violaciones', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    const { container } = renderRealApp();
    await user.click(screen.getByRole('button', { name: 'términos y condiciones' }));
    await expectNoA11yViolations(container);
  });

  it('SC-006: /login con el mensaje de éxito sin violaciones', async () => {
    window.history.replaceState(null, '', '/registro');
    const user = userEvent.setup();
    const { container } = renderRealApp();
    await registerAna(user);
    await screen.findByText(SUCCESS);
    await expectNoA11yViolations(container);
  });
});

describe('App · foco en la carga inicial', () => {
  it('N5: con StrictMode, la carga inicial no mueve el foco al h1', () => {
    window.history.replaceState(null, '', '/registro');
    render(
      <StrictMode>
        <App
          authenticate={createAuthStub().authenticate}
          register={createRegisterStub().register}
        />
      </StrictMode>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).not.toHaveFocus();
  });
});
