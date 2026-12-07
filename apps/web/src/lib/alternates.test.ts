import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { alternates, languesServies, metadonneesDePage } from './alternates';

function langues(valeur: string | undefined) {
  if (valeur === undefined) {
    vi.stubEnv('AZZEL_LANGUES_ACTIVES', undefined as unknown as string);
    delete process.env.AZZEL_LANGUES_ACTIVES;
  } else {
    vi.stubEnv('AZZEL_LANGUES_ACTIVES', valeur);
  }
}

beforeEach(() => {
  vi.stubEnv('APP_URL', undefined as unknown as string);
  delete process.env.APP_URL;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('languesServies', () => {
  it('suit AZZEL_LANGUES_ACTIVES, fr seul si absente', () => {
    langues(undefined);
    expect(languesServies()).toEqual(['fr']);
    langues('fr,ar');
    expect(languesServies()).toEqual(['fr', 'ar']);
  });
});

describe('alternates — languages et canonical', () => {
  it('variable absente : seul fr + x-default vers le français', () => {
    langues(undefined);
    expect(alternates('fr', '/parcours').alternates).toEqual({
      canonical: '/parcours',
      languages: { fr: '/parcours', 'x-default': '/parcours' },
    });
  });

  it('fr,ar : fr, ar et x-default, jamais en', () => {
    langues('fr,ar');
    const { languages } = alternates('ar', '/region').alternates ?? {};
    expect(languages).toEqual({
      fr: '/region',
      ar: '/ar/region',
      'x-default': '/region',
    });
    expect(languages).not.toHaveProperty('en');
  });

  it('fr,ar,en : les trois langues + x-default', () => {
    langues('fr,ar,en');
    expect(alternates('en', '/resultats').alternates?.languages).toEqual({
      fr: '/resultats',
      ar: '/ar/resultats',
      en: '/en/resultats',
      'x-default': '/resultats',
    });
  });

  it('fr,ar,en,ta : la clé hreflang de ta est kab (ta est le tamoul en BCP 47), l’URL reste /ta', () => {
    langues('fr,ar,en,ta');
    const { languages } = alternates('ta', '/resultats').alternates ?? {};
    expect(languages).toEqual({
      fr: '/resultats',
      ar: '/ar/resultats',
      en: '/en/resultats',
      kab: '/ta/resultats',
      'x-default': '/resultats',
    });
    expect(alternates('ta', '/').alternates?.canonical).toBe('/ta');
  });

  it('canonical : chemin localisé dans la langue de la page, accueil compris', () => {
    langues('fr,ar,en');
    expect(alternates('fr', '/').alternates?.canonical).toBe('/');
    expect(alternates('ar', '/').alternates?.canonical).toBe('/ar');
    expect(alternates('en', '/').alternates?.canonical).toBe('/en');
    expect(alternates('ar', '/parcours').alternates?.canonical).toBe('/ar/parcours');
    expect(alternates('ar', '/').alternates?.languages).toMatchObject({
      fr: '/',
      ar: '/ar',
      en: '/en',
      'x-default': '/',
    });
  });
});

describe('alternates — metadataBase (APP_URL)', () => {
  beforeEach(() => langues(undefined));

  it('absente si APP_URL est absente', () => {
    expect(alternates('fr', '/').metadataBase).toBeUndefined();
    expect(alternates('fr', '/')).not.toHaveProperty('metadataBase');
  });

  it('absente si APP_URL est invalide ou non http(s)', () => {
    for (const valeur of ['pas une url', 'ftp://azzel.example', 'javascript:alert(1)', '']) {
      vi.stubEnv('APP_URL', valeur);
      expect(alternates('fr', '/'), valeur).not.toHaveProperty('metadataBase');
    }
  });

  it('présente si APP_URL est http(s)', () => {
    vi.stubEnv('APP_URL', 'https://azzel.example');
    expect(String(alternates('fr', '/').metadataBase)).toBe('https://azzel.example/');
    vi.stubEnv('APP_URL', 'http://localhost:3000');
    expect(String(alternates('fr', '/').metadataBase)).toBe('http://localhost:3000/');
  });
});

describe('metadonneesDePage', () => {
  beforeEach(() => langues('fr,ar'));

  it('conserve les métadonnées de base et ajoute alternates', async () => {
    const meta = await metadonneesDePage(Promise.resolve({ lang: 'ar' }), '/region', {
      title: 'La région',
      robots: { index: false },
    });
    expect(meta.title).toBe('La région');
    expect(meta.robots).toEqual({ index: false });
    expect(meta.alternates?.canonical).toBe('/ar/region');
  });

  it('segment inconnu : retombe sur le français', async () => {
    const meta = await metadonneesDePage(Promise.resolve({ lang: 'xx' }), '/region', {
      title: 'La région',
    });
    expect(meta.alternates?.canonical).toBe('/region');
    expect(meta.title).toBe('La région');
  });

  it('sans base : seulement alternates', async () => {
    const meta = await metadonneesDePage(Promise.resolve({ lang: 'fr' }), '/');
    expect(meta.alternates?.canonical).toBe('/');
    expect(meta.title).toBeUndefined();
  });
});
