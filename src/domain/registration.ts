/** Datos del formulario de registro (data-model.md, RegistrationData). */
export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

/** Resultado del registro (contracts/registration-gateway.md). */
export type RegisterResult =
  | { kind: 'success'; displayName: string }
  | { kind: 'email-taken' }
  | { kind: 'invalid' }
  | { kind: 'unavailable' };
