import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterForm } from './RegisterForm';

const ANA = {
  fullName: 'Ana Pérez',
  email: 'ana.perez@example.test',
  password: 'clave-segura-1',
};

function setup(stub = createRegisterStub()) {
  const user = userEvent.setup();
  const onRegistered = vi.fn();
  const onNavigateToLogin = vi.fn();
  const view = render(
    <RegisterForm
      register={stub.register}
      onRegistered={onRegistered}
      onNavigateToLogin={onNavigateToLogin}
    />,
  );
  const fields = {
    fullName: screen.getByLabelText('Nombre completo'),
    email: screen.getByLabelText('Correo electrónico'),
    password: screen.getByLabelText('Contraseña'),
    confirmPassword: screen.getByLabelText('Confirmar contraseña'),
    terms: screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
  };
  const fillValid = async () => {
    await user.type(fields.fullName, ANA.fullName);
    await user.type(fields.email, ANA.email);
    await user.type(fields.password, ANA.password);
    await user.type(fields.confirmPassword, ANA.password);
    await user.click(fields.terms);
  };
  const submit = () => user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  return { user, stub, onRegistered, onNavigateToLogin, fields, fillValid, submit, ...view };
}

describe('RegisterForm · US1 Crear una cuenta con datos válidos', () => {
  it('FR-001/FR-003: título, subtítulo, etiquetas y placeholders del contrato de UI', () => {
    const { fields } = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toBeInTheDocument();
    expect(screen.getByText('Completa tus datos para comenzar')).toBeInTheDocument();
    expect(fields.fullName).toHaveAttribute('placeholder', 'Ej: Diego Martínez');
    expect(fields.fullName).toHaveAttribute('autocomplete', 'name');
    expect(fields.email).toHaveAttribute('placeholder', 'tucorreo@ejemplo.com');
    expect(fields.email).toHaveAttribute('type', 'email');
    expect(fields.email).toHaveAttribute('autocomplete', 'email');
    expect(fields.password).toHaveAttribute('type', 'password');
    expect(fields.password).toHaveAttribute('autocomplete', 'new-password');
    expect(fields.confirmPassword).toHaveAttribute('autocomplete', 'new-password');
    expect(fields.terms).not.toBeChecked();
    expect(screen.getByText('o regístrate con')).toBeInTheDocument();
    expect(screen.getByText('¿Ya tienes cuenta?')).toBeInTheDocument();
  });

  it('US1-1: datos válidos + términos → llama al caso de uso y luego a onRegistered', async () => {
    const { stub, onRegistered, fillValid, submit } = setup();
    await fillValid();
    await submit();
    expect(stub.register).toHaveBeenCalledWith({
      fullName: ANA.fullName,
      email: ANA.email,
      password: ANA.password,
      confirmPassword: ANA.password,
      acceptedTerms: true,
    });
    expect(onRegistered).toHaveBeenCalledOnce();
  });

  it('US1-6 (UI): envía el correo tal como se escribió; la normalización es del caso de uso', async () => {
    const { user, stub, fields, fillValid, submit } = setup();
    await fillValid();
    await user.clear(fields.email);
    await user.type(fields.email, 'ANA.Perez@Example.test');
    await submit();
    expect(stub.register.mock.calls[0]?.[0].email).toBe('ANA.Perez@Example.test');
  });

  it('US1-4: durante el envío el botón está ocupado y no admite reenvíos', async () => {
    const { user, stub, onRegistered, fillValid, submit } = setup();
    stub.defer();
    await fillValid();
    await submit();
    const busy = screen.getByRole('button', { name: 'Creando cuenta…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    await user.click(busy);
    await user.keyboard('{Enter}');
    expect(stub.register).toHaveBeenCalledOnce();
    await act(async () => stub.release());
    expect(onRegistered).toHaveBeenCalledOnce();
  });

  it('US1-5: Enter en el campo de confirmación envía el formulario', async () => {
    const { user, stub, fields, fillValid } = setup();
    await fillValid();
    await user.click(fields.confirmPassword);
    await user.keyboard('{Enter}');
    expect(stub.register).toHaveBeenCalledOnce();
  });

  it('FR-022: no tiene violaciones de accesibilidad', async () => {
    const { container } = setup();
    await expectNoA11yViolations(container);
  });
});

describe('RegisterForm · US2 Impedir registros inválidos o duplicados', () => {
  it('US2-1: correo existente → alerta con "Inicia sesión" que navega al login', async () => {
    const { user, onNavigateToLogin, onRegistered, fillValid, submit } = setup(
      createRegisterStub({ kind: 'email-taken' }),
    );
    await fillValid();
    await submit();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Ya existe una cuenta con este correo');
    await user.click(within(alert).getByRole('button', { name: 'Inicia sesión' }));
    expect(onNavigateToLogin).toHaveBeenCalledOnce();
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('US2-2: contraseñas distintas → mensaje junto a la confirmación y sin registro', async () => {
    const { user, stub, fields, fillValid, submit } = setup();
    await fillValid();
    await user.clear(fields.confirmPassword);
    await user.type(fields.confirmPassword, 'otra-clave-99');
    await submit();
    expect(fields.confirmPassword).toHaveAccessibleDescription('Las contraseñas no coinciden');
    expect(stub.register).not.toHaveBeenCalled();
  });

  it('US2-3: sin aceptar los términos → mensaje junto a la casilla y sin registro', async () => {
    const { user, stub, fields, fillValid, submit } = setup();
    await fillValid();
    await user.click(fields.terms);
    await submit();
    expect(fields.terms).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
    expect(stub.register).not.toHaveBeenCalled();
  });

  it('US2-4: tras el rechazo conserva nombre y correo, vacía las contraseñas y enfoca el correo', async () => {
    const { fields, fillValid, submit } = setup(createRegisterStub({ kind: 'email-taken' }));
    await fillValid();
    await submit();
    await screen.findByRole('alert');
    expect(fields.fullName).toHaveValue('Ana Pérez');
    expect(fields.email).toHaveValue('ana.perez@example.test');
    expect(fields.password).toHaveValue('');
    expect(fields.confirmPassword).toHaveValue('');
    expect(fields.email).toHaveFocus();
  });

  it('FR-024/FR-016: servicio no disponible → alerta, contraseñas vacías y foco en el nombre', async () => {
    const { fields, fillValid, submit } = setup(createRegisterStub({ kind: 'unavailable' }));
    await fillValid();
    await submit();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Servicio de registro no disponible. Intenta más tarde.');
    expect(within(alert).queryByRole('button')).not.toBeInTheDocument();
    expect(fields.password).toHaveValue('');
    expect(fields.confirmPassword).toHaveValue('');
    expect(fields.fullName).toHaveFocus();
  });
});

describe('RegisterForm · US3 Validar los campos antes de enviar', () => {
  it('US3-1: formulario vacío → cinco mensajes y foco en "Nombre completo"', async () => {
    const { stub, fields, submit } = setup();
    await submit();
    expect(fields.fullName).toHaveAccessibleDescription('Ingresa tu nombre completo');
    expect(fields.email).toHaveAccessibleDescription('Ingresa tu correo electrónico');
    expect(fields.password).toHaveAccessibleDescription('Ingresa tu contraseña');
    expect(fields.confirmPassword).toHaveAccessibleDescription('Confirma tu contraseña');
    expect(fields.terms).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
    expect(fields.fullName).toHaveFocus();
    expect(stub.register).not.toHaveBeenCalled();
  });

  it.each([
    ['email', 'fullName'],
    ['password', 'fullName,email'],
    ['confirmPassword', 'fullName,email,password'],
    ['terms', 'fullName,email,password,confirmPassword'],
  ] as const)(
    'US3-1: el foco va al primer campo con error: %s cuando los anteriores son válidos',
    async (expected, validFields) => {
      const { user, fields, submit } = setup();
      const values = {
        fullName: 'Ana Pérez',
        email: 'ana@example.test',
        password: 'clave-segura-1',
        confirmPassword: 'clave-segura-1',
      };
      for (const name of validFields.split(',') as (keyof typeof values)[]) {
        await user.type(fields[name], values[name]);
      }
      await submit();
      expect(fields[expected]).toHaveFocus();
    },
  );

  it('US3-2: correo sin formato válido al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.email, 'usuario@');
    await user.tab();
    expect(fields.email).toHaveAccessibleDescription('Ingresa un correo electrónico válido');
  });

  it('US3-3: contraseña de 7 caracteres al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, '1234567');
    await user.click(fields.confirmPassword);
    expect(fields.password).toHaveAccessibleDescription(
      'La contraseña debe tener al menos 8 caracteres',
    );
  });

  it('US3-4: corregir el valor quita el mensaje', async () => {
    const { user, fields } = setup();
    await user.type(fields.email, 'usuario@');
    await user.tab();
    await user.type(fields.email, 'example.test');
    expect(fields.email).not.toHaveAccessibleDescription();
    expect(fields.email).not.toHaveAttribute('aria-invalid');
  });

  it('US3-6: cada campo con error tiene aria-invalid y su mensaje como descripción', async () => {
    const { fields, submit } = setup();
    await submit();
    for (const field of Object.values(fields)) {
      expect(field).toHaveAttribute('aria-invalid', 'true');
    }
  });

  it.each([
    ['fullName', 'a'.repeat(81), 'El nombre no puede superar 80 caracteres'],
    ['email', `${'a'.repeat(246)}@example.test`, 'Ingresa un correo electrónico válido'],
    ['password', 'x'.repeat(129), 'La contraseña no puede superar 128 caracteres'],
  ] as const)(
    'FR-004/FR-005/FR-006: caso límite: %s demasiado largo muestra su mensaje y no registra',
    async (name, value, message) => {
      const { user, stub, fields, fillValid, submit } = setup();
      await fillValid();
      await user.clear(fields[name]);
      await user.click(fields[name]);
      await user.paste(value);
      await submit();
      expect(fields[name]).toHaveAccessibleDescription(message);
      expect(stub.register).not.toHaveBeenCalled();
    },
  );

  it('FR-009: caso límite: el texto pegado se valida igual que el escrito', async () => {
    const { user, stub, fields, submit } = setup();
    await user.type(fields.fullName, 'Ana Pérez');
    await user.click(fields.email);
    await user.paste('ana.perez@example.test');
    await user.click(fields.password);
    await user.paste('clave-segura-1');
    await user.click(fields.confirmPassword);
    await user.paste('clave-segura-1');
    await user.click(fields.terms);
    await submit();
    expect(stub.register).toHaveBeenCalledOnce();
  });
});

describe('RegisterForm · US4 Mostrar u ocultar las contraseñas (FR-017)', () => {
  const toggles = () => {
    const [toggle, confirmToggle] = screen.getAllByRole('button', { name: /contraseña$/ });
    if (!toggle || !confirmToggle) throw new Error('Faltan los controles de visibilidad');
    return [toggle, confirmToggle] as const;
  };

  it('US4-1/US4-2: el control de "Contraseña" alterna la visibilidad y su nombre', async () => {
    const { user, fields } = setup();
    const [toggle] = toggles();
    expect(toggle).toHaveAccessibleName('Mostrar contraseña');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(fields.password).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAccessibleName('Ocultar contraseña');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(fields.password).toHaveAttribute('type', 'password');
  });

  it('US4-3: alternar un campo no cambia el otro', async () => {
    const { user, fields } = setup();
    const [, confirmToggle] = toggles();
    await user.click(confirmToggle);
    expect(fields.confirmPassword).toHaveAttribute('type', 'text');
    expect(fields.password).toHaveAttribute('type', 'password');
  });

  it('US4-4: los dos controles se alcanzan con Tab y se activan con Enter o Espacio', async () => {
    const { user, fields } = setup();
    const [toggle, confirmToggle] = toggles();
    await user.click(fields.password);
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(fields.password).toHaveAttribute('type', 'text');
    await user.tab();
    await user.tab();
    expect(confirmToggle).toHaveFocus();
    await user.keyboard(' ');
    expect(fields.confirmPassword).toHaveAttribute('type', 'text');
  });
});

describe('RegisterForm · US5 Términos y navegación', () => {
  it('US5-4: el diálogo de términos conserva los datos y devuelve el foco al enlace', async () => {
    const { user, fields, fillValid } = setup();
    await fillValid();
    await user.click(fields.terms); // desmarca para comprobar que el enlace no la cambia
    const link = screen.getByRole('button', { name: 'términos y condiciones' });
    await user.click(link);
    expect(screen.getByRole('dialog', { name: 'Términos y condiciones' })).toBeInTheDocument();
    expect(fields.terms).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    expect(fields.fullName).toHaveValue('Ana Pérez');
    expect(fields.email).toHaveValue('ana.perez@example.test');
    expect(fields.password).toHaveValue('clave-segura-1');
    expect(fields.confirmPassword).toHaveValue('clave-segura-1');
  });

  it('US5-1: "Inicia sesión" del pie llama a onNavigateToLogin', async () => {
    const { user, onNavigateToLogin } = setup();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(onNavigateToLogin).toHaveBeenCalledOnce();
  });
});

describe('RegisterForm · US6 Elementos fuera del alcance', () => {
  it.each(['Google', 'Apple'])(
    'US6-1: "%s" muestra "Próximamente", no registra y conserva los datos',
    async (provider) => {
      const { user, stub, fields, fillValid } = setup();
      await fillValid();
      await user.click(screen.getByRole('button', { name: provider }));
      expect(screen.getByRole('status')).toHaveTextContent('Próximamente');
      expect(stub.register).not.toHaveBeenCalled();
      expect(fields.fullName).toHaveValue('Ana Pérez');
      expect(fields.password).toHaveValue('clave-segura-1');
      expect(fields.terms).toBeChecked();
    },
  );
});

describe('RegisterForm · teclado (FR-021)', () => {
  it('FR-021: orden de tabulación según contracts/ui-registro.md', async () => {
    const { user, fields } = setup();
    const [toggle, confirmToggle] = screen.getAllByRole('button', { name: 'Mostrar contraseña' });
    const expected = [
      fields.fullName,
      fields.email,
      fields.password,
      toggle,
      fields.confirmPassword,
      confirmToggle,
      fields.terms,
      screen.getByRole('button', { name: 'términos y condiciones' }),
      screen.getByRole('button', { name: 'Crear cuenta' }),
      screen.getByRole('button', { name: 'Google' }),
      screen.getByRole('button', { name: 'Apple' }),
      screen.getByRole('button', { name: 'Inicia sesión' }),
    ];
    for (const element of expected) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });
});
