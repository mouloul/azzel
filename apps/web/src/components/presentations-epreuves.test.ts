import { describe, expect, it } from 'vitest';

import { PRESENTATIONS_EPREUVES, presentationsEpreuves } from './presentations-epreuves';

describe('presentationsEpreuves', () => {
  it('fr : accroches historiques, épreuve phare = la longue', () => {
    expect(PRESENTATIONS_EPREUVES).toEqual({
      longue: {
        phare: true,
        titre: 'Le Grand Trail d’Aït Aïssi',
        texte: 'Une boucle au départ du stade Agni Lhoudh, sur les sentiers de la forêt de Yakouren.',
      },
      moyenne: {
        titre: 'La Boucle Moyenne',
        texte: 'Le même départ et les mêmes sentiers, sur une distance plus courte.',
      },
    });
  });

  it('ar : textes arabes, noms d’épreuves non traduits', () => {
    const ar = presentationsEpreuves('ar');
    expect(ar.longue?.titre).toBe('Le Grand Trail d’Aït Aïssi');
    expect(ar.moyenne?.titre).toBe('La Boucle Moyenne');
    expect(ar.longue?.texte).toMatch(/[؀-ۿ]/);
    expect(ar.moyenne?.texte).toMatch(/[؀-ۿ]/);
    expect(ar.longue?.phare).toBe(true);
  });
});
