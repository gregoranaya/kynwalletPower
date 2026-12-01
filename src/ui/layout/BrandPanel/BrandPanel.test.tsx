import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '@/test/a11y';
import { BrandPanel } from './BrandPanel';

const renderPanel = (hideOnMobile?: boolean) =>
  render(
    <BrandPanel
      title={
        <>
          Comienza tu
          <br />
          camino financiero.
        </>
      }
      subtitle="Crea tu cuenta en minutos."
      hideOnMobile={hideOnMobile}
    />,
  );

describe('BrandPanel (contracts/ui-registro.md, Panel de marca)', () => {
  it('FR-001: muestra el titular y el subtítulo recibidos por props', () => {
    renderPanel();
    expect(screen.getByText(/Comienza tu/)).toHaveTextContent('Comienza tucamino financiero.');
    expect(screen.getByText('Crea tu cuenta en minutos.')).toBeInTheDocument();
  });

  it('FR-002: mantiene el logo y la tarjeta ilustrativa oculta a tecnologías de asistencia', () => {
    const { container } = renderPanel();
    expect(screen.getByText('KynWallet')).toBeInTheDocument();
    const card = container.querySelector('[aria-hidden="true"]');
    expect(card).toHaveTextContent('Kyn Card');
    expect(card).toHaveTextContent('STEVEN LUNA');
  });

  it('FR-023: con hideOnMobile aplica la clase que lo oculta por debajo de 960 px', () => {
    const { container } = renderPanel(true);
    expect(container.firstElementChild).toHaveClass('hiddenOnMobile');
  });

  it('FR-023: sin hideOnMobile no aplica esa clase', () => {
    const { container } = renderPanel();
    expect(container.firstElementChild).not.toHaveClass('hiddenOnMobile');
  });

  it('FR-022: no tiene violaciones de accesibilidad', async () => {
    const { container } = renderPanel();
    await expectNoA11yViolations(container);
  });
});
