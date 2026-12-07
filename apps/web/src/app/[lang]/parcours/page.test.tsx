import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';

// Les pages publiques relisent les contenus en base à chaque requête (story
// 2.4, « bascule sans dev ») : la lecture est isolée par mock, le rendu est
// vérifié sur le HTML streamé (composants asynchrones).
const contenusServiceMock = vi.hoisted(() => ({
  getParcoursPage: vi.fn(),
}));

vi.mock(
  '@/modules/contenus/service',
  () =>
    contenusServiceMock as unknown as typeof import('@/modules/contenus/service'),
);

import ParcoursPage, { dynamic as PARCOURS_DYNAMIC } from './page';
import { estSousAr, liensInternes } from '@/test/liens-internes';
import { fragmentsFrancais, fragmentsFrancaisPresents, texteDuHtml } from '@/test/textes-interface';

const PARAMS_FR = Promise.resolve({ lang: 'fr' });
const PARAMS_AR = Promise.resolve({ lang: 'ar' });

const BLOCS = [
  {
    slug: 'parcours-longue',
    titre: 'Trail long',
    corps:
      'L’épreuve phare, au départ du stade Agni Lhoudh.\n\nDénivelé positif : à confirmer par le comité.\nRavitaillements : à confirmer par le comité.',
    epreuve: {
      slug: 'longue',
      nom: 'Le 28 km',
      distanceKm: 28,
      gpxUrl: 'https://files.exemple.dz/longue.gpx',
    },
  },
  {
    slug: 'parcours-moyenne',
    titre: 'Trail moyen',
    corps: 'Une distance plus courte, le même jour.<script>alert("xss")</script>',
    epreuve: {
      slug: 'moyenne',
      nom: 'Le 13 km',
      distanceKm: 12,
      gpxUrl: 'javascript:alert(document.domain)',
    },
  },
];

async function rendu(blocs = BLOCS): Promise<string> {
  contenusServiceMock.getParcoursPage.mockResolvedValue({ blocs });
  const flux = await renderToReadableStream(<ParcoursPage params={PARAMS_FR} />);
  return await new Response(flux).text();
}

describe('page /parcours — rendu public', () => {
  let html = '';

  beforeAll(async () => {
    html = await rendu();
  });

  it('dynamique : les contenus sont relus à chaque requête (force-dynamic épinglé)', () => {
    // Supprimer l'export `dynamic` (retour au statique) casserait le
    // « reflété au rechargement » : ce test devient rouge.
    expect(PARCOURS_DYNAMIC).toBe('force-dynamic');
  });

  it('titre de page en h1, sélecteur d’épreuve et une fiche par épreuve (vue de l’accueil)', () => {
    expect(html).toMatch(/<h1[^>]*id="titre-parcours"/);
    expect(html).toContain('Les parcours');
    expect(html).toContain('Choisir l’épreuve');
    expect(html).toContain('Le Grand Trail d’Aït Aïssi');
    expect(html).toContain('Le 13 km');
    // Fiche technique rédigée depuis le relevé : relief, effort, pentes.
    expect(html).toContain('Relief');
    expect(html).toContain('km-effort');
    expect(html).toContain('Pentes maximales mesurées');
    expect((html.match(/<article[^>]*data-panneau=/g) ?? []).length).toBe(2);
    // Distance du RELEVÉ, comme sur l'accueil (même relevé pour les deux épreuves).
    expect(html).toContain('28');
    expect(html).not.toContain('>35 km<');
  });

  it('pas de lien « Voir le détail des parcours » : la page est ce détail', () => {
    expect(html).not.toContain('Voir le détail des parcours');
    expect(html).not.toContain('href="/parcours"');
  });

  it('plus de citation kabyle : la section ravitaillements est portée par ses points', () => {
    expect(html).not.toContain('Aman d laman');
    expect(html).not.toContain('Hanoteau');
    expect(html).toContain('id="titre-ravitaillements"');
  });

  it('ravitaillements détaillés par épreuve : km 8, 15, 21, 26 puis km 6,1 et 10,4', () => {
    for (const km of ['8', '15', '21', '26', '6,1', '10,4']) {
      expect(html).toContain(`<span class="aa-chip aa-chip--phare">Km ${km}</span>`);
    }
    expect(html).toContain('Plus long tronçon sans ravitaillement');
    // Retour comité 2027 : six postes distincts, quatre + deux.
    expect((html.match(/class="socle-carte aa-ravito"/g) ?? []).length).toBe(6);
    expect(html).toContain('id="titre-ravitos-longue"');
    expect(html).toContain('id="titre-ravitos-moyenne"');
    expect(html).toContain('Boire et manger en course');
    expect(html).toContain('à confirmer par le comité');
  });

  it('GPX : lien https de la fiche conservé, URL non https jamais en href', () => {
    expect(html).toContain('href="https://files.exemple.dz/longue.gpx"');
    expect(html).toContain('Télécharger le tracé GPX');
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('alert(document.domain)');
  });

  it('rien du moteur de carte au chargement initial', () => {
    expect(html).not.toContain('<iframe');
    expect(html).not.toContain('leaflet');
    expect(html).not.toContain('maplibre');
  });

  it('liens croisés vers /region et l’accueil', () => {
    expect(html).toContain('href="/region"');
    expect(html).toContain('href="/"');
  });
});

describe('page /parcours — sans contenu (seed absent ou base indisponible)', () => {
  it('coquille statique rendue, aucune carte vide ni citation hors contexte', async () => {
    const vide = await rendu([]);
    expect(vide).toContain('id="titre-parcours"');
    expect(vide).not.toContain('data-panneau');
    expect(vide).not.toContain('Aman d laman');
    // État vide explicite (pas de conteneur vide, pas de promesse « ici »).
    expect(vide).toContain('seront publiés après');
  });
});

describe('page /parcours — liens internes localisés (13.3.1)', () => {
  it('ar : tous les liens de page sous /ar', async () => {
    contenusServiceMock.getParcoursPage.mockResolvedValue({ blocs: BLOCS });
    const flux = await renderToReadableStream(<ParcoursPage params={PARAMS_AR} />);
    const liens = liensInternes(await new Response(flux).text());
    expect(liens).toContain('/ar/region');
    expect(liens).toContain('/ar');
    expect(liens.filter((href) => !estSousAr(href))).toEqual([]);
  });

  it('fr : href historiques inchangés', async () => {
    const liens = liensInternes(await rendu());
    expect(liens).toContain('/region');
    expect(liens).toContain('/');
    expect(liens.filter((href) => estSousAr(href))).toEqual([]);
  });
});

describe('page /ar/parcours — texte d’interface en arabe (13.3.3)', () => {
  let html = '';
  const fr = dictionnaire('fr');
  const ar = dictionnaire('ar');

  beforeAll(async () => {
    contenusServiceMock.getParcoursPage.mockResolvedValue({ blocs: BLOCS });
    const flux = await renderToReadableStream(<ParcoursPage params={PARAMS_AR} />);
    html = await new Response(flux).text();
  });

  // « OpenTopoMap » est un nom propre (attribution du fond de carte), pas du français.
  const sansNomsPropres = (page: string) => page.replaceAll('OpenTopoMap', '');

  it('garde : le contrôle n’est pas vide — la même page en fr contient bien des fragments français', async () => {
    const htmlFr = await rendu();
    const espaces = [fr.parcours, fr.carte, fr.profil, fr.ravitaillements];
    expect(fragmentsFrancais(...espaces).length).toBeGreaterThan(50);
    expect(fragmentsFrancaisPresents(htmlFr, ...espaces).length).toBeGreaterThan(20);
  });

  it('aucun texte d’interface français (parcours, carte, profil, ravitaillements)', () => {
    expect(
      fragmentsFrancaisPresents(
        sansNomsPropres(html),
        fr.parcours,
        fr.carte,
        fr.profil,
        fr.ravitaillements,
        fr.unites,
      ),
    ).toEqual([]);
  });

  it('titres, fiche technique, ravitaillements et liens en arabe, chiffres occidentaux', () => {
    const texte = texteDuHtml(html);
    for (const attendu of [
      ar.parcours.titre,
      ar.parcours.section.choisirEpreuve,
      ar.parcours.section.rubriques.relief,
      ar.ravitaillements.titre,
      ar.ravitaillements.sante,
      ar.ravitaillements.postes['ravito-1'].nom,
      ar.ravitaillements.postes['moyenne-ravito-2'].detail,
      ar.ravitaillements.services.eau,
      ar.parcours.lienRegion,
      ar.vitrine.revenirAccueil,
    ]) {
      expect(texte).toContain(attendu);
    }
    expect(texte).not.toMatch(/[\u0660-\u0669]/);
    // Les noms de points de passage viennent du dictionnaire, pas de parcours.json.
    expect(texte).toContain(`${ar.parcours.points.depart}`);
    expect(texte).not.toContain('Le premier souffle');
  });

  it('dir="ltr" seulement sur les graphiques : jamais sur un conteneur de libellés', () => {
    const balises = html.match(/<[a-z0-9]+[^>]*dir="ltr"[^>]*>/g) ?? [];
    expect(balises.length).toBeGreaterThan(0);
    for (const balise of balises) {
      // `<span dir="ltr">` nu : ValeurLtr, feuille de chiffres isolée (jamais un conteneur de libellés).
      expect(balise).toMatch(/^<span dir="ltr">$|class="(aa-ravitos__piste|vp__zone|vp__toile)"/);
    }
  });

  it('métadonnées : titre et description du dictionnaire arabe', async () => {
    const { generateMetadata } = await import('./page');
    const meta = await generateMetadata({ params: PARAMS_AR });
    expect(meta.title).toBe(ar.parcours.metadata.title);
    expect(meta.description).toBe(ar.parcours.metadata.description);
  });
});
