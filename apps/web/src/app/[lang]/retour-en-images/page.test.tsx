import { renderToReadableStream } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const serviceMock = vi.hoisted(() => ({
  getRetourImagesPage: vi.fn(),
}));

vi.mock(
  '@/modules/retour-images/service',
  () => serviceMock as unknown as typeof import('@/modules/retour-images/service'),
);

import type { TrailerPlayer, TemoignageView } from '@/modules/retour-images/domain';

import { dictionnaire } from '@azzel/shared';

import RetourEnImagesPage, { dynamic as RETOUR_DYNAMIC, generateMetadata } from './page';
import { estSousAr, liensInternes } from '@/test/liens-internes';
import { fragmentsFrancaisPresents } from '@/test/textes-interface';

const PARAMS_FR = Promise.resolve({ lang: 'fr' });
const PARAMS_AR = Promise.resolve({ lang: 'ar' });

interface PageView {
  trailer: TrailerPlayer | null;
  temoignages: TemoignageView[];
}

const TRAILER_YOUTUBE: PageView = {
  trailer: { kind: 'iframe', url: 'https://www.youtube.com/embed/AbCdEf12345' },
  temoignages: [
    {
      id: 't1',
      citation: 'Des sentiers magnifiques, une organisation impeccable.',
      prenom: 'Yacine',
      editionReference: 'Trail 2026',
      initiales: 'Y',
    },
    {
      id: 't2',
      citation: 'Vivement 2027.<img src=x onerror="alert(1)">',
      prenom: 'Nadia L.',
      editionReference: 'Course Kids 2026',
      initiales: 'NL',
    },
  ],
};

async function rendu(view: PageView): Promise<string> {
  serviceMock.getRetourImagesPage.mockResolvedValue(view);
  const flux = await renderToReadableStream(<RetourEnImagesPage params={PARAMS_FR} />);
  return await new Response(flux).text();
}

describe('page /retour-en-images — rendu public', () => {
  let html = '';

  beforeAll(async () => {
    html = await rendu(TRAILER_YOUTUBE);
  });

  it('dynamique : la matière est relue à chaque requête (force-dynamic épinglé)', () => {
    expect(RETOUR_DYNAMIC).toBe('force-dynamic');
  });

  it('poster cliquable SANS lecteur dans le rendu initial : la vidéo ne se charge qu’au clic', () => {
    expect(html).toContain('aa-trailer__poster');
    expect(html).not.toContain('<video');
    expect(html).not.toContain('<iframe');
    expect(html).not.toContain('youtube.com/embed/AbCdEf12345');
  });

  it('jamais d’autoplay, jamais de son au chargement', () => {
    expect(html).not.toMatch(/autoplay/i);
    expect(html).not.toContain('muted');
  });

  it('témoignages rendus en cartes sobres avec initiales et édition de référence', () => {
    expect(html).toContain('Ils ont couru en 2026');
    expect(html).toContain('Des sentiers magnifiques, une organisation impeccable.');
    expect(html).toContain('>Y<');
    expect(html).toContain('>NL<');
    expect(html).toContain('Trail 2026');
    expect(html).toContain('Course Kids 2026');
  });

  it('citation échappée : aucune balise HTML du contenu n’est exécutée', () => {
    expect(html).toContain('&lt;img src=x');
    expect(html).not.toContain('<img src=x');
  });

  it('pas de carrousel : cartes statiques dans le flux', () => {
    expect(html).not.toMatch(/carousel|slick|swiper|marquee/i);
  });

  it('galerie 2026 : quinze photos lazy avec alt descriptifs et crédit', () => {
    const images = html.match(/<img[^>]*>/g) ?? [];
    const galerie = images.filter((image) => image.includes('photos-2026'));
    expect(galerie.length).toBe(15);
    expect(new Set(galerie.map((image) => image.match(/alt="([^"]*)"/)?.[1])).size).toBe(15);
    expect(html).toContain('@rabahhouali');
    for (const image of galerie) {
      expect(image).toContain('loading="lazy"');
      expect(image).toMatch(/alt="[^"]*2026[^"]*"/);
    }
  });

  it('vouvoiement public, lien retour accueil', () => {
    expect(html).toContain('vous');
    expect(html).not.toMatch(/\b[Tt]u\b|\b[Tt]oi\b/);
    expect(html).toContain('href="/"');
  });
});

describe('page /retour-en-images — dégradations propres', () => {
  it('sans aucune matière : intro + galerie restent, aucun bloc vide ni « bientôt »', async () => {
    const vide = await rendu({ trailer: null, temoignages: [] });
    expect(vide).toContain('id="titre-retour-images"');
    expect(vide).toContain('id="titre-galerie"');
    expect(vide).not.toContain('aa-trailer__poster');
    expect(vide).not.toContain('id="titre-trailer"');
    expect(vide).not.toContain('id="titre-temoignages"');
    expect(vide).not.toMatch(/[Bb]ientôt/);
  });

  it('trailer direct (mp4) : poster sans lecteur, résolution native côté service', async () => {
    const direct = await rendu({
      trailer: { kind: 'video', url: 'https://media.dz/trailer.mp4' },
      temoignages: [],
    });
    expect(direct).toContain('aa-trailer__poster');
    expect(direct).not.toContain('<video');
  });
});

describe('page /retour-en-images — la lecture ne casse jamais la page', () => {
  it('service en erreur (organisation absente, bug de code) : page rendue sans matière', async () => {
    const erreur = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      serviceMock.getRetourImagesPage.mockRejectedValue(
        new Error('Organisation « ait-aissi » absente'),
      );
      const flux = await renderToReadableStream(<RetourEnImagesPage params={PARAMS_FR} />);
      const html = await new Response(flux).text();
      expect(html).toContain('id="titre-retour-images"');
      expect(html).toContain('id="titre-galerie"');
      expect(html).not.toContain('aa-trailer__poster');
      expect(html).not.toContain('id="titre-temoignages"');
      expect(erreur).toHaveBeenCalled();
    } finally {
      erreur.mockRestore();
    }
  });

  it('base indisponible : le service dégrade déjà en vue vide, la page rend pareil', async () => {
    serviceMock.getRetourImagesPage.mockResolvedValue({
      trailer: null,
      temoignages: [],
    });
    const flux = await renderToReadableStream(<RetourEnImagesPage params={PARAMS_FR} />);
    const html = await new Response(flux).text();
    expect(html).toContain('id="titre-galerie"');
    expect(html).not.toContain('aa-trailer__poster');
  });
});

describe('page /retour-en-images — liens internes localisés (13.3.1)', () => {
  it('ar : tous les liens de page sous /ar', async () => {
    serviceMock.getRetourImagesPage.mockResolvedValue(TRAILER_YOUTUBE);
    const flux = await renderToReadableStream(<RetourEnImagesPage params={PARAMS_AR} />);
    const liens = liensInternes(await new Response(flux).text());
    expect(liens).toContain('/ar/parcours');
    expect(liens).toContain('/ar');
    expect(liens.filter((href) => !estSousAr(href))).toEqual([]);
  });

  it('fr : href historiques inchangés', async () => {
    const liens = liensInternes(await rendu(TRAILER_YOUTUBE));
    expect(liens).toContain('/parcours');
    expect(liens).toContain('/');
    expect(liens.filter((href) => estSousAr(href))).toEqual([]);
  });
});

describe('page /retour-en-images — traduite en arabe (13.3.2)', () => {
  const ar = dictionnaire('ar');
  const fr = dictionnaire('fr');
  let htmlAr = '';

  beforeAll(async () => {
    serviceMock.getRetourImagesPage.mockResolvedValue(TRAILER_YOUTUBE);
    const flux = await renderToReadableStream(<RetourEnImagesPage params={PARAMS_AR} />);
    htmlAr = await new Response(flux).text();
  });

  it('aucun texte d’interface français (retour en images et vitrine) dans le HTML', () => {
    expect(fragmentsFrancaisPresents(htmlAr, fr.retourEnImages, fr.vitrine)).toEqual([]);
  });

  it('garde du test : la même vérification trouve les textes dans la page française', async () => {
    const html = await rendu(TRAILER_YOUTUBE);
    expect(fragmentsFrancaisPresents(html, fr.retourEnImages, fr.vitrine).length).toBeGreaterThan(20);
  });

  it('textes arabes : titres, vidéo, galerie, crédit, liens', () => {
    for (const texte of [
      ar.retourEnImages.surtitre,
      ar.retourEnImages.titre,
      ar.retourEnImages.chapeau,
      ar.retourEnImages.titreFilm,
      ar.retourEnImages.titreTemoignages,
      ar.retourEnImages.titreGalerie,
      ar.retourEnImages.credit,
      ar.retourEnImages.lienParcours,
      ar.vitrine.revenirAccueil,
      ar.vitrine.trailer.voir,
      ar.vitrine.trailer.chargementDiffere,
    ]) {
      expect(htmlAr, texte).toContain(texte);
    }
  });

  it('alt des quinze photos de la galerie en arabe, tous distincts', () => {
    const images = (htmlAr.match(/<img[^>]*>/g) ?? []).filter((image) => image.includes('photos-2026'));
    const alts = images.map((image) => image.match(/alt="([^"]*)"/)?.[1] ?? '');
    expect(alts).toHaveLength(15);
    expect(new Set(alts).size).toBe(15);
    for (const alt of alts) {
      expect(alt).toMatch(/[\u0600-\u06FF]/);
      expect(alt).toContain('2026');
    }
  });

  it('témoignages saisis en base : conteneur lang="fr" dir="ltr", texte intact', () => {
    const conteneur = htmlAr.match(/<div[^>]*aa-temoignages[^>]*>/)?.[0] ?? '';
    expect(conteneur).toContain('lang="fr"');
    expect(conteneur).toContain('dir="ltr"');
    expect(htmlAr).toContain('Des sentiers magnifiques, une organisation impeccable.');
    expect(htmlAr).toContain('Course Kids 2026');
  });

  it('fr : aucune marque de langue ajoutée aux témoignages', async () => {
    expect(await rendu(TRAILER_YOUTUBE)).not.toContain('lang="fr"');
  });

  it('metadata : title et description en arabe, canonical sous /ar/retour-en-images', async () => {
    const meta = await generateMetadata({ params: PARAMS_AR });
    expect(meta.title).toBe(ar.retourEnImages.metadata.title);
    expect(meta.description).toBe(ar.retourEnImages.metadata.description);
    expect(String(meta.title)).toMatch(/[\u0600-\u06FF]/);
    expect(String(meta.description)).toMatch(/[\u0600-\u06FF]/);
    expect(meta.alternates?.canonical).toBe('/ar/retour-en-images');
  });

  it('metadata fr inchangée', async () => {
    const meta = await generateMetadata({ params: PARAMS_FR });
    expect(meta.title).toBe('Retour en images');
    expect(meta.description).toContain('Vidéo de la première édition');
  });
});
