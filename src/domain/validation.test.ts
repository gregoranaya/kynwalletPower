import { MESSAGES } from './messages';
import type { RegistrationData } from './registration';
import { normalizeEmail, validateCredentials, validateRegistration } from './validation';

describe('normalizeEmail', () => {
  it('US1-3: recorta espacios periféricos y convierte a minúsculas', () => {
    expect(normalizeEmail('  Demo@Example.COM ')).toBe('demo@example.com');
  });

  it('no altera el contenido interior', () => {
    expect(normalizeEmail('a.b+c@d.com')).toBe('a.b+c@d.com');
  });
});

describe('validateCredentials (data-model.md)', () => {
  const valid = { email: 'ana@example.test', password: 'secreto-123' };

  it('credenciales válidas → {}', () => {
    expect(validateCredentials(valid)).toEqual({});
  });

  it.each(['', '   '])('correo vacío tras trim (%j) → EMAIL_REQUIRED', (email) => {
    expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_REQUIRED);
  });

  it.each(['usuario@', 'usuario.com', 'a@b.c', 'a b@c.com'])(
    'US3-2: correo sin formato válido (%s) → EMAIL_INVALID',
    (email) => {
      expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
    },
  );

  it('correo de > 254 caracteres → EMAIL_INVALID', () => {
    const email = `${'a'.repeat(245)}@example.test`;
    expect(email.length).toBeGreaterThan(254);
    expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
  });

  it('acepta el correo con espacios periféricos', () => {
    expect(validateCredentials({ ...valid, email: '  Ana@Example.test ' })).toEqual({});
  });

  it('contraseña vacía → PASSWORD_REQUIRED', () => {
    expect(validateCredentials({ ...valid, password: '' }).password).toBe(
      MESSAGES.PASSWORD_REQUIRED,
    );
  });

  it('US3-3: contraseña de < 8 caracteres → PASSWORD_TOO_SHORT', () => {
    expect(validateCredentials({ ...valid, password: '1234567' }).password).toBe(
      MESSAGES.PASSWORD_TOO_SHORT,
    );
  });

  it('contraseña de > 128 caracteres → PASSWORD_TOO_LONG', () => {
    expect(validateCredentials({ ...valid, password: 'x'.repeat(129) }).password).toBe(
      MESSAGES.PASSWORD_TOO_LONG,
    );
  });

  it('la contraseña no se recorta: 7 caracteres + espacios cuenta los espacios', () => {
    expect(validateCredentials({ ...valid, password: ' 123456 ' })).toEqual({});
    expect(validateCredentials({ ...valid, password: '        ' })).toEqual({});
  });
});

describe('validateRegistration (data-model.md, RegistrationData)', () => {
  const valid: RegistrationData = {
    fullName: 'Ana Pérez',
    email: 'ana.perez@example.test',
    password: 'clave-segura-1',
    confirmPassword: 'clave-segura-1',
    acceptedTerms: true,
  };
  const errorsFor = (patch: Partial<RegistrationData>) =>
    validateRegistration({ ...valid, ...patch });

  it('FR-004: datos válidos → {}', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it.each(['', '   '])(
    'FR-004: nombre vacío o solo espacios (%j) → FULL_NAME_REQUIRED',
    (fullName) => {
      expect(errorsFor({ fullName }).fullName).toBe(MESSAGES.FULL_NAME_REQUIRED);
    },
  );

  it('FR-004: nombre de 1 carácter → FULL_NAME_INVALID', () => {
    expect(errorsFor({ fullName: 'A' }).fullName).toBe(MESSAGES.FULL_NAME_INVALID);
  });

  it('FR-004: nombre de 81 caracteres → FULL_NAME_TOO_LONG; 80 es válido', () => {
    expect(errorsFor({ fullName: 'a'.repeat(81) }).fullName).toBe(MESSAGES.FULL_NAME_TOO_LONG);
    expect(errorsFor({ fullName: 'a'.repeat(80) }).fullName).toBeUndefined();
  });

  it.each(["María José Núñez-O'Brien", 'Ana', '  Ana Pérez  ', 'Zoë D’Angelo'])(
    'FR-004: acepta letras con tildes, espacios, apóstrofes y guiones (%s)',
    (fullName) => {
      expect(errorsFor({ fullName }).fullName).toBeUndefined();
    },
  );

  it.each(['Ana 2', 'Ana@Pérez', 'Ana  Pérez', 'Ana--Pérez', '-Ana', "Ana'"])(
    'FR-004: rechaza dígitos, símbolos y separadores dobles o en los extremos (%s)',
    (fullName) => {
      expect(errorsFor({ fullName }).fullName).toBe(MESSAGES.FULL_NAME_INVALID);
    },
  );

  it('FR-005: el correo usa las mismas reglas y mensajes que validateCredentials', () => {
    expect(errorsFor({ email: '' }).email).toBe(MESSAGES.EMAIL_REQUIRED);
    expect(errorsFor({ email: 'usuario@' }).email).toBe(MESSAGES.EMAIL_INVALID);
    expect(errorsFor({ email: '  ANA@Example.test ' }).email).toBeUndefined();
  });

  it('FR-006: la contraseña usa las mismas reglas y mensajes que validateCredentials', () => {
    expect(errorsFor({ password: '', confirmPassword: '' }).password).toBe(
      MESSAGES.PASSWORD_REQUIRED,
    );
    expect(errorsFor({ password: '1234567', confirmPassword: '1234567' }).password).toBe(
      MESSAGES.PASSWORD_TOO_SHORT,
    );
    const long = 'x'.repeat(129);
    expect(errorsFor({ password: long, confirmPassword: long }).password).toBe(
      MESSAGES.PASSWORD_TOO_LONG,
    );
  });

  it('FR-007: confirmación vacía → CONFIRM_PASSWORD_REQUIRED', () => {
    expect(errorsFor({ confirmPassword: '' }).confirmPassword).toBe(
      MESSAGES.CONFIRM_PASSWORD_REQUIRED,
    );
  });

  it.each(['otra-clave-1', 'clave-segura-1 ', 'CLAVE-SEGURA-1'])(
    'FR-007: confirmación distinta (%j) → PASSWORDS_DO_NOT_MATCH',
    (confirmPassword) => {
      expect(errorsFor({ confirmPassword }).confirmPassword).toBe(MESSAGES.PASSWORDS_DO_NOT_MATCH);
    },
  );

  it('FR-008: términos sin aceptar → TERMS_REQUIRED', () => {
    expect(errorsFor({ acceptedTerms: false }).acceptedTerms).toBe(MESSAGES.TERMS_REQUIRED);
  });

  it('US3-1: formulario vacío → un mensaje por campo, el primero de cada regla', () => {
    expect(
      validateRegistration({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        acceptedTerms: false,
      }),
    ).toEqual({
      fullName: MESSAGES.FULL_NAME_REQUIRED,
      email: MESSAGES.EMAIL_REQUIRED,
      password: MESSAGES.PASSWORD_REQUIRED,
      confirmPassword: MESSAGES.CONFIRM_PASSWORD_REQUIRED,
      acceptedTerms: MESSAGES.TERMS_REQUIRED,
    });
  });
});
