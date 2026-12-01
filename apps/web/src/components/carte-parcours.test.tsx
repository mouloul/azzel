import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

import { dictionnaire } from '@azzel/shared';

import { CarteParcours } from './carte-parcours';

describe('carte du parcours — sens de lecture (story 13.2)', () => {
  it('le cadre de la carte est de gauche à droite (dir="ltr"), même sous /ar', () => {
    const html = renderToStaticMarkup(
      <CarteParcours
        langue="fr"
        nomEpreuve="La Grande Boucle"
        slug="longue"
        textes={dictionnaire('fr').carte}
        version={1}
      />,
    );
    expect(html).toMatch(/<div[^>]*class="aa-carte__cadre"[^>]*dir="ltr"/);
  });

  it('ar : cadre de la carte en ltr, libellés en arabe, aucun français', () => {
    const html = renderToStaticMarkup(
      <CarteParcours
        langue="ar"
        nomEpreuve="La Grande Boucle"
        slug="longue"
        textes={dictionnaire('ar').carte}
        version={1}
      />,
    );
    expect(html).toMatch(/<div[^>]*class="aa-carte__cadre"[^>]*dir="ltr"/);
    expect(html).toContain(dictionnaire('ar').carte.titre);
    expect(html).toContain(dictionnaire('ar').carte.afficher);
    expect(fragmentsFrancaisPresents(html.replaceAll('OpenTopoMap', ''), dictionnaire('fr').carte)).toEqual([]);
    // Le conteneur de libellés (titre, annonce, bouton) n'est pas en ltr forcé.
    expect(html.match(/dir="ltr"/g)?.length).toBe(1);
  });
});
