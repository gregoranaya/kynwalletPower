import { TEST_ACCOUNT } from '@/test/fixtures';
import { DemoAccountStore } from './DemoAccountStore';

const NEW_ACCOUNT = {
  email: 'ana.perez@example.test',
  password: 'clave-segura-1',
  displayName: 'Ana Pérez',
};

describe('DemoAccountStore (data-model.md, DemoAccountStore)', () => {
  it('FR-024: isAvailable() es false si la configuración es inválida (null)', () => {
    expect(new DemoAccountStore(null).isAvailable()).toBe(false);
  });

  it('FR-011: isAvailable() es true con un arreglo de cuentas', () => {
    expect(new DemoAccountStore([TEST_ACCOUNT]).isAvailable()).toBe(true);
  });

  it('FR-005: findByEmail ignora mayúsculas y espacios periféricos', () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    expect(store.findByEmail('  STEVEN.Luna@Example.test ')).toEqual(TEST_ACCOUNT);
    expect(store.findByEmail('nadie@example.test')).toBeUndefined();
  });

  it('FR-024: findByEmail devuelve undefined si el almacén no está disponible', () => {
    expect(new DemoAccountStore(null).findByEmail(TEST_ACCOUNT.email)).toBeUndefined();
  });

  it('FR-011a: add agrega una cuenta que luego se encuentra', () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    store.add(NEW_ACCOUNT);
    expect(store.findByEmail('ANA.PEREZ@example.test')).toEqual(NEW_ACCOUNT);
  });

  it('SC-004: add con un correo existente lanza un error y no duplica', () => {
    const store = new DemoAccountStore([TEST_ACCOUNT]);
    expect(() => store.add({ ...NEW_ACCOUNT, email: ' Steven.Luna@example.test' })).toThrow();
    expect(store.findByEmail(TEST_ACCOUNT.email)).toEqual(TEST_ACCOUNT);
  });

  it('FR-024: add lanza un error si el almacén no está disponible', () => {
    expect(() => new DemoAccountStore(null).add(NEW_ACCOUNT)).toThrow();
  });

  it('FR-014: no se ve afectado por cambios posteriores al arreglo inicial', () => {
    const initial = [TEST_ACCOUNT];
    const store = new DemoAccountStore(initial);
    initial.pop();
    expect(store.findByEmail(TEST_ACCOUNT.email)).toEqual(TEST_ACCOUNT);
  });
});
