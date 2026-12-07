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
        titre: 'Le 13 km d’Aït Aïssi',
        texte: 'Le même départ et les mêmes sentiers, sur une distance plus courte.',
      },
    });
  });

  it('ar : textes et noms d’épreuves en arabe (décision PO du 07/12/2026)', () => {
    const ar = presentationsEpreuves('ar');
    expect(ar.longue?.titre).toBe('الترايل الكبير لآيت عيسي');
    expect(ar.moyenne?.titre).toBe('سباق 13 كم لآيت عيسي');
    expect(ar.longue?.texte).toMatch(/[؀-ۿ]/);
    expect(ar.moyenne?.texte).toMatch(/[؀-ۿ]/);
    expect(ar.longue?.phare).toBe(true);
  });

  it('en : noms d’épreuves en anglais', () => {
    const en = presentationsEpreuves('en');
    expect(en.longue?.titre).toBe('The Aït Aïssi Grand Trail');
    expect(en.moyenne?.titre).toBe('The Aït Aïssi 13 km');
  });
});
