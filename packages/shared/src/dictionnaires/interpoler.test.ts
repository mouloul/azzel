import { describe, expect, it } from 'vitest';

import { interpoler } from './interpoler';

describe('interpoler', () => {
  it('remplit les jetons, nombres compris, plusieurs fois si besoin', () => {
    expect(interpoler('{n} places sur {capacite} ({n})', { n: 12, capacite: 600 })).toBe(
      '12 places sur 600 (12)',
    );
  });

  it('laisse un jeton sans valeur tel quel', () => {
    expect(interpoler('Bonjour {nom}', {})).toBe('Bonjour {nom}');
  });

  it('ne lit pas les propriétés héritées', () => {
    expect(interpoler('{toString}', {})).toBe('{toString}');
  });

  it('un modèle sans jeton est rendu à l’identique', () => {
    expect(interpoler('Aït Aïssi — 96 %', { n: 1 })).toBe('Aït Aïssi — 96 %');
  });
});
