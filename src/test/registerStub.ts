import type { RegisterResult, RegistrationData } from '@/domain/registration';

/** Caso de uso de registro falso controlable desde las pruebas (mismo patrón que authStub). */
export function createRegisterStub(
  result: RegisterResult = { kind: 'success', displayName: 'Ana Pérez' },
) {
  let resolvePending: (() => void) | null = null;
  let deferred = false;
  const fn = vi.fn<(data: RegistrationData) => Promise<RegisterResult>>(
    () =>
      new Promise<RegisterResult>((resolve) => {
        if (deferred) {
          resolvePending = () => resolve(result);
        } else {
          resolve(result);
        }
      }),
  );
  return {
    register: fn,
    /** Las siguientes llamadas quedan pendientes hasta llamar a release(). */
    defer() {
      deferred = true;
    },
    release() {
      resolvePending?.();
    },
  };
}
