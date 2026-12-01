import { TEST_ACCOUNT } from '@/test/fixtures';
import { DemoAccountStore } from './DemoAccountStore';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

const ANA = { fullName: 'Ana Pérez', email: 'ana.perez@example.test', password: 'clave-segura-1' };

const setup = (store = new DemoAccountStore([TEST_ACCOUNT])) => ({
  store,
  gateway: new InMemoryRegistrationGateway(store, { delayMs: 0 }),
});

describe('InMemoryRegistrationGateway (contracts/registration-gateway.md)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('C1: correo nuevo → agrega la cuenta y devuelve success con displayName', async () => {
    const { store, gateway } = setup();
    await expect(gateway.register(ANA)).resolves.toEqual({
      kind: 'success',
      displayName: 'Ana Pérez',
    });
    expect(store.findByEmail(ANA.email)).toEqual({
      email: ANA.email,
      password: ANA.password,
      displayName: 'Ana Pérez',
    });
  });

  it('C3: almacén no disponible → unavailable', async () => {
    const { gateway } = setup(new DemoAccountStore(null));
    await expect(gateway.register(ANA)).resolves.toEqual({ kind: 'unavailable' });
  });

  it('C4: una excepción interna → unavailable sin rechazar la promesa', async () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    vi.spyOn(store, 'add').mockImplementation(() => {
      throw new Error('boom');
    });
    await expect(setup(store).gateway.register(ANA)).resolves.toEqual({ kind: 'unavailable' });
  });

  it('C5: el resultado nunca contiene la contraseña', async () => {
    const result = await setup().gateway.register(ANA);
    expect(JSON.stringify(result)).not.toContain(ANA.password);
  });

  it('C6 (FR-011a): tras C1, InMemoryAuthGateway sobre el mismo almacén autentica la cuenta', async () => {
    const { store, gateway } = setup();
    await gateway.register(ANA);
    const auth = new InMemoryAuthGateway(store, { delayMs: 0 });
    await expect(auth.authenticate({ email: ANA.email, password: ANA.password })).resolves.toEqual({
      kind: 'success',
      displayName: 'Ana Pérez',
    });
  });

  it('FR-012 / SC-002: espera 1000 ms por defecto y responde antes de 2000 ms', async () => {
    vi.useFakeTimers();
    const onResolve = vi.fn();
    new InMemoryRegistrationGateway(new DemoAccountStore([TEST_ACCOUNT]))
      .register(ANA)
      .then(onResolve);
    await vi.advanceTimersByTimeAsync(999);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledOnce();
  });
});

describe('InMemoryRegistrationGateway · duplicados (US2)', () => {
  it.each([
    ['de demostración con mayúsculas y espacios', '  STEVEN.Luna@Example.test '],
    ['registrado antes en la sesión', 'ANA.perez@example.test'],
  ])(
    'C2: correo %s → email-taken sin modificar el almacén ni revelar datos',
    async (_label, email) => {
      const { store, gateway } = setup();
      await gateway.register(ANA);
      const add = vi.spyOn(store, 'add');
      const result = await gateway.register({ ...ANA, fullName: 'Otra Persona', email });
      expect(result).toEqual({ kind: 'email-taken' });
      expect(add).not.toHaveBeenCalled();
      expect(JSON.stringify(result)).not.toMatch(/Steven|Ana/);
    },
  );
});
