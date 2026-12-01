import { describe, expect, it } from 'vitest';

import { LANGUES } from '../langues';
import { dictionnaire } from './index';

function cles(objet: unknown, prefixe = ''): string[] {
  if (typeof objet === 'string') {
    return [prefixe];
  }
  return Object.entries(objet as Record<string, unknown>).flatMap(([cle, valeur]) =>
    cles(valeur, prefixe === '' ? cle : `${prefixe}.${cle}`),
  );
}

describe('dictionnaires', () => {
  it.each(LANGUES)('%s : mêmes clés que le français, aucune valeur vide', (langue) => {
    const source = cles(dictionnaire('fr')).sort();
    expect(cles(dictionnaire(langue)).sort()).toEqual(source);
    for (const chemin of source) {
      const valeur = chemin
        .split('.')
        .reduce<unknown>((courant, cle) => (courant as Record<string, unknown>)[cle], dictionnaire(langue));
      expect(valeur, `${langue}:${chemin}`).not.toBe('');
    }
  });

  it('le français reste la source : textes historiques de la coquille inchangés', () => {
    const fr = dictionnaire('fr');
    expect(fr.coquille.lienEvitement).toBe('Aller au contenu');
    expect(fr.coquille.logoAria).toBe('Week-end Sportif Aït Aïssi — Accueil');
    expect(fr.coquille.navigationEntete).toBe('La course');
    expect(fr.coquille.navigationPied).toBe('Le week-end sportif');
    expect(fr.coquille.mentionPied).toBe('Plateforme Azzel');
  });

  it('le français reste la source : textes historiques du chrome inchangés (13.3.1)', () => {
    const { chrome } = dictionnaire('fr');
    expect(chrome.theme).toEqual({ groupe: 'Thème', clair: 'Thème clair', sombre: 'Thème sombre' });
    expect(chrome.monTrail.onglet).toBe('Mon trail');
    expect(chrome.monTrail.connexion).toBe('Me connecter');
    expect(chrome.monTrail.inscription).toBe('M’inscrire');
    expect(chrome.monTrail.deconnexion).toBe('Me déconnecter');
    expect(chrome.administration).toBe('Administration');
  });
});
