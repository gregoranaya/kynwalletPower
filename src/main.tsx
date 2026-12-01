import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createAuthenticate } from '@/application/authenticate';
import { createRegister } from '@/application/register';
import { DemoAccountStore } from '@/infrastructure/DemoAccountStore';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { InMemorySecurityEventLogger } from '@/infrastructure/InMemorySecurityEventLogger';
import { loadDemoAccounts } from '@/infrastructure/loadDemoAccounts';
import '@/ui/styles/tokens.css';
import '@/ui/styles/global.css';
import { App } from './App';

// Raíz de composición: único lugar que conoce las implementaciones concretas (Constitución 2.5).
// Un único almacén compartido por el login y el registro (research.md R3).
const store = new DemoAccountStore(loadDemoAccounts(import.meta.env.VITE_DEMO_USERS));
// Un único registro de eventos de seguridad (research.md R12).
const logger = new InMemorySecurityEventLogger();
const authenticate = createAuthenticate(new InMemoryAuthGateway(store), logger);
const register = createRegister(new InMemoryRegistrationGateway(store), logger);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App authenticate={authenticate} register={register} />
    </StrictMode>,
  );
}
