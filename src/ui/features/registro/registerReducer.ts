import type { RegisterResult, RegistrationData } from '@/domain/registration';
import { validateRegistration, type RegistrationErrors } from '@/domain/validation';

export type Field = keyof RegistrationData;
export type TextField = Exclude<Field, 'acceptedTerms'>;

/** Estado del formulario (data-model.md, RegisterFormState). */
export type RegisterState = {
  status: 'editing' | 'submitting' | 'error';
  values: RegistrationData;
  touched: Record<Field, boolean>;
  fieldErrors: RegistrationErrors;
  submitError: 'email-taken' | 'unavailable' | null;
  notice: string | null;
};

export type RegisterAction =
  | { type: 'change'; field: TextField; value: string }
  | { type: 'toggleTerms'; checked: boolean }
  | { type: 'blur'; field: Field }
  | { type: 'showNotice'; message: string }
  | { type: 'submit' }
  | { type: 'result'; result: RegisterResult };

const NOT_TOUCHED: Record<Field, boolean> = {
  fullName: false,
  email: false,
  password: false,
  confirmPassword: false,
  acceptedTerms: false,
};

const ALL_TOUCHED: Record<Field, boolean> = {
  fullName: true,
  email: true,
  password: true,
  confirmPassword: true,
  acceptedTerms: true,
};

export const initialRegisterState: RegisterState = {
  status: 'editing',
  values: { fullName: '', email: '', password: '', confirmPassword: '', acceptedTerms: false },
  touched: NOT_TOUCHED,
  fieldErrors: {},
  submitError: null,
  notice: null,
};

/** Errores visibles: solo los de campos ya tocados (FR-009). */
function visibleErrors(values: RegistrationData, touched: Record<Field, boolean>) {
  const errors = validateRegistration(values);
  const visible: RegistrationErrors = {};
  for (const field of Object.keys(errors) as Field[]) {
    if (touched[field]) visible[field] = errors[field];
  }
  return visible;
}

/** Editar después de un rechazo vuelve a editing y descarta el mensaje global. */
function clearSubmitError(state: RegisterState): RegisterState {
  if (state.status !== 'error') return state;
  return { ...state, status: 'editing', submitError: null };
}

function withValues(state: RegisterState, values: RegistrationData): RegisterState {
  return { ...state, values, fieldErrors: visibleErrors(values, state.touched) };
}

/** Máquina de estados del formulario de registro (data-model.md, transiciones). */
export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'change':
      return clearSubmitError(withValues(state, { ...state.values, [action.field]: action.value }));

    case 'toggleTerms':
      return clearSubmitError(
        withValues(state, { ...state.values, acceptedTerms: action.checked }),
      );

    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, fieldErrors: visibleErrors(state.values, touched) };
    }

    case 'showNotice':
      return { ...state, notice: action.message };

    case 'submit': {
      if (state.status === 'submitting') return state;
      const fieldErrors = visibleErrors(state.values, ALL_TOUCHED);
      // FR-010: no se registra mientras existan errores de validación.
      const status = Object.keys(fieldErrors).length > 0 ? 'editing' : 'submitting';
      return {
        ...state,
        status,
        touched: ALL_TOUCHED,
        fieldErrors,
        submitError: null,
        notice: null,
      };
    }

    case 'result': {
      const { kind } = action.result;
      // Con success la vista navega a /login; el estado no cambia.
      if (kind === 'success') return state;
      if (kind === 'invalid') {
        return {
          ...state,
          status: 'editing',
          touched: ALL_TOUCHED,
          fieldErrors: visibleErrors(state.values, ALL_TOUCHED),
        };
      }
      // US2-4 / FR-016: se conservan nombre y correo; las contraseñas se vacían sin marcar error.
      const values = { ...state.values, password: '', confirmPassword: '' };
      const touched = { ...state.touched, password: false, confirmPassword: false };
      return {
        ...state,
        status: 'error',
        submitError: kind,
        values,
        touched,
        fieldErrors: visibleErrors(values, touched),
      };
    }
  }
}
