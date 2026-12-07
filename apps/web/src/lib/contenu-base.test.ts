import { describe, expect, it } from 'vitest';

import { attributsContenuBase } from './contenu-base';

describe('attributsContenuBase', () => {
  it('fr : rien n’est ajouté', () => {
    expect(attributsContenuBase('fr')).toEqual({});
  });

  it.each(['ar', 'en'] as const)('%s : conteneur lang="fr" dir="ltr"', (langue) => {
    expect(attributsContenuBase(langue)).toEqual({ lang: 'fr', dir: 'ltr' });
  });
});
