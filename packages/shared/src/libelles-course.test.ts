import { describe, expect, it } from 'vitest';

import { LIBELLES_COURSE, remplirModele } from './libelles-course';

describe('remplirModele', () => {
  it('remplit les jetons connus, plusieurs fois si besoin', () => {
    expect(remplirModele('{n} {u} et {n}', { n: 3, u: 'min' })).toBe('3 min et 3');
  });

  it('jeton inconnu du modèle : valeur ignorée ; jeton sans valeur : laissé tel quel', () => {
    expect(remplirModele('il y a {n} {u}', { n: 2, autre: 'x' })).toBe('il y a 2 {u}');
    expect(remplirModele('sans jeton', { n: 2 })).toBe('sans jeton');
    expect(remplirModele('{toString}', {})).toBe('{toString}');
  });

  it('chaque langue porte les mêmes jetons que le français', () => {
    const jetons = (t: string): string[] => (t.match(/\{\w+\}/g) ?? []).sort();
    for (const langue of ['ar', 'en'] as const) {
      for (const cle of ['synchronise', 'ilYa', 'dernierePositionPastille', 'dernierePositionListe', 'etatVide'] as const) {
        expect(jetons(LIBELLES_COURSE[langue][cle]), `${langue}:${cle}`).toEqual(jetons(LIBELLES_COURSE.fr[cle]));
      }
    }
  });
});
