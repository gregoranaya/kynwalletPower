import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import { TermsDialog } from './TermsDialog';
import { useRegisterForm } from './useRegisterForm';
import styles from './RegisterForm.module.css';

type RegisterFormProps = {
  register: Register;
  onRegistered: () => void;
  onNavigateToLogin: () => void;
};

/** Formulario de registro (contracts/ui-registro.md; Figma `04 · Registro`, nodo 31:2). */
export function RegisterForm({ register, onRegistered, onNavigateToLogin }: RegisterFormProps) {
  const { state, change, toggleTerms, blur, submit, showNotice } = useRegisterForm(
    register,
    onRegistered,
  );
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);
  const termsLinkRef = useRef<HTMLButtonElement>(null);
  const [termsOpen, setTermsOpen] = useState(false);

  // US5-4: al cerrar los términos, el foco vuelve al enlace que los abrió.
  const closeTerms = () => {
    setTermsOpen(false);
    termsLinkRef.current?.focus();
  };

  // FR-016 / research.md R11: foco tras un rechazo.
  useEffect(() => {
    if (state.submitError === 'email-taken') emailRef.current?.focus();
    else if (state.submitError === 'unavailable') fullNameRef.current?.focus();
  }, [state.submitError]);

  // Requisito de negocio 4 (research.md R10): Google y Apple aún no están disponibles.
  const comingSoon = () => showNotice(MESSAGES.COMING_SOON);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = submit();
    // US3-1: el foco va al primer campo con error, en el orden del formulario.
    const order = [
      [errors.fullName, fullNameRef],
      [errors.email, emailRef],
      [errors.password, passwordRef],
      [errors.confirmPassword, confirmRef],
      [errors.acceptedTerms, termsRef],
    ] as const;
    order.find(([error]) => error)?.[1].current?.focus();
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title} tabIndex={-1}>
          Crea tu cuenta
        </h1>
        <p className={styles.subtitle}>Completa tus datos para comenzar</p>
      </div>

      <div className={styles.fields}>
        <TextField
          label="Nombre completo"
          ref={fullNameRef}
          name="fullName"
          autoComplete="name"
          placeholder="Ej: Diego Martínez"
          value={state.values.fullName}
          error={state.fieldErrors.fullName}
          onChange={(event) => change('fullName', event.target.value)}
          onBlur={() => blur('fullName')}
        />

        <TextField
          label="Correo electrónico"
          ref={emailRef}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          value={state.values.email}
          error={state.fieldErrors.email}
          onChange={(event) => change('email', event.target.value)}
          onBlur={() => blur('email')}
        />

        <PasswordField
          label="Contraseña"
          ref={passwordRef}
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={state.values.password}
          error={state.fieldErrors.password}
          onChange={(event) => change('password', event.target.value)}
          onBlur={() => blur('password')}
        />

        <PasswordField
          label="Confirmar contraseña"
          ref={confirmRef}
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="••••••••"
          value={state.values.confirmPassword}
          error={state.fieldErrors.confirmPassword}
          onChange={(event) => change('confirmPassword', event.target.value)}
          onBlur={() => blur('confirmPassword')}
        />
      </div>

      <Checkbox
        label="Acepto los"
        ariaLabel="Acepto los términos y condiciones"
        ref={termsRef}
        checked={state.values.acceptedTerms}
        error={state.fieldErrors.acceptedTerms}
        onChange={toggleTerms}
        onBlur={() => blur('acceptedTerms')}
      >
        <Button variant="link" ref={termsLinkRef} onClick={() => setTermsOpen(true)}>
          términos y condiciones
        </Button>
      </Checkbox>

      <TermsDialog open={termsOpen} onClose={closeTerms} />

      {state.submitError === 'email-taken' && (
        <Alert tone="error">
          <span>{MESSAGES.EMAIL_TAKEN}</span>{' '}
          <Button variant="link" onClick={onNavigateToLogin}>
            Inicia sesión
          </Button>
        </Alert>
      )}
      {state.submitError === 'unavailable' && (
        <Alert tone="error">{MESSAGES.REGISTRATION_UNAVAILABLE}</Alert>
      )}

      <Button type="submit" loading={state.status === 'submitting'} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      <Divider>o regístrate con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={comingSoon} />
        <SocialButton provider="Apple" onClick={comingSoon} />
      </div>

      {state.notice && <Alert tone="info">{state.notice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={onNavigateToLogin}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
