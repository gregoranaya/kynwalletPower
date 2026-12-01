import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TERMS_TEXT } from '@/domain/messages';
import { expectNoA11yViolations } from '@/test/a11y';
import { TermsDialog } from './TermsDialog';

describe('TermsDialog (contracts/ui-registro.md, Diálogo de términos)', () => {
  it('FR-018: abierto: dialog con nombre "Términos y condiciones" y el texto de ejemplo', () => {
    render(<TermsDialog open onClose={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Términos y condiciones' });
    for (const paragraph of TERMS_TEXT) {
      expect(dialog).toHaveTextContent(paragraph);
    }
  });

  it('FR-018: cerrado: no se muestra', () => {
    render(<TermsDialog open={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('US5-4: el botón "Cerrar" llama a onClose', async () => {
    const onClose = vi.fn();
    render(<TermsDialog open onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('US5-4: Escape (evento cancel) llama a onClose', () => {
    const onClose = vi.fn();
    render(<TermsDialog open onClose={onClose} />);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('FR-022: abierto no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<TermsDialog open onClose={() => {}} />);
    await expectNoA11yViolations(container);
  });
});
