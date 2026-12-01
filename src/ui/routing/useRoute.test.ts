import { act, renderHook } from '@testing-library/react';
import { useRoute } from './useRoute';

describe('useRoute (contracts/routing.md)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/login');
  });

  it('N1: carga inicial en /registro', () => {
    window.history.replaceState(null, '', '/registro');
    const { result } = renderHook(() => useRoute());
    expect(result.current.route).toBe('/registro');
  });

  it.each(['/', '/otra-ruta', '/registro/extra'])(
    'N2: ruta desconocida (%s) → replaceState a /login sin agregar historial',
    (path) => {
      window.history.replaceState(null, '', path);
      const lengthBefore = window.history.length;
      const { result } = renderHook(() => useRoute());
      expect(result.current.route).toBe('/login');
      expect(window.location.pathname).toBe('/login');
      expect(window.history.length).toBe(lengthBefore);
    },
  );

  it('N3: navigate hace pushState y actualiza la ruta', () => {
    const { result } = renderHook(() => useRoute());
    const lengthBefore = window.history.length;
    act(() => result.current.navigate('/registro'));
    expect(result.current.route).toBe('/registro');
    expect(window.location.pathname).toBe('/registro');
    expect(window.history.length).toBe(lengthBefore + 1);
  });

  it('N4 (US5-3): un popstate actualiza la ruta', () => {
    const { result } = renderHook(() => useRoute());
    act(() => {
      window.history.pushState(null, '', '/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.route).toBe('/registro');
  });

  it('N4: elimina el listener de popstate al desmontar', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useRoute());
    unmount();
    expect(remove).toHaveBeenCalledWith('popstate', expect.any(Function));
    remove.mockRestore();
  });
});
