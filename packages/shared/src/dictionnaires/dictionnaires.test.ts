import { describe, expect, it } from 'vitest';

import { LANGUES } from '../langues';
import { dictionnaire } from './index';
import { kab } from './kab';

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

  it('le français reste la source : textes historiques de la vitrine inchangés (13.3.2)', () => {
    const { accueil, region, retourEnImages, vitrine } = dictionnaire('fr');
    expect(accueil.metadata.title).toBe('Trail d’Aït Aïssi — Week-end Sportif Aït Aïssi');
    expect(accueil.hero.participer).toBe('Participer');
    expect(accueil.bilan.dontFemmes).toBe('dont 36 femmes');
    expect(accueil.valeurs.jeunesse.chiffre).toBe('116 enfants');
    expect(region.metadata.title).toBe('La région');
    expect(retourEnImages.titreTemoignages).toBe('Ils ont couru en 2026');
    expect(vitrine.appelerEquipe).toBe('Appeler l’équipe');
    expect(vitrine.partenaires.titre).toBe('Ils soutiennent le week-end');
    expect(vitrine.photos.coureur847).toBe(
      'Coureur en maillot rayé, dossard 847, sur le parcours, édition 2026',
    );
  });

  it('le français reste la source : textes historiques du parcours inchangés (13.3.3)', () => {
    const { parcours, carte, profil, ravitaillements, unites } = dictionnaire('fr');
    expect(parcours.metadata.title).toBe('Parcours');
    expect(parcours.titre).toBe('Les parcours');
    expect(parcours.section.rubriques.pentes).toBe('Pentes');
    expect(carte.vue3d).toBe('Vue 3D');
    expect(carte.recentrer.titre).toBe('Recentrer sur le parcours');
    expect(profil.paliers.tresRaide).toBe('Très raide');
    expect(profil.repereKm).toBe('km\u202f{valeur}');
    expect(ravitaillements.titre).toBe('Où boire, où manger');
    expect(ravitaillements.postes['ravito-2'].nom).toBe('La montée du milieu');
    expect(unites).toEqual({ km: 'km', m: 'm' });
  });

  const jetons = (texte: string): string[] => (texte.match(/\{\w+\}/g) ?? []).sort();

  function feuillesAvecChemin(objet: unknown, prefixe = ''): [string, string][] {
    if (typeof objet === 'string') return [[prefixe, objet]];
    return Object.entries(objet as Record<string, unknown>).flatMap(([cle, valeur]) =>
      feuillesAvecChemin(valeur, prefixe === '' ? cle : `${prefixe}.${cle}`),
    );
  }

  it.each(['ar', 'en'] as const)('%s : mêmes jetons {…} que le français dans chaque modèle', (langue) => {
    const traduites = new Map(feuillesAvecChemin(dictionnaire(langue)));
    for (const [chemin, texte] of feuillesAvecChemin(dictionnaire('fr'))) {
      expect(jetons(traduites.get(chemin) ?? ''), `${langue}:${chemin}`).toEqual(jetons(texte));
    }
  });

  it('ar : chiffres occidentaux uniquement, et chaque texte contient de l’arabe', () => {
    for (const [chemin, texte] of feuillesAvecChemin(dictionnaire('ar'))) {
      expect(texte, chemin).not.toMatch(/[\u0660-\u0669]/);
      if (/^(vitrine|accueil|region|retourEnImages|unites|parcours|carte|profil|ravitaillements|resultats)\./.test(chemin) && /\p{L}/u.test(texte.replace(/\{\w+\}/g, ''))) {
        expect(texte, chemin).toMatch(/[\u0600-\u06FF]/);
      }
    }
  });

  it('ar : vocabulaire arrêté — « dossard » se dit « رقم الصدرية »', () => {
    const textes = feuillesAvecChemin(dictionnaire('ar')).map(([, texte]) => texte).join('\n');
    expect(textes).toContain('رقم الصدرية');
    expect(textes).not.toContain('البطاقة');
  });
});


describe('dictionnaire arabe — aucune feuille recopiée du français', () => {
  function valeur(d: unknown, chemin: string): string {
    return chemin
      .split('.')
      .reduce<unknown>((courant, cle) => (courant as Record<string, unknown>)[cle], d) as string;
  }
  // Feuilles légitimement identiques : noms propres, sigles, chiffres seuls.
  const IDENTIQUES_PERMIS = new Set<string>([]);

  it('toute feuille fr contenant des lettres a une valeur ar différente et écrite en arabe', () => {
    const fr = dictionnaire('fr');
    const ar = dictionnaire('ar');
    const fautives = cles(fr).filter((chemin) => {
      if (IDENTIQUES_PERMIS.has(chemin)) return false;
      const source = valeur(fr, chemin);
      if (!/\p{L}{3,}/u.test(source.replace(/\{\w+\}/g, ''))) return false;
      const cible = valeur(ar, chemin);
      return cible === source || !/[؀-ۿ]/.test(cible);
    });
    expect(fautives).toEqual([]);
  });
});

describe('dictionnaire kabyle (brouillon, story 13.10 — pas encore une langue du site)', () => {
  const feuilles = (objet: unknown, prefixe = ''): [string, string][] =>
    typeof objet === 'string'
      ? [[prefixe, objet]]
      : Object.entries(objet as Record<string, unknown>).flatMap(([cle, valeur]) =>
          feuilles(valeur, prefixe === '' ? cle : `${prefixe}.${cle}`),
        );
  const source = feuilles(dictionnaire('fr'));
  const traduites = new Map(feuilles(kab));
  const jetons = (texte: string): string[] => (texte.match(/\{\w+\}/g) ?? []).sort();

  it('mêmes clés que le français, aucune valeur vide', () => {
    expect([...traduites.keys()].sort()).toEqual(source.map(([chemin]) => chemin).sort());
    for (const [chemin, texte] of source) {
      if (texte !== '') expect(traduites.get(chemin), chemin).not.toBe('');
    }
  });

  it('mêmes jetons {…} que le français dans chaque modèle', () => {
    for (const [chemin, texte] of source) {
      expect(jetons(traduites.get(chemin) ?? ''), chemin).toEqual(jetons(texte));
    }
  });

  it('écriture latine berbère : ni tifinagh, ni arabe, ni chiffres arabes-indiens ; glossaire appliqué', () => {
    const tout = [...traduites.values()].join('\n');
    expect(tout).not.toMatch(/[ⴰ-⵿؀-ۿ]/);
    expect(kab.coquille.nomLieu).toBe('At Ɛisi');
    expect(tout).not.toMatch(/Aït Aïssi|Yakouren/);
  });

  it('aucune phrase recopiée du français (hors unités, montants, sigles)', () => {
    const PERMIS = /^(\{\w+\} ?(km|DA)|[A-Za-z\-]{1,6}|T-shirt|RIP Baridimob|Topo|J-7)$/;
    const recopiees = source
      .filter(([chemin, texte]) => /\p{L}{3,}/u.test(texte.replace(/\{\w+\}/g, '')) && traduites.get(chemin) === texte)
      .filter(([, texte]) => !PERMIS.test(texte))
      .map(([chemin]) => chemin);
    expect(recopiees).toEqual([]);
  });
});
