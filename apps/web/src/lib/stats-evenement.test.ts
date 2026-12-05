import { afterEach, describe, expect, it, vi } from 'vitest';

import { suivreEvenement } from './stats-evenement';

// L'environnement de test est « node » : window est simulé puis retiré.
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('suivreEvenement', () => {
  it('ne fait rien et ne lève pas sans window (rendu serveur)', () => {
    expect(() => suivreEvenement('inscription-envoyee')).not.toThrow();
  });

  it('ne fait rien sans script Umami chargé', () => {
    vi.stubGlobal('window', {});
    expect(() => suivreEvenement('inscription-envoyee')).not.toThrow();
  });

  it('ne fait rien si umami.track n’est pas une fonction', () => {
    vi.stubGlobal('window', { umami: { track: 'oups' } });
    expect(() => suivreEvenement('inscription-envoyee')).not.toThrow();
  });

  it('transmet le nom et les données à window.umami.track', () => {
    const track = vi.fn();
    vi.stubGlobal('window', { umami: { track } });
    suivreEvenement('inscription-envoyee', { parcours: '28km', etape: 2, pro: false });
    expect(track).toHaveBeenCalledWith('inscription-envoyee', {
      parcours: '28km',
      etape: 2,
      pro: false,
    });
  });

  it('transmet le nom seul quand il n’y a pas de données', () => {
    const track = vi.fn();
    vi.stubGlobal('window', { umami: { track } });
    suivreEvenement('clic-parcours');
    expect(track).toHaveBeenCalledWith('clic-parcours', undefined);
  });

  it('avale une exception levée par le script de mesure', () => {
    vi.stubGlobal('window', {
      umami: {
        track: () => {
          throw new Error('boum');
        },
      },
    });
    expect(() => suivreEvenement('inscription-envoyee')).not.toThrow();
  });
});
