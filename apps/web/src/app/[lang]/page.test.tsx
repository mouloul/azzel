import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { renderToReadableStream } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';


// L’accueil lit la section partenaires en base (dynamique, story 2.3) : le
// composant est asynchrone — rendu via renderToReadableStream (l’API statique
// synchro ne supporte pas les composants asynchrones). Cette lecture est
// isolée par mock ; chaque mode a sa suite dédiée dans
// section-partenaires.test.tsx.
const sponsorsServiceMock = vi.hoisted(() => ({
  getPartenairesSection: vi.fn(),
}));

vi.mock(
  '@/modules/sponsors/service',
  () =>
    sponsorsServiceMock as unknown as typeof import('@/modules/sponsors/service'),
);

// Story 9.3 : la section parcours de l’accueil lit les épreuves via le
// contrat dédié (lui-même branché sur getParcoursPage — voir
// section-parcours.test.tsx pour le rendu complet, vues actuelle et épopée 11).
const sectionParcoursMock = vi.hoisted(() => ({
  getSectionParcours: vi.fn(),
}));

vi.mock(
  '@/modules/contenus/section-parcours',
  () =>
    sectionParcoursMock as unknown as typeof import('@/modules/contenus/section-parcours'),
);

// La date de course se lit en base (réglage d'administration) : isolée par mock,
// le reste du module service garde son vrai comportement (compteur muet sans base).
const dateCourseMock = vi.hoisted(() => ({
  date: { libelle: 'printemps 2027', phrase: 'au printemps 2027' } as import('@/modules/inscriptions/domain').DateCourseAffichee,
}));
// Compteur de places : muet par défaut (comme sans base), réglé par les tests 13.3.2.
const placesMock = vi.hoisted(() => ({
  etat: { capacite: 0, restantes: 0, afficher: false, complet: false },
}));

vi.mock('@/modules/inscriptions/service', async (importOriginal) => {
  const reel = await importOriginal<typeof import('@/modules/inscriptions/service')>();
  return {
    ...reel,
    getDateCourseVitrine: vi.fn(async () => dateCourseMock.date),
    getPlacesVitrine: vi.fn(async () => placesMock.etat),
  };
});

// Aucun numéro saisi en base : la page retombe sur ASSISTANCE_PHONE. Le store
// est isolé pour que le test ne dépende pas d'une base joignable.
vi.mock('@/modules/inscriptions/store', async (importOriginal) => {
  const reel = await importOriginal<typeof import('@/modules/inscriptions/store')>();
  return {
    ...reel,
    getInscriptionsStore: () =>
      ({
        findCurrentEdition: async () => null,
        readDefaultOrgTelephoneAssistance: async () => null,
      }) as unknown as import('@/modules/inscriptions/store').InscriptionsStore,
  };
});

import HomePage, { revalidate as ACCUEIL_REVALIDATE } from './page';
import { dictionnaire } from '@azzel/shared';

import { generateMetadata } from './page';
import { estSousAr, liensInternes } from '@/test/liens-internes';
import { fragmentsFrancaisPresents } from '@/test/textes-interface';

const PARAMS_FR = Promise.resolve({ lang: 'fr' });
const PARAMS_AR = Promise.resolve({ lang: 'ar' });

const VUE_PARCOURS_ACCUEIL = {
  epreuves: [
    {
      slug: 'longue',
      nom: 'Le 28 km',
      distanceKm: 28,
      gpxUrl: 'https://files.exemple.dz/longue.gpx',
      metriques: null,
      pointsDePassage: null,
    },
    {
      slug: 'moyenne',
      nom: 'Le 13 km',
      distanceKm: 28,
      gpxUrl: null,
      metriques: null,
      pointsDePassage: null,
    },
  ],
};

let HTML_ACCUEIL = '';

beforeAll(async () => {
  sponsorsServiceMock.getPartenairesSection.mockResolvedValue(null);
  sectionParcoursMock.getSectionParcours.mockResolvedValue(VUE_PARCOURS_ACCUEIL);
  HTML_ACCUEIL = await renduAccueil();
});

async function renduAccueil(): Promise<string> {
  const flux = await renderToReadableStream(
    <HomePage params={PARAMS_FR} />,
  );
  return await new Response(flux).text();
}

describe('accueil vitrine — date de course pilotée depuis l’administration', () => {
  async function rendreAvec(libelle: string, phrase: string): Promise<string> {
    const avant = dateCourseMock.date;
    dateCourseMock.date = { libelle, phrase };
    try {
      return (await renduAccueil()).replaceAll('<!-- -->', '');
    } finally {
      dateCourseMock.date = avant;
    }
  }

  it('JSON-LD SportsEvent : absent avec une saison, présent avec la date publiée', async () => {
    expect(await rendreAvec('printemps 2027', 'au printemps 2027')).not.toContain('SportsEvent');
    const avant = dateCourseMock.date;
    dateCourseMock.date = { libelle: '26 mars 2027', phrase: 'le 26 mars 2027', iso: '2027-03-26' } as typeof avant;
    try {
      const html = await renduAccueil();
      expect(html).toContain('"@type":"SportsEvent"');
      expect(html).toContain('"startDate":"2027-03-26"');
    } finally {
      dateCourseMock.date = avant;
    }
  });

  it('date cachée : la saison partout, jamais le jour', async () => {
    const html = await rendreAvec('printemps 2027', 'au printemps 2027');
    expect(html).toContain('revient au printemps 2027');
    expect(html).toContain('Au printemps 2027, deux courses');
    expect(html).not.toContain('26 mars');
  });

  it('date publiée : le rail, l’accroche et le chapeau la reprennent, avec la bonne préposition', async () => {
    const html = await rendreAvec('26 mars 2027', 'le 26 mars 2027');
    expect(html).toContain('26 mars 2027</dd>');
    expect(html).toContain('revient le 26 mars 2027');
    expect(html).toContain('Le 26 mars 2027, deux courses');
    expect(html).not.toContain('rintemps 2027');
  });

  it('base muette (« prochainement ») : aucune date inventée', async () => {
    const html = await rendreAvec('prochainement', 'prochainement');
    expect(html).toContain('revient prochainement');
    expect(html).toContain('Prochainement, deux courses');
    expect(html).not.toMatch(/\d{2} (mars|avril|mai)/);
  });
});

describe('accueil vitrine — rendu statique', () => {
  it('plus de mention d’égide sur l’accueil (retirée en recette le 04/11/2026)', () => {
    expect(HTML_ACCUEIL).not.toContain('égide');
  });

  it('hero : bandeau date, titre, lieu, CTA Participer vers /connexion?parcours=inscription', () => {
    const html = HTML_ACCUEIL;
    expect(html).toContain('2ᵉ édition');
    expect(html).toContain('Printemps 2027');
    expect(html).toContain('Week-end Sportif');
    expect(html).toContain('Aït Aïssi');
    expect(html).toContain('stade Agni Lhoudh');
    expect(html).toContain('Yakouren');
    expect(html).toContain('href="/connexion?parcours=inscription"');
    expect(html).toContain('Participer');
  });

  it('hero : la date exacte reste masquee tant que le comite ne l’a pas annoncee', () => {
    const html = HTML_ACCUEIL;
    expect(html).not.toContain('26 mars');
    expect(html).toContain('printemps 2027');
  });

  it('hero : photo eager + fetchpriority high (LCP), dimensions alignées sur la variante 640', () => {
    const html = HTML_ACCUEIL;
    const hero = html.match(/<img[^>]*data-hero-photo[^>]*>/)?.[0] ?? '';
    expect(hero).not.toBe('');
    expect(hero).toContain('loading="eager"');
    expect(hero).toMatch(/fetchpriority="high"/i);
    expect(hero).toContain('width="640"');
    expect(hero).toContain('height="360"');
    expect(hero).toContain(
      'src="/charte/photos-2026/aitaissi-2026-ligne-depart-640.webp"',
    );
  });

  it('hero : art direction <picture> — 1280 réservé aux écrans ≥ 700 px, pas de srcset mobile', () => {
    const html = HTML_ACCUEIL;
    expect(html).toContain('media="(min-width: 700px)"');
    expect(html).toMatch(
      /srcset="\/charte\/photos-2026\/aitaissi-2026-ligne-depart-1280\.webp"/i,
    );
    expect(html).not.toContain('ligne-depart-640.webp 640w');
    expect(html).not.toContain('ligne-depart-1280.webp 1280w');
  });

  it('chiffres officiels 2026 exacts, jamais additionnés ni inventés', () => {
    const html = HTML_ACCUEIL;
    expect(html).toContain('>279<');
    expect(html).toContain('>222<');
    expect(html).toContain('>214<');
    expect(html).toContain('>116<');
    expect(html).toContain('dont 36 femmes');
  });

  /* Revue visuelle du 04/11/2026 (B1) : les distances ne sont plus figées dans
   * les titres. Elles sont publiées par la section parcours, depuis le relevé,
   * avec la mention « tracé provisoire » — un seul endroit à corriger quand le
   * tracé définitif arrivera. */
  it('épreuves 2027 : UNE seule section, les accroches des deux épreuves, sans distance figée', () => {
    const html = HTML_ACCUEIL;
    // Recette du 05/11/2026 : « Les épreuves » et « Les parcours » sont fusionnées.
    expect(html.match(/id="titre-epreuves-2027"/g)).toHaveLength(1);
    expect(html).not.toContain('titre-parcours-accueil');
    expect(html).toContain('Épreuve phare');
    expect(html.match(/Épreuve phare/g)).toHaveLength(1);
    expect(html).toContain('Le Grand Trail d’Aït Aïssi');
    expect(html).toContain('Le 13 km');
    expect(html).toContain('Une boucle au départ du stade Agni Lhoudh');
    expect(html).toContain('Le même départ et les mêmes sentiers');
    expect(html).not.toContain('Trail long — 35 km');
    expect(html).not.toContain('Trail moyen — 12 km');
  });

  it('les deux cartes d’accroche autonomes ont disparu : plus de « Trail long » / « Trail moyen »', () => {
    expect(HTML_ACCUEIL).not.toContain('aa-cards');
    expect(HTML_ACCUEIL).not.toContain('Trail moyen');
  });

  it('aucune distance contredisant le relevé ne subsiste dans l’accueil', () => {
    expect(HTML_ACCUEIL).not.toContain('35 km');
  });

  it('navigation sobre : liens texte /parcours et /region dans la section épreuves (story 2.4)', () => {
    const html = HTML_ACCUEIL;
    expect(html).toContain('href="/parcours"');
    expect(html).toContain('href="/region"');
    expect(html.indexOf('href="/parcours"')).toBeGreaterThan(html.indexOf('titre-epreuves-2027'));
    expect(html.indexOf('href="/region"')).toBeGreaterThan(html.indexOf('titre-epreuves-2027'));
  });

  it('contact : bouton Appeler l’équipe (tel:) présent dans le hero et la section contact', () => {
    const html = HTML_ACCUEIL;
    expect(html).toContain('Appeler l’équipe');
    expect(html.match(/Appeler l’équipe/g)?.length).toBeGreaterThanOrEqual(2);
    expect(html).toMatch(/href="tel:\+213/);
  });

  it('photos de section : lazy + fetchpriority low, alts descriptifs, 1280 via <picture>', () => {
    const html = HTML_ACCUEIL;
    // La photo hero (ligne de départ) n'est pas reprise dans la galerie.
    const gallery = html.match(
      /<img[^>]*(celebration-montagne|arrivee-groupe-medailles)[^>]*>/g,
    );
    expect((html.match(/<img[^>]*ligne-depart[^>]*>/g) ?? []).length).toBe(1);
    expect(gallery?.length).toBe(2);
    for (const img of gallery ?? []) {
      expect(img).toContain('loading="lazy"');
      expect(img).toMatch(/fetchpriority="low"/i);
      expect(img).not.toMatch(/srcset/i);
    }
    expect(html).toMatch(/alt="[^"]*célébration[^"]*2026"/i);
    expect(html).toMatch(/alt="[^"]*arrivée[^"]*2026"/i);
    expect(html).toMatch(
      /srcset="\/charte\/photos-2026\/aitaissi-2026-celebration-montagne-1280\.webp"/i,
    );
    expect(html).toMatch(
      /srcset="\/charte\/photos-2026\/aitaissi-2026-arrivee-groupe-medailles-1280\.webp"/i,
    );
  });

  it('aucune mention interdite : « à confirmer », objectif 2027 chiffré', () => {
    const html = HTML_ACCUEIL.toLowerCase();
    expect(html).not.toContain('à confirmer');
    expect(html).not.toContain('objectif');
    expect(html).not.toContain('>600<');
  });
});

describe('accueil vitrine — hero plein écran (modèle UTMB)', () => {
  const CSS = readFileSync(fileURLToPath(new URL('../globals.css', import.meta.url)), 'utf8');

  function regle(selecteur: string): string {
    const echappe = selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const bloc = CSS.match(new RegExp(`^${echappe}\\s*\\{([^}]*)\\}`, 'm'))?.[1];
    if (bloc === undefined) {
      throw new Error(`règle ${selecteur} absente de globals.css`);
    }
    return bloc;
  }

  it('structure : section plein écran, titre, crête, rail de chiffres clés (date + épreuves), méta, actions', () => {
    const html = HTML_ACCUEIL;
    const debut = html.indexOf('class="aa-hero aa-hero--plein"');
    expect(debut).toBeGreaterThan(-1);
    const titre = html.indexOf('aa-hero__title');
    const crete = html.indexOf('data-crete');
    const rail = html.indexOf('class="aa-hero__rail"');
    const date = html.indexOf('Printemps 2027');
    const epreuves = html.indexOf('Deux trails');
    const meta = html.indexOf('class="aa-hero__meta"');
    const actions = html.indexOf('class="aa-hero__actions"');
    expect(debut).toBeLessThan(titre);
    expect(titre).toBeLessThan(crete);
    expect(crete).toBeLessThan(rail);
    expect(rail).toBeLessThan(date);
    expect(rail).toBeLessThan(epreuves);
    expect(rail).toBeLessThan(meta);
    expect(meta).toBeLessThan(actions);
    expect(actions).toBeLessThan(html.indexOf('aa-bilan'));
    // Story 9.2 : le bandeau de date et le badge des épreuves se fondent
    // dans le rail — plus d'éléments flottants autonomes.
    expect(html).not.toContain('aa-hero__badge');
    expect(html).not.toContain('aa-hero__date');
    // Rail en liste de définitions : quatre paires dt/dd (une paire = une
    // cellule cloisonnée).
    const railHtml = html.slice(html.indexOf('aa-hero__rail'), html.indexOf('</dl>'));
    expect((railHtml.match(/<dt>/g) ?? []).length).toBe(4);
    expect((railHtml.match(/<dd>/g) ?? []).length).toBe(4);
    expect(railHtml).toContain('Stade Agni Lhoudh</dd>');
    expect(railHtml).toContain('Forêt de Yakouren</dd>');
    // Une seule photo prioritaire, avant le titre (LCP).
    expect((html.match(/data-hero-photo/g) ?? []).length).toBe(1);
    expect(html.indexOf('data-hero-photo')).toBeLessThan(titre);
    expect(html).toMatch(/<h1 class="aa-hero__title" id="titre-accueil">/);
    expect(html).toContain('aria-labelledby="titre-accueil"');
  });

  it('CSS : hero à hauteur d’écran moins l’égide, titre à gauche / rail à droite sur socle, rail sous le titre en mobile', () => {
    const plein = regle('.aa-hero--plein');
    expect(plein).toMatch(/min-height:\s*calc\(100svh - var\(--frise-hauteur\)/);
    const corps = regle('.aa-hero--plein .aa-hero__body');
    // Composition 9.2 : grille deux colonnes (titre à gauche, rail à droite),
    // texte à gauche — plus de contenu centré.
    expect(corps).toContain('display: grid');
    expect(corps).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(/);
    expect(corps).toContain('text-align: start'); // 13.2 : logique (était left), identique en ltr
    // Socle translucide forest-800 : porte l’accent ocre du nom (≥ 3,49:1,
    // grand texte) et l’encre on-forest (≥ 8,39:1) — mesurés story 9.2.
    expect(corps).toContain('color-mix(in srgb, var(--forest-800) 45%, transparent)');
    const titre = regle('.aa-hero--plein .aa-hero__title');
    // Très grande échelle dégressive : plafond 136 px (UX-DR-33), plancher
    // mobile 44 px (paliers dans les media queries ci-dessous).
    expect(titre).toMatch(/font-size:\s*clamp\(72px, 10\.5vw, 136px\)/);
    // Mobile/tablette : une colonne — le rail passe SOUS le texte au lieu de
    // le comprimer (ordre vertical titre, crête, méta, actions, rail). Le bloc
    // media capture sa première règle : celle du corps, qui porte la bascule.
    const mobile = CSS.match(/@media \(max-width: 959\.98px\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    expect(mobile).toContain('.aa-hero--plein .aa-hero__body');
    expect(mobile).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/);
    // Recette 05/11/2026 : la fiche passe après l'accroche, AVANT le compteur
    // de places, lui-même avant les actions.
    expect(mobile.indexOf('"titre"')).toBeLessThan(mobile.indexOf('"meta"'));
    expect(mobile.indexOf('"meta"')).toBeLessThan(mobile.indexOf('"rail"'));
    expect(mobile.indexOf('"rail"')).toBeLessThan(mobile.indexOf('"compteur"'));
    expect(mobile.indexOf('"compteur"')).toBeLessThan(mobile.indexOf('"actions"'));
    // Paliers du titre : 44 px plancher téléphone, 40 px très petit écran.
    expect(CSS).toMatch(/clamp\(44px, 12\.5vw, 72px\)/);
    expect(CSS).toMatch(/clamp\(40px, 11vw, 44px\)/);
  });

  it('CSS : en-tête superposé à la photo sans JS (logo négatif, texte clair) — conservé par la refonte 9.2', () => {
    const entete = regle('body:has(.aa-hero--plein) .site-header');
    expect(entete).toContain('position: absolute');
    expect(entete).toContain('background: transparent');
    expect(entete).toContain('color: var(--on-forest)');
    expect(regle('body:has(.aa-hero--plein) .header-logo')).toContain(
      'aitaissi-logo-negatif.svg',
    );
  });

  it.each([
    ['clair', '.aa-hero--plein .aa-hero__veil'],
    ['sombre', "[data-theme='dark'] .aa-hero--plein .aa-hero__veil"],
  ])('voile charte (thème %s) : opacité entre 60 et 85 % sur toute la hauteur', (_theme, selecteur) => {
    const alphas = [...regle(selecteur).matchAll(/rgba\([^)]*,\s*([0-9.]+)\s*\)/g)].map((m) =>
      Number(m[1]),
    );
    expect(alphas.length).toBeGreaterThanOrEqual(2);
    for (const alpha of alphas) {
      expect(alpha).toBeGreaterThanOrEqual(0.6);
      expect(alpha).toBeLessThanOrEqual(0.85);
    }
  });
});

describe('accueil vitrine — section parcours (story 9.3)', () => {
  function trancheSection(): string {
    const debut = HTML_ACCUEIL.indexOf('titre-epreuves-2027');
    expect(debut).toBeGreaterThan(-1);
    const fin = HTML_ACCUEIL.indexOf('titre-piliers', debut);
    return HTML_ACCUEIL.slice(debut, fin);
  }

  it('après le hero, avant le village — jamais le premier écran', () => {
    const html = HTML_ACCUEIL;
    expect(html.indexOf('aa-hero--plein')).toBeLessThan(html.indexOf('titre-epreuves-2027'));
    expect(html.indexOf('titre-epreuves-2027')).toBeLessThan(html.indexOf('titre-piliers'));
  });

  it('sélecteur servi : deux radios homonymes, premier coché, fiches des deux épreuves', () => {
    const section = trancheSection();
    const radios = section.match(/<input[^>]*type="radio"[^>]*>/g) ?? [];
    expect(radios.length).toBe(2);
    for (const radio of radios) {
      expect(radio).toContain('name="epreuve-parcours-accueil"');
    }
    expect(radios[0]).toContain('checked');
    expect(section).toContain('Le 28 km');
    expect(section).toContain('Le 13 km');
    expect(section).toContain('href="https://files.exemple.dz/longue.gpx"');
  });

  it('aucun chiffre de dénivelé, altitude, horaire ou barrière tant que la donnée est nulle', () => {
    const section = trancheSection();
    for (const interdit of [
      'Dénivelé',
      'Altitude',
      'Heure de départ',
      'Barrière horaire',
      'Points de passage',
    ]) {
      expect(section).not.toContain(interdit);
    }
  });

  it('épreuve sans tracé publié : annonce utile dans son panneau, section rendue sans moteur', () => {
    const section = trancheSection();
    expect(section).toContain('carte en relief et le profil altimétrique');
    expect(section).not.toContain('<iframe');
    expect(section).not.toContain('<canvas');
    expect(section).not.toContain('maplibre');
  });

  it('la page détaillée reste à portée : lien /parcours dans la section', () => {
    expect(trancheSection()).toContain('href="/parcours"');
  });

  it('liens texte : cibles tactiles ≥ 44 px (mesuré 25,5 px avant la garde, story 9.6)', () => {
    const css = readFileSync(fileURLToPath(new URL('../globals.css', import.meta.url)), 'utf8');
    const regleCss = css
      .replace(/\s+/g, ' ')
      .match(/\.aa-lien-texte\{([^}]*)\}/)?.[1] ?? '';
    expect(regleCss).toMatch(/min-height:\s*44px/);
    expect(regleCss).toContain('display:inline-flex');
  });
});

describe('accueil vitrine — mode de rendu', () => {
  it('cache court (ISR) : la section partenaires est relue sans rendre la page dynamique', () => {
    // Supprimer l'export `revalidate` figerait la section partenaires à la
    // construction : la bascule A/B « sans dev » ne se verrait plus.
    // Le remplacer par `force-dynamic` remettrait Postgres dans le chemin
    // critique du premier rendu (budget < 5 s en 3G lent).
    expect(ACCUEIL_REVALIDATE).toBe(60);
  });
});

describe('accueil vitrine — section partenaires rendue (story 2.3)', () => {
  it('mode B : titre de section et nom du sponsor présents dans le HTML de l’accueil', async () => {
    sponsorsServiceMock.getPartenairesSection.mockResolvedValueOnce({
      mode: 'B',
      signature: null,
      sponsors: [{ id: 's1', nom: 'Ifri', url: null, logoUrl: null }],
    });
    const html = await renduAccueil();
    expect(html).toContain('id="titre-partenaires"');
    expect(html).toContain('Ils soutiennent le week-end');
    expect(html).toContain('Ifri');
    expect(html).toContain('aa-partenaire');
  });
});

describe('accueil vitrine — identité village (story 2.2)', () => {
  it('piliers : quatre glyphes SVG inline et libellés exacts', () => {
    const html = HTML_ACCUEIL;
    const glyphes = html.match(/<svg[^>]*data-glyphe="([^"]+)"[^>]*>/g) ?? [];
    expect(glyphes.length).toBe(4);
    // Correspondance piliers ↔ glyphes (noms kabyles sources) :
    // Valeurs du dossier 2027 : Sport & santé → yaz ⵣ, Jeunesse → tala (la source),
    // Liens entre générations → tabzimt (la fibule), Nature & territoire → ingel (le cèdre).
    const noms = glyphes
      .map((g) => g.match(/data-glyphe="([^"]+)"/)?.[1] ?? '')
      .sort();
    expect(noms).toEqual(['ingel', 'tabzimt', 'tala', 'yaz']);
    const titres = (html.match(/class="aa-pilier__titre">([^<]+)</g) ?? []).map((t) =>
      t.replace(/^.*?>/, '').replace(/<$/, ''),
    );
    expect(new Set(titres)).toEqual(
      new Set(['Sport &amp; santé', 'Jeunesse', 'Liens entre générations', 'Nature &amp; territoire']),
    );
  });

  it('piliers : cartes sobres avec glyphe + titre + ligne concrète, jamais de glyphe seul', () => {
    const html = HTML_ACCUEIL;
    expect((html.match(/<article class="aa-card aa-pilier"/g) ?? []).length).toBe(4);
    expect(html).toContain('stade Agni Lhoudh');
    expect(html).toContain('116 enfants');
    expect(html).toContain('village d’Aït Aïssi');
    expect(html).toContain('forêt de Yakouren');
  });

  it('glyphes : monochromes currentColor, trait sans remplissage, 20–24 px', () => {
    const html = HTML_ACCUEIL;
    const blocs = html.match(/<svg[^>]*data-glyphe[^>]*>.*?<\/svg>/g) ?? [];
    expect(blocs.length).toBe(4);
    for (const bloc of blocs) {
      expect(bloc).toContain('stroke="currentColor"');
      expect(bloc).toContain('fill="none"');
      expect(bloc).not.toMatch(/fill="(?!none)/);
      expect(bloc).toMatch(/width="2[0-4]"/);
      expect(bloc).toMatch(/height="2[0-4]"/);
    }
  });

  it('frise : présente en tête et pied de la vitrine, aria-hidden, jamais dans le contenu', () => {
    const html = HTML_ACCUEIL;
    const frises = html.match(/<svg[^>]*data-frise[^>]*>/g) ?? [];
    expect(frises.length).toBe(2);
    for (const frise of frises) {
      expect(frise).toContain('aria-hidden="true"');
    }
    const premiere = html.indexOf('data-frise');
    const derniere = html.lastIndexOf('data-frise');
    expect(premiere).toBeGreaterThan(-1);
    expect(premiere).toBeLessThan(html.indexOf('aa-hero'));
    expect(derniere).toBeGreaterThan(html.indexOf('id="titre-contact"'));
  });

  it('crête : ligne ocre 1,5 px directement sous le titre du hero (avant le rail), aria-hidden', () => {
    const html = HTML_ACCUEIL;
    const crete = html.match(/<svg[^>]*data-crete[^>]*>/)?.[0] ?? '';
    expect(crete).not.toBe('');
    expect(crete).toContain('aria-hidden="true"');
    expect(crete).toContain('stroke-width="1.5"');
    expect((html.match(/data-crete/g) ?? []).length).toBe(1);
    // Identité story 2.2 conservée dans la composition 9.2 : la crête reste
    // sous le titre, déplacée ni par le rail ni par la méta.
    expect(html.indexOf('data-crete')).toBeGreaterThan(html.indexOf('aa-hero__title'));
    expect(html.indexOf('data-crete')).toBeLessThan(html.indexOf('aa-hero__rail'));
    expect(html.indexOf('data-crete')).toBeLessThan(html.indexOf('aa-hero__meta'));
  });

  it('interdits : aucun « Tafsut », médaillon, mascotte ni drapeau', () => {
    const html = HTML_ACCUEIL.toLowerCase();
    expect(html).not.toContain('tafsut');
    expect(html).not.toContain('médaillon');
    expect(html).not.toContain('medaillon');
    expect(html).not.toContain('mascotte');
    expect(html).not.toContain('drapeau');
  });
});

describe('accueil vitrine — liens internes localisés (13.3.1)', () => {
  it('ar : « Participer » et tous les liens de page sous /ar', async () => {
    sectionParcoursMock.getSectionParcours.mockResolvedValue(VUE_PARCOURS_ACCUEIL);
    const flux = await renderToReadableStream(<HomePage params={PARAMS_AR} />);
    const html = await new Response(flux).text();
    const liens = liensInternes(html);
    expect(liens).toContain('/ar/connexion?parcours=inscription');
    expect(liens).toContain('/ar/parcours');
    expect(liens.filter((href) => !estSousAr(href))).toEqual([]);
  });

  it('fr : href historiques inchangés', () => {
    const liens = liensInternes(HTML_ACCUEIL);
    expect(liens).toContain('/connexion?parcours=inscription');
    expect(liens).toContain('/parcours');
    expect(liens.filter((href) => estSousAr(href))).toEqual([]);
  });
});

describe('accueil vitrine — traduit en arabe (13.3.2)', () => {
  const ar = dictionnaire('ar');
  let htmlAr = '';

  async function renduAr(): Promise<string> {
    const flux = await renderToReadableStream(<HomePage params={PARAMS_AR} />);
    return await new Response(flux).text();
  }

  beforeAll(async () => {
    sectionParcoursMock.getSectionParcours.mockResolvedValue(VUE_PARCOURS_ACCUEIL);
    sponsorsServiceMock.getPartenairesSection.mockResolvedValue({
      mode: 'B',
      signature: null,
      sponsors: [{ id: 's1', nom: 'Ifri', url: 'https://ifri.dz', logoUrl: null }],
    });
    dateCourseMock.date = {
      libelle: 'printemps 2027',
      phrase: 'au printemps 2027',
      detail: { genre: 'saison', saison: 'printemps', annee: 2027 },
    };
    placesMock.etat = { capacite: 600, restantes: 150, afficher: true, complet: false };
    try {
      htmlAr = await renduAr();
    } finally {
      dateCourseMock.date = { libelle: 'printemps 2027', phrase: 'au printemps 2027' };
      placesMock.etat = { capacite: 0, restantes: 0, afficher: false, complet: false };
      sponsorsServiceMock.getPartenairesSection.mockResolvedValue(null);
    }
  });

  it('aucun texte d’interface français (dictionnaires accueil et vitrine) dans le HTML', () => {
    const dict = dictionnaire('fr');
    expect(fragmentsFrancaisPresents(htmlAr, dict.accueil, dict.vitrine)).toEqual([]);
  });

  it('garde du test : la même vérification trouve bien les textes dans la page française', () => {
    const dict = dictionnaire('fr');
    expect(fragmentsFrancaisPresents(HTML_ACCUEIL, dict.accueil, dict.vitrine).length).toBeGreaterThan(40);
  });

  it('textes arabes présents : titre, rail, bilan, piliers, contact, compteur, partenaires, vidéo', () => {
    for (const texte of [
      ar.accueil.hero.titre,
      ar.accueil.hero.participer,
      ar.accueil.bilan.titre,
      ar.accueil.valeurs.titre,
      ar.accueil.valeurs.sport.titre,
      ar.accueil.contact.titre,
      ar.vitrine.partenaires.titre,
      ar.vitrine.trailer.voir,
      ar.vitrine.appelerEquipe,
    ]) {
      expect(htmlAr, texte).toContain(texte);
    }
    expect(htmlAr).toContain('المقاعد المتاحة: 150</strong> من أصل 600.');
  });

  it('titre du hero : nom du village en arabe (décision PO du 07/12/2026)', () => {
    expect(htmlAr).toContain('<em>آيت عيسي</em>');
    expect(htmlAr).not.toContain('<em>Aït Aïssi</em>');
  });

  it('date de course : rédigée en arabe depuis la forme structurée, jamais en français', () => {
    expect(htmlAr).toContain('في ربيع 2027');
    expect(htmlAr).toContain('ربيع 2027</dd>');
    expect(htmlAr).not.toContain('printemps');
  });

  it('date publiée : chiffres occidentaux, fuseau d’Alger', async () => {
    dateCourseMock.date = {
      libelle: '26 mars 2027',
      phrase: 'le 26 mars 2027',
      detail: { genre: 'date', iso: '2027-03-26' },
    };
    try {
      const html = (await renduAr()).replaceAll('<!-- -->', '');
      expect(html).toContain('26 مارس 2027</dd>');
      expect(html).toContain('في 26 مارس 2027');
      expect(html).not.toMatch(/[\u0660-\u0669]/);
    } finally {
      dateCourseMock.date = { libelle: 'printemps 2027', phrase: 'au printemps 2027' };
    }
  });

  it('date inconnue : « قريبًا », jamais « prochainement »', async () => {
    dateCourseMock.date = { libelle: 'prochainement', phrase: 'prochainement' };
    try {
      const html = await renduAr();
      expect(html).toContain('قريبًا');
      expect(html).not.toContain('rochainement');
    } finally {
      dateCourseMock.date = { libelle: 'printemps 2027', phrase: 'au printemps 2027' };
    }
  });

  it('alt des photos de la vitrine en arabe', () => {
    const alts = [...htmlAr.matchAll(/<img[^>]*\salt="([^"]*)"/g)].map((m) => m[1] as string);
    expect(alts).toContain(ar.accueil.hero.photoAlt);
    expect(alts).toContain(ar.vitrine.photos.celebrationMontagne);
    expect(alts).toContain(ar.vitrine.photos.arriveeGroupeMedailles);
    for (const alt of alts.filter((a) => a !== '')) {
      expect(alt).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('nom du partenaire (saisi en base) marqué lang="fr" dir="ltr", libellé du lien en arabe', () => {
    expect(htmlAr).toMatch(/<a[^>]*aria-label="زيارة موقع Ifri"[^>]*>/);
    expect(htmlAr).toMatch(/<a(?![^>]*lang=)[^>]*><span lang="fr" dir="ltr">Ifri<\/span><\/a>/);
  });

  it('numéro de téléphone isolé en ltr dans la page arabe', () => {
    expect(htmlAr).toMatch(/aa-contact-numero"><bdi dir="ltr">\+213/);
  });

  it('fr : aucune marque lang="fr" ajoutée ni numéro isolé', () => {
    expect(HTML_ACCUEIL).not.toContain('lang="fr"');
    expect(HTML_ACCUEIL).not.toContain('<bdi');
  });

  it('metadata : title et description en arabe, canonical sous /ar', async () => {
    const meta = await generateMetadata({ params: PARAMS_AR });
    expect(meta.title).toEqual({ absolute: ar.accueil.metadata.title });
    expect(meta.description).toBe(ar.accueil.metadata.description);
    expect(String(meta.description)).toMatch(/[\u0600-\u06FF]/);
    expect(meta.alternates?.canonical).toBe('/ar');
  });

  it('metadata fr inchangée', async () => {
    const meta = await generateMetadata({ params: PARAMS_FR });
    expect(meta.title).toEqual({ absolute: 'Trail d’Aït Aïssi — Week-end Sportif Aït Aïssi' });
    expect(meta.alternates?.canonical).toBe('/');
  });
});
