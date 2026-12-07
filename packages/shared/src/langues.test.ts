import { describe, expect, it } from 'vitest';

import {
  baliseLang,
  cheminLocalise,
  directionDe,
  estLangue,
  LANGUES,
  languesActives,
  NOMS_COURTS_LANGUES,
  NOMS_LANGUES,
  separerLangue,
} from './langues';

describe('directionDe', () => {
  it('rtl pour l’arabe, ltr ailleurs', () => {
    expect(directionDe('ar')).toBe('rtl');
    expect(directionDe('fr')).toBe('ltr');
    expect(directionDe('en')).toBe('ltr');
  });
});

describe('estLangue', () => {
  it('accepte les langues connues, sensible à la casse', () => {
    for (const langue of LANGUES) {
      expect(estLangue(langue)).toBe(true);
    }
    expect(estLangue('EN')).toBe(false);
    expect(estLangue('xx')).toBe(false);
    expect(estLangue('')).toBe(false);
    expect(estLangue(undefined)).toBe(false);
    expect(estLangue(42)).toBe(false);
  });
});

describe('languesActives', () => {
  it('variable absente ou vide : seul fr est servi', () => {
    expect(languesActives(undefined)).toEqual(['fr']);
    expect(languesActives(null)).toEqual(['fr']);
    expect(languesActives('')).toEqual(['fr']);
  });

  it('fr est toujours actif, même s’il n’est pas listé', () => {
    expect(languesActives('ar')).toEqual(['fr', 'ar']);
    expect(languesActives('en')).toEqual(['fr', 'en']);
  });

  it('suit l’ordre canonique, sans doublon', () => {
    expect(languesActives('en,ar,fr,ar')).toEqual(['fr', 'ar', 'en']);
    expect(languesActives('fr,ar,en')).toEqual(['fr', 'ar', 'en']);
  });

  it('ignore les valeurs inconnues et la casse erronée (ar,xx, EN → fr, ar)', () => {
    expect(languesActives('ar,xx, EN')).toEqual(['fr', 'ar']);
  });

  it('tolère les espaces autour des valeurs', () => {
    expect(languesActives(' ar , en ')).toEqual(['fr', 'ar', 'en']);
  });
});

describe('cheminLocalise', () => {
  it('fr : sans préfixe', () => {
    expect(cheminLocalise('fr', '/')).toBe('/');
    expect(cheminLocalise('fr', '/parcours')).toBe('/parcours');
  });

  it('ar et en : préfixe, la racine devient /ar', () => {
    expect(cheminLocalise('ar', '/')).toBe('/ar');
    expect(cheminLocalise('ar', '/resultats')).toBe('/ar/resultats');
    expect(cheminLocalise('en', '/espace-coureur/e-dossard')).toBe('/en/espace-coureur/e-dossard');
  });

  it('une barre initiale unique : jamais d’URL protocol-relative (//evil.com)', () => {
    expect(cheminLocalise('fr', '//evil.com')).toBe('/evil.com');
    expect(cheminLocalise('ar', '//evil.com')).toBe('/ar/evil.com');
    expect(cheminLocalise('fr', '///evil.com/x')).toBe('/evil.com/x');
    expect(cheminLocalise('fr', '/\\evil.com')).toBe('/evil.com');
    expect(cheminLocalise('en', '//')).toBe('/en');
  });

  it('conserve requête et ancre', () => {
    expect(cheminLocalise('ar', '/?x=1')).toBe('/ar?x=1');
    expect(cheminLocalise('en', '/connexion?parcours=inscription')).toBe(
      '/en/connexion?parcours=inscription',
    );
  });
});

describe('separerLangue', () => {
  it('sépare le préfixe de langue', () => {
    expect(separerLangue('/ar/resultats')).toEqual({ langue: 'ar', chemin: '/resultats' });
    expect(separerLangue('/en/espace-coureur/e-dossard')).toEqual({
      langue: 'en',
      chemin: '/espace-coureur/e-dossard',
    });
  });

  it('racine d’une langue', () => {
    expect(separerLangue('/ar')).toEqual({ langue: 'ar', chemin: '/' });
    expect(separerLangue('/ar/')).toEqual({ langue: 'ar', chemin: '/' });
  });

  it('sans préfixe : français', () => {
    expect(separerLangue('/')).toEqual({ langue: 'fr', chemin: '/' });
    expect(separerLangue('/parcours')).toEqual({ langue: 'fr', chemin: '/parcours' });
    expect(separerLangue(null)).toEqual({ langue: 'fr', chemin: '/' });
  });

  it('un segment qui ressemble à une langue sans l’être n’est pas un préfixe', () => {
    expect(separerLangue('/arx/page')).toEqual({ langue: 'fr', chemin: '/arx/page' });
    expect(separerLangue('/EN/page')).toEqual({ langue: 'fr', chemin: '/EN/page' });
  });

  it('une barre initiale unique : jamais d’URL protocol-relative (//evil.com)', () => {
    expect(separerLangue('/ar//evil.com')).toEqual({ langue: 'ar', chemin: '/evil.com' });
    expect(separerLangue('//evil.com')).toEqual({ langue: 'fr', chemin: '/evil.com' });
    expect(separerLangue('/en///evil.com/x')).toEqual({ langue: 'en', chemin: '/evil.com/x' });
    for (const brut of ['/ar//evil.com', '//evil.com']) {
      const { langue, chemin } = separerLangue(brut);
      for (const cible of LANGUES) {
        expect(cheminLocalise(cible, chemin).startsWith('//')).toBe(false);
      }
      expect(langue).toBeDefined();
    }
  });

  it('est l’inverse de cheminLocalise', () => {
    for (const langue of LANGUES) {
      for (const chemin of ['/', '/region', '/espace-coureur/e-dossard']) {
        expect(separerLangue(cheminLocalise(langue, chemin))).toEqual({ langue, chemin });
      }
    }
  });
});

describe('NOMS_COURTS_LANGUES', () => {
  it('un code court non vide par langue, distinct du nom complet et des autres codes', () => {
    for (const langue of LANGUES) {
      expect(NOMS_COURTS_LANGUES[langue]).not.toBe('');
      expect(NOMS_COURTS_LANGUES[langue]).not.toBe(NOMS_LANGUES[langue]);
      expect(NOMS_COURTS_LANGUES[langue].length).toBeLessThan(NOMS_LANGUES[langue].length);
    }
    expect(new Set(LANGUES.map((l) => NOMS_COURTS_LANGUES[l])).size).toBe(LANGUES.length);
  });

  it('valeurs attendues : FR, ع, EN, TA', () => {
    expect(NOMS_COURTS_LANGUES).toEqual({ fr: 'FR', ar: 'ع', en: 'EN', ta: 'TA' });
  });
});

describe('amazigh (story 13.10)', () => {
  it('servi sous /ta, nommé « Tamaziɣt », déclaré lang="kab" (ta = tamoul en BCP 47)', () => {
    expect(LANGUES).toContain('ta');
    expect(NOMS_LANGUES.ta).toBe('Tamaziɣt');
    expect(cheminLocalise('ta', '/parcours')).toBe('/ta/parcours');
    expect(separerLangue('/ta/resultats')).toEqual({ langue: 'ta', chemin: '/resultats' });
    expect(baliseLang('ta')).toBe('kab');
    expect(baliseLang('fr')).toBe('fr');
    expect(directionDe('ta')).toBe('ltr');
  });
});
