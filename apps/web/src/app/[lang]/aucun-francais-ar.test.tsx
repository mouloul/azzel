import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.4 — clôture de la 13.4 : aucune page coureur sous /ar ne contient
// de texte d'interface français. Les six pages sont rendues avec un état
// représentatif ; chacune est d'abord vérifiée NON vide en français (la garde
// prouve que le contrôle sait trouver du français). Le détail par état vit dans
// les `page-ar.test.tsx` de chaque page.

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const serviceMock = vi.hoisted(() => ({
  getInscriptionState: vi.fn(),
  getPlacesState: vi.fn().mockResolvedValue({ capacite: 600, restantes: 3, afficher: true, complet: false }),
  getHebergementState: vi.fn().mockResolvedValue({ restantes: 200, capacite: 200, complet: false, prixDa: 1500 }),
  getAcceptancesState: vi.fn(),
  getMontantDu: vi.fn(),
  getComptesPaiement: vi.fn(),
  getChecklistState: vi.fn(),
  obtenirEdossard: vi.fn(),
}));
vi.mock('@/modules/inscriptions/service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/inscriptions/service')>()),
  ...serviceMock,
}));

const proofServiceMock = vi.hoisted(() => ({ getPreuveState: vi.fn() }));
vi.mock('@/modules/inscriptions/proof-service', () => proofServiceMock as unknown as typeof import('@/modules/inscriptions/proof-service'));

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

const assistanceMock = vi.hoisted(() => ({
  lireTelephoneAssistance: vi.fn(async () => '+213 555 010 200'),
  lireTelephoneAssistancePublic: vi.fn(async () => '+213 555 010 200'),
}));
vi.mock('@/lib/assistance-phone', () => assistanceMock as unknown as typeof import('@/lib/assistance-phone'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined, refresh: () => undefined }),
  redirect: () => undefined,
}));

import AcceptationsPage from './acceptations/page';
import ConnexionPage from './connexion/page';
import EspaceCoureurPage from './espace-coureur/page';
import EdossardPage from './espace-coureur/e-dossard/page';
import InscriptionPage from './inscription/page';
import PreuvePage from './preuve/page';

const EDITION = {
  id: 'edition-1',
  slug: '2027',
  nom: 'Édition 2027',
  dateCourse: '2027-03-26',
  dateCourseLibelle: 'printemps 2027',
  dateCoursePhrase: 'au printemps 2027',
  dateCourseDetail: { genre: 'saison', saison: 'printemps', annee: 2027 },
  registrationClosesAt: '2027-03-16T22:59:59.000Z',
  registrationOpen: true,
};
const COUREUR = {
  id: 'c1', epreuve: 'longue', epreuveNom: 'La Grande Boucle — 35 km', distanceKm: 35,
  prenom: 'Yani', nom: 'Ulahianne', telephone: '+213555010203',
  contactUrgenceNom: 'Lounis', contactUrgenceTelephone: '0555010204',
  dateNaissance: '1990-05-12', tailleTshirt: 'M', genre: 'H', wilaya: 'ETR', pays: 'FR',
  preuveDueAt: null, hebergement: false, status: 'en constitution', dossard: null, refusalReason: null,
  dechargeAccepte: null, reglementAccepte: null,
};
const DOCUMENTS = [
  { slug: 'decharge', titre: 'Décharge de bonne santé', version: 'v1', content: 'Texte juridique de la décharge.' },
  { slug: 'reglement', titre: 'Règlement intérieur', version: 'v1', content: 'Texte juridique du règlement.' },
];
const PIECES = (['email', 'epreuve', 'decharge', 'reglement', 'preuve', 'validation'] as const).map((id, index) => ({
  id,
  libelle: `Pièce ${id}`,
  fait: index < 4,
  etat: index < 4 ? 'fait' : 'a-faire',
}));

type Lang = 'fr' | 'ar';
interface PageCoureur {
  chemin: string;
  preparer: () => void;
  rendre: (lang: Lang) => Promise<string>;
}

const params = (lang: Lang) => ({ params: Promise.resolve({ lang }) });

const PAGES: PageCoureur[] = [
  {
    chemin: '/connexion',
    preparer: () => undefined,
    rendre: async (lang) => (await ConnexionPage({ ...params(lang), searchParams: Promise.resolve({}) })) as never,
  },
  {
    chemin: '/inscription',
    preparer: () => serviceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: [{ id: 'ep-1', slug: 'longue', nom: 'La Grande Boucle — 35 km', distanceKm: 35 }],
      coureur: null,
    }),
    rendre: async (lang) => (await InscriptionPage(params(lang))) as never,
  },
  {
    chemin: '/acceptations',
    preparer: () => serviceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION, coureurStatus: 'en constitution', documents: DOCUMENTS,
      acceptances: { decharge: null, reglement: null },
    }),
    rendre: async (lang) => (await AcceptationsPage(params(lang))) as never,
  },
  {
    chemin: '/preuve',
    preparer: () => {
      serviceMock.getMontantDu.mockResolvedValue({ totalDa: 3500, avecHebergement: true, prixDossardDa: 2000, prixHebergementDa: 1500 });
      serviceMock.getComptesPaiement.mockResolvedValue({ ccp: '0000000/00', titulaireCcp: 'TITULAIRE TEST', baridimob: '00799999000000000000', titulaireBaridimob: 'TITULAIRE TEST' });
      proofServiceMock.getPreuveState.mockResolvedValue({ edition: EDITION, coureurStatus: 'en constitution', refusalReason: null, preuve: null, documentsAcceptes: true });
    },
    rendre: async (lang) => (await PreuvePage(params(lang))) as never,
  },
  {
    chemin: '/espace-coureur',
    preparer: () => serviceMock.getChecklistState.mockResolvedValue({
      edition: EDITION, pieces: PIECES, recap: null, statut: 'en constitution',
    }),
    rendre: async (lang) => (await EspaceCoureurPage(params(lang))) as never,
  },
  {
    chemin: '/espace-coureur/e-dossard',
    preparer: () => serviceMock.obtenirEdossard.mockResolvedValue({
      jeton: 'AbCdEf0123456789-_XyZa', dossard: 12, prenom: 'Yani', nom: 'Ulahianne',
      epreuveNom: 'La Grande Boucle — 35 km', editionNom: 'Édition 2027',
    }),
    rendre: async (lang) => (await EdossardPage(params(lang))) as never,
  },
];

async function html(page: PageCoureur, lang: Lang): Promise<string> {
  const element = await page.rendre(lang);
  return await new Response(await renderToReadableStream(element as never)).text();
}

/** Contenus venus de la base (documents, édition, motif, titulaires) : pas de l'interface. */
function sansContenuBase(texte: string): string {
  return texte.replace(/<(span|p|dd|strong|div)([^>]*) lang="fr" dir="ltr">[\s\S]*?<\/\1>/g, '');
}

function espaces(lang: Lang) {
  const d = dictionnaire(lang);
  return [
    d.connexion, d.inscription, d.acceptations, d.preuve, d.espaceCoureur, d.eDossard,
    d.checklist, d.statuts, d.filEtapes, d.assistance.appelerEquipe, d.erreurs.champs,
  ];
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset().mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
  vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 200');
});

describe('aucune page coureur sous /ar ne contient de français d’interface (story 13.4.4)', () => {
  it.each(PAGES.map((page) => [page.chemin, page] as const))('/ar%s', async (_chemin, page) => {
    page.preparer();
    const fr = await html(page, 'fr');
    const ar = sansContenuBase(await html(page, 'ar'));
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(2);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
    expect(ar).not.toMatch(/[٠-٩]/);
  });

  it('les six pages du périmètre sont couvertes', () => {
    expect(PAGES.map((page) => page.chemin)).toEqual([
      '/connexion', '/inscription', '/acceptations', '/preuve', '/espace-coureur', '/espace-coureur/e-dossard',
    ]);
  });
});
