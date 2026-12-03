import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./bientot.css', () => ({}));

// La page lit la date de course et le téléphone en base : isolés par mock, le
// test ne dépend d'aucune base joignable.
const lectures = vi.hoisted(() => ({
  dateCourse: { libelle: 'printemps 2027', phrase: 'au printemps 2027' },
  telephone: '+213 555 010 200',
}));

vi.mock('@/modules/inscriptions/service', async (importOriginal) => {
  const reel = await importOriginal<typeof import('@/modules/inscriptions/service')>();
  return { ...reel, getDateCourseVitrine: vi.fn(async () => lectures.dateCourse) };
});

vi.mock('@/lib/assistance-phone', () => ({
  lireTelephoneAssistancePublic: vi.fn(async () => lectures.telephone),
}));

import BientotPage, { dynamic, metadata } from './page';

const ENV_INITIAL = { ...process.env };

async function rendu(): Promise<string> {
  return renderToStaticMarkup(await BientotPage());
}

describe('page de garde /bientot', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    process.env.AZZEL_OUVERTURE = '2026-12-15T07:00:00Z';
  });
  afterEach(() => {
    vi.useRealTimers();
    process.env = { ...ENV_INITIAL };
  });

  it('rendu serveur complet : marque, titre, compte à rebours, date lisible sans JS', async () => {
    const html = await rendu();
    expect(html).toContain('Trail d’Aït Aïssi');
    expect(html).not.toContain('Week-end Sportif');
    expect(html).toContain('page-garde__logo');
    // 13 j 21 h 00 min 00 s entre le 01/12 10:00Z et le 15/12 07:00Z.
    expect(html).toMatch(/>13<\/span><span class="page-garde__libelle">jours/);
    expect(html).toMatch(/>21<\/span><span class="page-garde__libelle">heures/);
    for (const libelle of ['jours', 'heures', 'minutes', 'secondes']) {
      expect(html).toContain(`>${libelle}</span>`);
    }
    expect(html).toContain('Ouverture des inscriptions le');
    expect(html).toContain('mardi 15 décembre 2026 à 8 h');
    expect(html).toContain('dateTime="2026-12-15T07:00:00.000Z"');
  });

  it('hero : photo de la ligne de départ, voile, surtitre de saison, crête', async () => {
    const html = await rendu();
    expect(html).toContain('aa-hero page-garde');
    expect(html).toContain('aa-photo--couverture');
    expect(html).toContain('/charte/photos-2026/aitaissi-2026-ligne-depart-640.webp');
    expect(html).toContain('/charte/photos-2026/aitaissi-2026-ligne-depart-1280.webp');
    expect(html).toContain('fetchPriority="high"');
    expect(html).toContain('aa-hero__veil');
    expect(html).toContain('2ᵉ édition · Printemps 2027');
    expect(html).toContain('data-crete');
    expect(html).toMatch(/<h1 class="page-garde__titre" id="titre-garde">Trail d’Aït Aïssi<\/h1>/);
  });

  it('récit : accroche, bilan officiel 2026, rendez-vous à la date de la vitrine', async () => {
    const html = await rendu();
    expect(html).toContain('Les sentiers d’Aït\u00a0Aïssi vous ont manqué\u00a0? Nous\u00a0aussi.');
    // Chiffres du bilan officiel 2026 — les mêmes que l'accueil, rien d'inventé.
    for (const chiffre of ['279\u00a0inscrits', '214\u00a0coureurs', 'dont 36\u00a0femmes', '116\u00a0enfants']) {
      expect(html).toContain(chiffre);
    }
    expect(html).toContain('on vous donne rendez-vous au printemps 2027 :');
    expect(html).toContain('deux jours de sport et de fête au départ du stade Agni\u00a0Lhoudh');
  });

  it('au programme : les deux épreuves avec leur distance et les sports à découvrir', async () => {
    const html = await rendu();
    expect(html).toContain('Au programme');
    for (const [chiffre, nom] of [
      ['28\u00a0km', 'La Grande Boucle'],
      ['13\u00a0km', 'La Boucle Moyenne'],
      ['2\u00a0jours', 'Sports à découvrir'],
    ]) {
      expect(html).toContain(`<p class="page-garde__epreuve-chiffre">${chiffre}</p>`);
      expect(html).toContain(`<h2 class="page-garde__epreuve-nom">${nom}</h2>`);
    }
    expect(html).toContain('Tout le week-end au stade, initiations et découvertes d’autres sports, pour petits et grands.');
    expect(html).not.toContain('Deux trails');
  });

  it('compte à rebours annoncé et date d’ouverture', async () => {
    const html = await rendu();
    expect(html).toContain('Le compte à rebours est lancé');
    expect(html).toContain('Ouverture des inscriptions le');
    expect(html).not.toContain('tout s’ouvre');
  });

  it('la date exacte de la course reste celle de la vitrine (libellé de repli, sans fuite)', async () => {
    lectures.dateCourse = { libelle: 'prochainement', phrase: 'prochainement' };
    try {
      const html = await rendu();
      expect(html).toContain('2ᵉ édition · Prochainement');
    } finally {
      lectures.dateCourse = { libelle: 'printemps 2027', phrase: 'au printemps 2027' };
    }
  });

  it('aucun lien interne : tel: et réseaux sociaux seulement, en nouvel onglet', async () => {
    const html = await rendu();
    const balises = html.match(/<a\b[^>]*>/g) ?? [];
    const hrefs = balises.map((b) => b.match(/href="([^"]*)"/)?.[1] ?? '');
    for (const href of hrefs) {
      expect(href.startsWith('/'), href).toBe(false);
      expect(href.startsWith('#'), href).toBe(false);
    }
    expect(html).toContain('Appeler l’équipe');
    expect(hrefs).toContain('tel:+213555010200');
    const exterieurs = [
      'https://www.facebook.com/people/Weekend-Sportif-Ait-Aissi/61578660363827/',
      'https://www.instagram.com/weekendsportifait/',
      'https://www.tiktok.com/@weekend.sportif.a',
    ];
    for (const url of exterieurs) {
      const balise = balises.find((b) => b.includes(`href="${url}"`));
      expect(balise, url).toBeDefined();
      expect(balise).toContain('target="_blank"');
      expect(balise).toContain('rel="noopener noreferrer"');
    }
    expect(hrefs).toHaveLength(4);
    expect(html).toContain('Suivez l’aventure en attendant');
    expect(html).toContain('tout se passe sur nos réseaux');
  });

  it('aria-live poli sur un résumé à la minute ; les chiffres défilants sont masqués', async () => {
    const html = await rendu();
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('Ouverture dans 13 jours, 21 heures et 0 minute.');
    expect(html).toMatch(/<ul class="page-garde__unites" aria-hidden="true">/);
  });

  it('dynamique, indexable, canonique / et aperçu de partage', () => {
    expect(dynamic).toBe('force-dynamic');
    // Servie sous toutes les URL jusqu'à l'ouverture : un noindex sortirait le domaine des moteurs.
    expect(metadata.robots).toBeUndefined();
    // Titre d'onglet hors gabarit du layout : le trail, pas le Week-end Sportif.
    expect(metadata.title).toEqual({ absolute: 'Trail d’Aït Aïssi — Inscriptions bientôt ouvertes' });
    expect(metadata.description).toContain('28 km et 13 km');
    expect(metadata.alternates).toEqual({ canonical: '/' });
    expect(metadata.openGraph).toMatchObject({
      url: '/',
      title: 'Trail d’Aït Aïssi — Inscriptions bientôt ouvertes',
      images: [expect.objectContaining({ width: 1200, height: 630 })],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('JSON-LD SportsEvent seulement quand la date exacte est publique', async () => {
    expect(await rendu()).not.toContain('SportsEvent');
    lectures.dateCourse = { libelle: '26 mars 2027', phrase: 'le 26 mars 2027', iso: '2027-03-26' } as never;
    try {
      const html = await rendu();
      expect(html).toContain('<script type="application/ld+json">');
      expect(html).toContain('"@type":"SportsEvent"');
      expect(html).toContain('"startDate":"2027-03-26"');
    } finally {
      lectures.dateCourse = { libelle: 'printemps 2027', phrase: 'au printemps 2027' };
    }
  });

  it('date illisible : page de garde sans compte à rebours', async () => {
    process.env.AZZEL_OUVERTURE = 'demain';
    const html = await rendu();
    expect(html).toContain('Ouverture prochainement.');
    expect(html).not.toContain('Le compte à rebours est lancé');
    expect(html).not.toContain('page-garde__unites');
    expect(html).toContain('tel:');
  });

  it('variable absente ou heure passée : redirection vers /', async () => {
    delete process.env.AZZEL_OUVERTURE;
    await expect(rendu()).rejects.toThrow(/NEXT_REDIRECT/);
    process.env.AZZEL_OUVERTURE = '2026-12-15T07:00:00Z';
    vi.setSystemTime(new Date('2026-12-15T07:00:00Z'));
    await expect(rendu()).rejects.toThrow(/NEXT_REDIRECT/);
  });
});
