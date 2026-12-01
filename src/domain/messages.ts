/** Textos visibles para el usuario. Fuente única (Constitución, Principio IV). */
export const MESSAGES = {
  EMAIL_REQUIRED: 'Ingresa tu correo electrónico',
  EMAIL_INVALID: 'Ingresa un correo electrónico válido',
  PASSWORD_REQUIRED: 'Ingresa tu contraseña',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres',
  PASSWORD_TOO_LONG: 'La contraseña no puede superar 128 caracteres',
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos',
  UNAVAILABLE: 'Servicio de acceso no disponible. Intenta más tarde.',
  FEATURE_UNAVAILABLE: 'Función no disponible en esta demostración',
  // Registro (002-registro-usuario)
  FULL_NAME_REQUIRED: 'Ingresa tu nombre completo',
  FULL_NAME_INVALID: 'Ingresa un nombre válido',
  FULL_NAME_TOO_LONG: 'El nombre no puede superar 80 caracteres',
  CONFIRM_PASSWORD_REQUIRED: 'Confirma tu contraseña',
  PASSWORDS_DO_NOT_MATCH: 'Las contraseñas no coinciden',
  TERMS_REQUIRED: 'Debes aceptar los términos y condiciones',
  EMAIL_TAKEN: 'Ya existe una cuenta con este correo',
  REGISTRATION_UNAVAILABLE: 'Servicio de registro no disponible. Intenta más tarde.',
  REGISTRATION_SUCCESS: 'Tu cuenta fue creada. Inicia sesión para continuar.',
  COMING_SOON: 'Próximamente',
} as const;

/** Texto de ejemplo de los términos y condiciones (research.md R7). */
export const TERMS_TEXT = [
  'Este es un texto de demostración. KynWallet es un prototipo y no ofrece servicios financieros reales.',
  'Las cuentas que crees en esta demostración existen solo en la memoria de tu navegador y se borran al recargar la página. No ingreses datos personales reales.',
  'Al marcar la casilla aceptas usar esta demostración únicamente con fines de prueba.',
] as const;
