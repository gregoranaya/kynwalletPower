import type { RegistrationData } from '@/domain/registration';
import { createSecurityEventSpy } from '@/test/securityEventSpy';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import type { SecurityEventLogger } from './ports/SecurityEventLogger';
import { createRegister } from './register';

const NOW = new Date('2026-12-01T10:00:00.000Z');

const VALID: RegistrationData = {
  fullName: '  Ana Pérez ',
  email: ' ANA.Perez@Example.test ',
  password: ' clave-segura-1',
  confirmPassword: ' clave-segura-1',
  acceptedTerms: true,
};

const gatewayReturning = (
  result: Awaited<ReturnType<RegistrationGateway['register']>>,
): RegistrationGateway => ({ register: vi.fn().mockResolvedValue(result) });

function setup(gateway: RegistrationGateway, logger?: SecurityEventLogger) {
  const spy = createSecurityEventSpy();
  return {
    register: createRegister(gateway, logger ?? spy.logger, () => NOW),
    events: spy.events,
  };
}

describe('createRegister (contracts/registration-gateway.md)', () => {
  it('U1: datos inválidos → invalid sin llamar al gateway', async () => {
    const gateway = gatewayReturning({ kind: 'success', displayName: 'x' });
    const result = await setup(gateway).register({ ...VALID, acceptedTerms: false });
    expect(result).toEqual({ kind: 'invalid' });
    expect(gateway.register).not.toHaveBeenCalled();
  });

  it('U2 (US1-6): delega una vez con correo normalizado, nombre recortado y contraseña intacta', async () => {
    const gateway = gatewayReturning({ kind: 'success', displayName: 'Ana Pérez' });
    const result = await setup(gateway).register(VALID);
    expect(gateway.register).toHaveBeenCalledOnce();
    expect(gateway.register).toHaveBeenCalledWith({
      fullName: 'Ana Pérez',
      email: 'ana.perez@example.test',
      password: ' clave-segura-1',
    });
    expect(result).toEqual({ kind: 'success', displayName: 'Ana Pérez' });
  });

  it('U3: si el gateway lanza una excepción devuelve unavailable sin rechazar', async () => {
    const gateway: RegistrationGateway = { register: vi.fn().mockRejectedValue(new Error('x')) };
    await expect(setup(gateway).register(VALID)).resolves.toEqual({ kind: 'unavailable' });
  });

  it('E3/E5/E6: un registro exitoso registra un solo registration_succeeded sin datos personales', async () => {
    const { register, events } = setup(
      gatewayReturning({ kind: 'success', displayName: 'Ana Pérez' }),
    );
    await register(VALID);
    expect(events).toEqual([{ type: 'registration_succeeded', occurredAt: NOW.toISOString() }]);
    const serialized = JSON.stringify(events);
    expect(serialized).not.toMatch(/ana|Pérez|clave/i);
  });

  it('E7: si el logger lanza, el resultado no cambia', async () => {
    const failing: SecurityEventLogger = {
      record: () => {
        throw new Error('logger caído');
      },
    };
    const { register } = setup(
      gatewayReturning({ kind: 'success', displayName: 'Ana Pérez' }),
      failing,
    );
    await expect(register(VALID)).resolves.toEqual({ kind: 'success', displayName: 'Ana Pérez' });
  });
});

describe('createRegister · eventos de rechazo (US2, contracts/security-events.md E4)', () => {
  it.each(['email-taken', 'unavailable'] as const)(
    'E4: %s → un registration_rejected con ese reason',
    async (kind) => {
      const { register, events } = setup(gatewayReturning({ kind }));
      await register(VALID);
      expect(events).toEqual([
        { type: 'registration_rejected', reason: kind, occurredAt: NOW.toISOString() },
      ]);
    },
  );

  it('E4: datos inválidos (U1) → registration_rejected con reason invalid', async () => {
    const { register, events } = setup(gatewayReturning({ kind: 'success', displayName: 'x' }));
    await register({ ...VALID, confirmPassword: 'otra' });
    expect(events).toEqual([
      { type: 'registration_rejected', reason: 'invalid', occurredAt: NOW.toISOString() },
    ]);
  });

  it('E4: excepción del gateway → registration_rejected con reason unavailable', async () => {
    const gateway: RegistrationGateway = { register: vi.fn().mockRejectedValue(new Error('x')) };
    const { register, events } = setup(gateway);
    await register(VALID);
    expect(events).toEqual([
      { type: 'registration_rejected', reason: 'unavailable', occurredAt: NOW.toISOString() },
    ]);
  });

  it('E6: los rechazos no incluyen datos personales', async () => {
    const { register, events } = setup(gatewayReturning({ kind: 'email-taken' }));
    await register(VALID);
    expect(JSON.stringify(events)).not.toMatch(/ana|Pérez|clave/i);
  });
});
