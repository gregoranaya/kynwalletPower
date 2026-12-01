import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { Checkbox } from './Checkbox';

function Controlled() {
  const [checked, setChecked] = useState(false);
  return <Checkbox label="Recordarme" checked={checked} onChange={setChecked} />;
}

describe('Checkbox', () => {
  it('US5-2: casilla con etiqueta que alterna su estado', async () => {
    render(<Controlled />);
    const checkbox = screen.getByRole('checkbox', { name: 'Recordarme' });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByText('Recordarme'));
    expect(checkbox).not.toBeChecked();
  });

  it('FR-015: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Controlled />);
    await expectNoA11yViolations(container);
  });
});

describe('Checkbox · props opcionales (research.md R8)', () => {
  it('FR-008: error se muestra bajo la casilla, se vincula con aria-describedby y marca aria-invalid', () => {
    render(
      <Checkbox
        label="Acepto los"
        ariaLabel="Acepto los términos y condiciones"
        checked={false}
        onChange={() => {}}
        error="Debes aceptar los términos y condiciones"
      />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
  });

  it('FR-008: sin error no marca aria-invalid ni descripción', () => {
    render(<Controlled />);
    const checkbox = screen.getByRole('checkbox', { name: 'Recordarme' });
    expect(checkbox).not.toHaveAttribute('aria-invalid');
    expect(checkbox).not.toHaveAttribute('aria-describedby');
  });

  it('US3-1: ref permite enfocar la casilla', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Recordarme" checked={false} onChange={() => {}} ref={ref} />);
    ref.current?.focus();
    expect(screen.getByRole('checkbox')).toHaveFocus();
  });

  it('FR-018: children se renderiza fuera del <label> y no alterna la casilla al pulsarlo', async () => {
    const onChange = vi.fn();
    render(
      <Checkbox
        label="Acepto los"
        ariaLabel="Acepto los términos y condiciones"
        checked={false}
        onChange={onChange}
      >
        <button type="button">términos y condiciones</button>
      </Checkbox>,
    );
    const link = screen.getByRole('button', { name: 'términos y condiciones' });
    expect(link.closest('label')).toBeNull();
    await userEvent.click(link);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('FR-022: con error y contenido adicional no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Checkbox
        label="Acepto los"
        ariaLabel="Acepto los términos y condiciones"
        checked={false}
        onChange={() => {}}
        error="Debes aceptar los términos y condiciones"
      >
        <button type="button">términos y condiciones</button>
      </Checkbox>,
    );
    await expectNoA11yViolations(container);
  });
});
