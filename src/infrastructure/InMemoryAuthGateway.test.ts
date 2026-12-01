import { TEST_ACCOUNT } from '@/test/fixtures';
import type { DemoAccount } from '@/domain/auth';
import { DemoAccountStore } from './DemoAccountStore';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';

const gateway = (accounts: DemoAccount[] = [TEST_ACCOUNT]) =>
  new InMemoryAuthGateway(new DemoAccountStore(accounts), { delayMs: 0 });

describe('InMemoryAuthGateway (contracts/auth-gateway.md)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('C1: correo con mayúsculas y espacios + contraseña exacta → success', async () => {
    const result = await gateway().authenticate({
      email: '  STEVEN.Luna@Example.test ',
      password: TEST_ACCOUNT.password,
    });
    expect(result).toEqual({ kind: 'success', displayName: 'Steven Luna' });
  });

  it.each([
    ['contraseña distinta', 'otra-clave-99'],
    ['diferencia de mayúsculas', 'FIXTURE-PASS-01'],
    ['espacios periféricos', ' fixture-pass-01 '],
  ])('C2: correo existente con %s → invalid-credentials', async (_label, password) => {
    const result = await gateway().authenticate({ email: TEST_ACCOUNT.email, password });
    expect(result).toEqual({ kind: 'invalid-credentials' });
  });

  it('C3: correo inexistente → resultado idéntico a C2', async () => {
    const unknown = await gateway().authenticate({
      email: 'nadie@example.test',
      password: TEST_ACCOUNT.password,
    });
    const wrongPassword = await gateway().authenticate({
      email: TEST_ACCOUNT.email,
      password: 'otra-clave-99',
    });
    expect(unknown).toEqual(wrongPassword);
  });

  it('C4: almacén no disponible (configuración ausente) → unavailable', async () => {
    const store = new DemoAccountStore(null);
    const result = await new InMemoryAuthGateway(store, { delayMs: 0 }).authenticate({
      email: TEST_ACCOUNT.email,
      password: TEST_ACCOUNT.password,
    });
    expect(result).toEqual({ kind: 'unavailable' });
  });

  it('C5: una excepción interna → unavailable sin rechazar la promesa', async () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    vi.spyOn(store, 'findByEmail').mockImplementation(() => {
      throw new Error('boom');
    });
    await expect(
      new InMemoryAuthGateway(store, { delayMs: 0 }).authenticate({
        email: 'a@b.co',
        password: 'whatever1',
      }),
    ).resolves.toEqual({ kind: 'unavailable' });
  });

  it('C6: el resultado nunca contiene la contraseña', async () => {
    const result = await gateway().authenticate({
      email: TEST_ACCOUNT.email,
      password: TEST_ACCOUNT.password,
    });
    expect(JSON.stringify(result)).not.toContain(TEST_ACCOUNT.password);
  });

  it('FR-008: espera delayMs antes de responder (1000 ms por defecto)', async () => {
    vi.useFakeTimers();
    const onResolve = vi.fn();
    new InMemoryAuthGateway(new DemoAccountStore([TEST_ACCOUNT]))
      .authenticate({ email: TEST_ACCOUNT.email, password: TEST_ACCOUNT.password })
      .then(onResolve);
    await vi.advanceTimersByTimeAsync(999);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledOnce();
  });
});

describe('InMemoryAuthGateway · almacén compartido (FR-011a)', () => {
  it('C6 de registration-gateway.md: autentica una cuenta agregada después al almacén', async () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    const auth = new InMemoryAuthGateway(store, { delayMs: 0 });
    store.add({
      email: 'ana.perez@example.test',
      password: 'clave-segura-1',
      displayName: 'Ana Pérez',
    });
    await expect(
      auth.authenticate({ email: 'ana.perez@example.test', password: 'clave-segura-1' }),
    ).resolves.toEqual({ kind: 'success', displayName: 'Ana Pérez' });
  });
});
