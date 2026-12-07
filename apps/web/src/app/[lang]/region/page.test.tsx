import { renderToReadableStream } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const contenusServiceMock = vi.hoisted(() => ({
  getRegionPage: vi.fn(),
  REGION_PAGE_VIDE: { blocs: [] },
}));

vi.mock(
  '@/modules/contenus/service',
  () =>
    contenusServiceMock as unknown as typeof import('@/modules/contenus/service'),
);

import { dictionnaire } from '@azzel/shared';

import RegionPage, { dynamic as REGION_DYNAMIC, generateMetadata } from './page';
import { estSousAr, liensInternes } from '@/test/liens-internes';
import { fragmentsFrancaisPresents } from '@/test/textes-interface';

const PARAMS_FR = Promise.resolve({ lang: 'fr' });
const PARAMS_AR = Promise.resolve({ lang: 'ar' });
const PARAMS_EN = Promise.resolve({ lang: 'en' });
const PARAMS_TA = Promise.resolve({ lang: 'ta' });

const BLOCS = [
  {
    slug: 'region',
    titre: 'Aït Aïssi et la forêt de Yakouren',
    corps: 'Le village d’Aït Aïssi se situe dans la commune de Yakouren.',
  },
  {
    slug: 'hebergement',
    titre: 'Hébergement',
    corps: 'Liste à confirmer par le comité.',
  },
  {
    slug: 'restauration',
    titre: 'Restauration',
    corps: 'Restauration au village du stade.',
  },
  {
    slug: 'annexes',
    titre: 'Événements annexes',
    corps: 'Course Kids et animations au village.',
  },
  {
    slug: 'consignes-securite',
    titre: 'Consignes de sécurité',
    corps:
      'Ne défiez pas la montagne : préparez votre course.\n\nLes singes sacrés du Jurjura sont des animaux sauvages : ne les nourrissez pas.<img src=x onerror="alert(1)">',
  },
];

async function rendu(blocs = BLOCS): Promise<string> {
  contenusServiceMock.getRegionPage.mockResolvedValue({ blocs });
  const flux = await renderToReadableStream(<RegionPage params={PARAMS_FR} />);
  return await new Response(flux).text();
}

describe('page /region — rendu public', () => {
  let html = '';

  beforeAll(async () => {
    html = await rendu();
  });

  it('dynamique : les contenus sont relus à chaque requête (force-dynamic épinglé)', () => {
    // Supprimer l'export `dynamic` (retour au statique) casserait le
    // « reflété au rechargement » : ce test devient rouge.
    expect(REGION_DYNAMIC).toBe('force-dynamic');
  });

  it('titre de page et sections dans l’ordre région → consignes', () => {
    expect(html).toContain('id="titre-region"');
    const titres = [
      'Aït Aïssi et la forêt de Yakouren',
      'Hébergement',
      'Restauration',
      'Événements annexes',
      'Consignes de sécurité',
    ];
    let precedent = html.indexOf('id="titre-region"');
    for (const titre of titres) {
      const position = html.indexOf(titre);
      expect(position).toBeGreaterThan(-1);
      expect(position).toBeGreaterThan(precedent);
      precedent = position;
    }
  });

  it('consignes : montagne et singes sacrés du Jurjura présents', () => {
    expect(html).toContain('Ne défiez pas la montagne');
    expect(html).toContain('singes sacrés du Jurjura');
  });

  it('corps échappé : aucune balise HTML du contenu n’est exécutée', () => {
    expect(html).toContain('&lt;img src=x');
    expect(html).not.toContain('<img src=x');
  });

  it('liens croisés vers /parcours et l’accueil', () => {
    expect(html).toContain('href="/parcours"');
    expect(html).toContain('href="/"');
  });

  it('aucune citation kabyle sur la page région (réservée aux ravitaillements)', () => {
    expect(html).not.toContain('Aman d laman');
  });
});

describe('page /region — blocs manquants', () => {
  it('seuls les blocs présents sont rendus, aucune section vide', async () => {
    const partiel = await rendu([BLOCS[0]!, BLOCS[4]!]);
    expect(partiel).toContain('Aït Aïssi et la forêt de Yakouren');
    expect(partiel).toContain('Consignes de sécurité');
    expect(partiel).not.toContain('Hébergement');
  });

  it('sans aucun bloc : coquille statique rendue', async () => {
    const vide = await rendu([]);
    expect(vide).toContain('id="titre-region"');
    expect(vide).not.toContain('aa-region-section"');
  });
});

describe('page /region — liens internes localisés (13.3.1)', () => {
  it('ar : tous les liens de page sous /ar', async () => {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs: BLOCS });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_AR} />);
    const liens = liensInternes(await new Response(flux).text());
    expect(liens).toContain('/ar/parcours');
    expect(liens).toContain('/ar');
    expect(liens.filter((href) => !estSousAr(href))).toEqual([]);
  });

  it('fr : href historiques inchangés', async () => {
    const liens = liensInternes(await rendu());
    expect(liens).toContain('/parcours');
    expect(liens).toContain('/');
    expect(liens.filter((href) => estSousAr(href))).toEqual([]);
  });
});

describe('page /region — traduite en arabe (13.3.2)', () => {
  const ar = dictionnaire('ar');
  const fr = dictionnaire('fr');
  let htmlAr = '';

  beforeAll(async () => {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs: BLOCS });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_AR} />);
    htmlAr = await new Response(flux).text();
  });

  it('aucun texte d’interface français (région et vitrine) dans le HTML', () => {
    expect(fragmentsFrancaisPresents(htmlAr, fr.region, fr.vitrine)).toEqual([]);
  });

  it('garde du test : la même vérification trouve les textes dans la page française', async () => {
    expect(fragmentsFrancaisPresents(await rendu(), fr.region, fr.vitrine).length).toBeGreaterThan(4);
  });

  it('textes arabes de la page : surtitre, titre, chapeau, liens', () => {
    for (const texte of [
      ar.region.surtitre,
      ar.region.titre,
      ar.region.chapeau,
      ar.region.lienParcours,
      ar.vitrine.revenirAccueil,
    ]) {
      expect(htmlAr, texte).toContain(texte);
    }
  });

  it('page sans bloc : la note est en arabe', async () => {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs: [] });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_AR} />);
    const html = await new Response(flux).text();
    expect(html).toContain(ar.region.sansBlocs);
    expect(fragmentsFrancaisPresents(html, fr.region)).toEqual([]);
  });

  it('blocs saisis en base : chaque section marquée lang="fr" dir="ltr", contenu intact', () => {
    const sections = htmlAr.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(BLOCS.length);
    for (const section of sections) {
      expect(section).toContain('lang="fr"');
      expect(section).toContain('dir="ltr"');
    }
    expect(htmlAr).toContain('Hébergement');
    expect(htmlAr).toContain('Ne défiez pas la montagne');
  });

  it('fr : aucune marque de langue ajoutée aux blocs', async () => {
    expect(await rendu()).not.toContain('lang="fr"');
  });

  it('metadata : title et description en arabe, canonical sous /ar/region', async () => {
    const meta = await generateMetadata({ params: PARAMS_AR });
    expect(meta.title).toBe(ar.region.metadata.title);
    expect(meta.description).toBe(ar.region.metadata.description);
    expect(String(meta.title)).toMatch(/[\u0600-\u06FF]/);
    expect(String(meta.description)).toMatch(/[\u0600-\u06FF]/);
    expect(meta.alternates?.canonical).toBe('/ar/region');
  });

  it('metadata fr inchangée', async () => {
    const meta = await generateMetadata({ params: PARAMS_FR });
    expect(meta.title).toBe('La région');
    expect(meta.description).toContain('Hébergement, restauration');
  });
});

describe('page /region — contenus traduits (13.7)', () => {
  const BLOCS_MIXTES = [
    { slug: 'region', titre: 'المنطقة', corps: 'نص عربي عن القرية.', traduit: true },
    { slug: 'hebergement', titre: 'Hébergement', corps: 'Ou dormir au village.', traduit: false },
  ];

  async function renduAr(blocs: unknown[]): Promise<string> {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_AR} />);
    return await new Response(flux).text();
  }

  it('la langue de la page est transmise au service', async () => {
    await renduAr(BLOCS_MIXTES);
    expect(contenusServiceMock.getRegionPage).toHaveBeenLastCalledWith({}, 'ar');
    await rendu();
    expect(contenusServiceMock.getRegionPage).toHaveBeenLastCalledWith({}, 'fr');
  });

  it('/ar : bloc traduit sans lang="fr", bloc sans traduction en français marqué lang="fr" dir="ltr"', async () => {
    const html = await renduAr(BLOCS_MIXTES);
    const sections = html.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    expect(sections[0]).not.toContain('lang=');
    expect(sections[0]).not.toContain('dir=');
    expect(sections[1]).toContain('lang="fr"');
    expect(sections[1]).toContain('dir="ltr"');
    expect(html).toContain('نص عربي عن القرية.');
    expect(html).toContain('Ou dormir au village.');
  });

  it('/ar : tous les blocs traduits, plus aucune marque lang="fr" sur les blocs', async () => {
    const html = await renduAr(BLOCS_MIXTES.map((bloc) => ({ ...bloc, traduit: true })));
    const sections = html.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    for (const section of sections) {
      expect(section).not.toContain('lang="fr"');
    }
  });

  it('fr : blocs sans marque, même quand le service les dit traduits', async () => {
    expect(await rendu(BLOCS_MIXTES.map((bloc) => ({ ...bloc, titre: bloc.titre, corps: bloc.corps })))).not.toContain(
      'lang="fr"',
    );
  });
});

describe('page /region — contenus traduits en anglais (13.8)', () => {
  const BLOCS_EN = [
    { slug: 'region', titre: 'The region', corps: 'English text about the village.', traduit: true },
    { slug: 'hebergement', titre: 'Hébergement', corps: 'Ou dormir au village.', traduit: false },
  ];

  async function renduEn(blocs: unknown[]): Promise<string> {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_EN} />);
    return await new Response(flux).text();
  }

  it('la langue en est transmise au service', async () => {
    await renduEn(BLOCS_EN);
    expect(contenusServiceMock.getRegionPage).toHaveBeenLastCalledWith({}, 'en');
  });

  it('/en : bloc traduit affiché sans marque, bloc sans traduction en français marqué lang="fr" dir="ltr"', async () => {
    const html = await renduEn(BLOCS_EN);
    const sections = html.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    expect(sections[0]).not.toContain('lang=');
    expect(sections[0]).not.toContain('dir=');
    expect(sections[1]).toContain('lang="fr"');
    expect(sections[1]).toContain('dir="ltr"');
    expect(html).toContain('English text about the village.');
    expect(html).toContain('Ou dormir au village.');
  });

  it('/en : tous les blocs traduits, aucune marque lang="fr" sur les blocs', async () => {
    const html = await renduEn(BLOCS_EN.map((bloc) => ({ ...bloc, traduit: true })));
    const sections = html.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    for (const section of sections) {
      expect(section).not.toContain('lang="fr"');
    }
  });
});

describe('page /region — amazigh (13.10)', () => {
  async function renduTa(blocs: unknown[]): Promise<string> {
    contenusServiceMock.getRegionPage.mockResolvedValue({ blocs });
    const flux = await renderToReadableStream(<RegionPage params={PARAMS_TA} />);
    return await new Response(flux).text();
  }

  it('/ta : langue transmise au service, bloc traduit sans marque, bloc français marqué lang="fr" (jamais lang="ta")', async () => {
    const html = await renduTa([
      { slug: 'region', titre: 'Tamnaṭt', corps: 'Taddart n At Ɛisi.', traduit: true },
      { slug: 'hebergement', titre: 'Hébergement', corps: 'Ou dormir au village.', traduit: false },
    ]);
    expect(contenusServiceMock.getRegionPage).toHaveBeenLastCalledWith({}, 'ta');
    const sections = html.match(/<section[^>]*aa-region-section[^>]*>/g) ?? [];
    expect(sections).toHaveLength(2);
    expect(sections[0]).not.toContain('lang=');
    expect(sections[1]).toContain('lang="fr"');
    expect(html).toContain('Taddart n At Ɛisi.');
    expect(html).not.toContain('lang="ta"');
  });
});
