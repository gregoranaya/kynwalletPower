import { TEST_ACCOUNT } from '@/test/fixtures';
import { createSecurityEventSpy } from '@/test/securityEventSpy';
import type { AuthGateway } from './ports/AuthGateway';
import type { SecurityEventLogger } from './ports/SecurityEventLogger';
import { createAuthenticate } from './authenticate';

const NOW = new Date('2026-12-01T10:00:00.000Z');
const clock = () => NOW;

function setup(gateway: AuthGateway, logger?: SecurityEventLogger) {
  const spy = createSecurityEventSpy();
  return {
    authenticate: createAuthenticate(gateway, logger ?? spy.logger, clock),
    events: spy.events,
  };
}

const gatewayReturning = (
  result: Awaited<ReturnType<AuthGateway['authenticate']>>,
): AuthGateway => ({
  authenticate: vi.fn().mockResolvedValue(result),
});

describe('createAuthenticate', () => {
  it('delega con el correo normalizado y la contraseña sin modificar', async () => {
    const gateway = gatewayReturning({ kind: 'success', displayName: 'Ana' });
    const result = await setup(gateway).authenticate({
      email: ' Ana@Example.test ',
      password: ' con espacios ',
    });
    expect(gateway.authenticate).toHaveBeenCalledWith({
      email: 'ana@example.test',
      password: ' con espacios ',
    });
    expect(result).toEqual({ kind: 'success', displayName: 'Ana' });
  });

  it('FR-019: si el gateway lanza una excepción devuelve unavailable', async () => {
    const gateway: AuthGateway = { authenticate: vi.fn().mockRejectedValue(new Error('x')) };
    await expect(setup(gateway).authenticate({ email: 'a@b.co', password: 'p' })).resolves.toEqual({
      kind: 'unavailable',
    });
  });
});

describe('createAuthenticate · eventos de seguridad (contracts/security-events.md)', () => {
  const credentials = { email: TEST_ACCOUNT.email, password: TEST_ACCOUNT.password };

  it('E1/E5: success → un evento login_succeeded con occurredAt del reloj', async () => {
    const { authenticate, events } = setup(
      gatewayReturning({ kind: 'success', displayName: 'Steven Luna' }),
    );
    await authenticate(credentials);
    expect(events).toEqual([{ type: 'login_succeeded', occurredAt: NOW.toISOString() }]);
  });

  it.each(['invalid-credentials', 'unavailable'] as const)(
    'E2: %s → login_failed con ese reason',
    async (kind) => {
      const { authenticate, events } = setup(gatewayReturning({ kind }));
      await authenticate(credentials);
      expect(events).toEqual([
        { type: 'login_failed', reason: kind, occurredAt: NOW.toISOString() },
      ]);
    },
  );

  it('E2: excepción del gateway → login_failed con reason unavailable', async () => {
    const gateway: AuthGateway = { authenticate: vi.fn().mockRejectedValue(new Error('x')) };
    const { authenticate, events } = setup(gateway);
    await authenticate(credentials);
    expect(events).toEqual([
      { type: 'login_failed', reason: 'unavailable', occurredAt: NOW.toISOString() },
    ]);
  });

  it('E6: el evento no contiene correo, contraseña ni displayName', async () => {
    const { authenticate, events } = setup(
      gatewayReturning({ kind: 'success', displayName: 'Steven Luna' }),
    );
    await authenticate(credentials);
    const serialized = JSON.stringify(events);
    expect(serialized).not.toContain(TEST_ACCOUNT.email);
    expect(serialized).not.toContain(TEST_ACCOUNT.password);
    expect(serialized).not.toContain('Steven');
  });

  it('E7: si el logger lanza, el resultado no cambia', async () => {
    const failing: SecurityEventLogger = {
      record: () => {
        throw new Error('logger caído');
      },
    };
    const { authenticate } = setup(
      gatewayReturning({ kind: 'success', displayName: 'Steven Luna' }),
      failing,
    );
    await expect(authenticate(credentials)).resolves.toEqual({
      kind: 'success',
      displayName: 'Steven Luna',
    });
  });
});
