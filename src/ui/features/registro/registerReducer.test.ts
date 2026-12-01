import { MESSAGES } from '@/domain/messages';
import { initialRegisterState, registerReducer, type RegisterState } from './registerReducer';

const filled: RegisterState = {
  ...initialRegisterState,
  values: {
    fullName: 'Ana Pérez',
    email: 'ana.perez@example.test',
    password: 'clave-segura-1',
    confirmPassword: 'clave-segura-1',
    acceptedTerms: true,
  },
};

describe('registerReducer · US1 (data-model.md, RegisterFormState)', () => {
  it('FR-008: estado inicial: editing, campos vacíos, casilla desmarcada y nada tocado', () => {
    expect(initialRegisterState.status).toBe('editing');
    expect(initialRegisterState.values).toEqual({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });
    expect(Object.values(initialRegisterState.touched).every((t) => !t)).toBe(true);
    expect(initialRegisterState.fieldErrors).toEqual({});
  });

  it('FR-003: values: change guarda el texto del campo', () => {
    const next = registerReducer(initialRegisterState, {
      type: 'change',
      field: 'fullName',
      value: 'Ana',
    });
    expect(next.values.fullName).toBe('Ana');
  });

  it('FR-008: values: toggleTerms guarda acceptedTerms', () => {
    const next = registerReducer(initialRegisterState, { type: 'toggleTerms', checked: true });
    expect(next.values.acceptedTerms).toBe(true);
  });

  it('US1-1: submit con datos válidos → submitting', () => {
    expect(registerReducer(filled, { type: 'submit' }).status).toBe('submitting');
  });

  it('US1-4: un segundo submit en submitting se ignora', () => {
    const submitting = registerReducer(filled, { type: 'submit' });
    expect(registerReducer(submitting, { type: 'submit' })).toBe(submitting);
  });

  it('FR-010: submit con errores → sigue en editing, marca todo como tocado y muestra errores', () => {
    const next = registerReducer(initialRegisterState, { type: 'submit' });
    expect(next.status).toBe('editing');
    expect(Object.values(next.touched).every(Boolean)).toBe(true);
    expect(next.fieldErrors.fullName).toBe(MESSAGES.FULL_NAME_REQUIRED);
    expect(next.fieldErrors.acceptedTerms).toBe(MESSAGES.TERMS_REQUIRED);
  });

  it('FR-011: result success no cambia el estado (la vista navega)', () => {
    const submitting = registerReducer(filled, { type: 'submit' });
    expect(
      registerReducer(submitting, {
        type: 'result',
        result: { kind: 'success', displayName: 'Ana Pérez' },
      }),
    ).toBe(submitting);
  });
});

describe('registerReducer · US2 rechazos (data-model.md, RegisterFormState.submitError)', () => {
  const submitting = registerReducer(filled, { type: 'submit' });

  it.each(['email-taken', 'unavailable'] as const)(
    'US2-4: %s → error, submitError asignado, contraseñas vacías, nombre y correo conservados',
    (kind) => {
      const next = registerReducer(submitting, { type: 'result', result: { kind } });
      expect(next.status).toBe('error');
      expect(next.submitError).toBe(kind);
      expect(next.values.password).toBe('');
      expect(next.values.confirmPassword).toBe('');
      expect(next.values.fullName).toBe('Ana Pérez');
      expect(next.values.email).toBe('ana.perez@example.test');
      expect(next.values.acceptedTerms).toBe(true);
    },
  );

  it('FR-016: rechazo: no muestra errores de "campo requerido" en las contraseñas vaciadas', () => {
    const next = registerReducer(submitting, { type: 'result', result: { kind: 'email-taken' } });
    expect(next.fieldErrors).toEqual({});
  });

  it('U1: invalid → editing con los errores visibles', () => {
    const inconsistent = registerReducer(
      { ...submitting, values: { ...submitting.values, acceptedTerms: false } },
      { type: 'result', result: { kind: 'invalid' } },
    );
    expect(inconsistent.status).toBe('editing');
    expect(inconsistent.fieldErrors.acceptedTerms).toBe(MESSAGES.TERMS_REQUIRED);
  });

  it('US2-4: change en estado error → editing y submitError en null', () => {
    const error = registerReducer(submitting, { type: 'result', result: { kind: 'email-taken' } });
    const next = registerReducer(error, {
      type: 'change',
      field: 'email',
      value: 'otra@example.test',
    });
    expect(next.status).toBe('editing');
    expect(next.submitError).toBeNull();
  });
});

describe('registerReducer · US3 validación en línea (RegisterFormState.touched, .fieldErrors)', () => {
  it('FR-009: blur marca el campo como tocado y muestra solo su error', () => {
    const next = registerReducer(initialRegisterState, { type: 'blur', field: 'email' });
    expect(next.touched.email).toBe(true);
    expect(next.fieldErrors).toEqual({ email: MESSAGES.EMAIL_REQUIRED });
  });

  it('FR-009: los campos no tocados no muestran errores al escribir', () => {
    const next = registerReducer(initialRegisterState, {
      type: 'change',
      field: 'email',
      value: 'usuario@',
    });
    expect(next.fieldErrors).toEqual({});
  });

  it('US3-4: corregir un campo tocado quita su error', () => {
    const touched = registerReducer(initialRegisterState, { type: 'blur', field: 'email' });
    const next = registerReducer(touched, {
      type: 'change',
      field: 'email',
      value: 'ana@example.test',
    });
    expect(next.fieldErrors.email).toBeUndefined();
  });

  it('US3-5: cambiar la contraseña con la confirmación tocada vuelve a evaluar la coincidencia', () => {
    let state = registerReducer(filled, { type: 'blur', field: 'confirmPassword' });
    expect(state.fieldErrors.confirmPassword).toBeUndefined();
    state = registerReducer(state, { type: 'change', field: 'password', value: 'otra-clave-1' });
    expect(state.fieldErrors.confirmPassword).toBe(MESSAGES.PASSWORDS_DO_NOT_MATCH);
    state = registerReducer(state, { type: 'change', field: 'password', value: 'clave-segura-1' });
    expect(state.fieldErrors.confirmPassword).toBeUndefined();
  });
});

describe('registerReducer · US6 aviso (RegisterFormState.notice)', () => {
  it('US6-1: showNotice asigna notice y submit lo limpia', () => {
    const withNotice = registerReducer(filled, { type: 'showNotice', message: 'Próximamente' });
    expect(withNotice.notice).toBe('Próximamente');
    expect(registerReducer(withNotice, { type: 'submit' }).notice).toBeNull();
  });
});
