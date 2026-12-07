import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.2 — /ar/inscription : aucun texte d'interface français, avec garde
// non vide (la même page en français contient bien ces fragments). Mocks
// calqués sur page.test.tsx.

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const serviceMock = vi.hoisted(() => ({
  getInscriptionState: vi.fn(),
  getPlacesState: vi.fn().mockResolvedValue({ capacite: 600, restantes: 3, afficher: true, complet: false }),
  getHebergementState: vi.fn().mockResolvedValue({ restantes: 200, capacite: 200, complet: false, prixDa: 1500 }),
  PLACES_MUETTES: { capacite: 0, restantes: 0, afficher: false, complet: false },
  HEBERGEMENT_INDISPONIBLE: { restantes: 0, capacite: 0, complet: true, prixDa: 0 },
}));
vi.mock('@/modules/inscriptions/service', () => serviceMock as unknown as typeof import('@/modules/inscriptions/service'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

import InscriptionPage from './page';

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
  messageCloture: 'Clôture exceptionnelle le 10 mars.',
};
const EPREUVES = [{ id: 'ep-1', slug: 'longue', nom: 'La Grande Boucle — 35 km', distanceKm: 35 }];

function coureur(status: string, extra: Record<string, unknown> = {}) {
  return {
    id: 'c1', epreuve: 'longue', epreuveNom: 'La Grande Boucle — 35 km', distanceKm: 35,
    prenom: 'Yani', nom: 'Ulahianne', telephone: '+213555010203',
    contactUrgenceNom: 'Lounis', contactUrgenceTelephone: '0555010204',
    dateNaissance: '1990-05-12', tailleTshirt: 'M', genre: 'H', wilaya: 'ETR', pays: 'FR',
    preuveDueAt: null, hebergement: false, status, dossard: null, refusalReason: null,
    dechargeAccepte: null, reglementAccepte: null, ...extra,
  };
}

async function rendu(lang: 'fr' | 'ar'): Promise<string> {
  const flux = await renderToReadableStream(await InscriptionPage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

/** Le fil d'étapes partagé est traduit en 13.4.3 : hors de ce contrôle. */
function sansFilEtapes(html: string): string {
  return html.replace(/<ol class="fil-etapes"[\s\S]*?<\/ol>/, '');
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.inscription, d.assistance.appelerEquipe, d.erreurs.champs, d.filEtapes];
}

beforeEach(() => {
  sessionMock.requireRolePage.mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
});

const ETATS: [string, ReturnType<typeof coureur> | null][] = [
  ['nouveau', null],
  ['modification', coureur('en constitution', { preuveDueAt: '2027-03-01T12:00:00.000Z' })],
  ['refusé', coureur('refusé', { refusalReason: 'Reçu illisible' })],
  ['expirée', coureur('expirée')],
  ['liste d’attente', coureur('liste d’attente')],
  ['en validation', coureur('en validation')],
  ['validé', coureur('validé')],
];

describe('/ar/inscription — aucun français d’interface (story 13.4.2)', () => {
  it.each(ETATS)('état « %s » : aucun fragment du dictionnaire français', async (_nom, c) => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: c });
    const fr = await rendu('fr');
    const ar = await rendu('ar');
    // Garde non vide : la page française contient bien des fragments du dictionnaire fr.
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(3);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
  });

  it('liens de l’écran figé : localisés sous ar, inchangés en fr', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: coureur('validé') });
    expect(await rendu('ar')).toContain('href="/ar/espace-coureur"');
    expect(await rendu('fr')).toContain('href="/espace-coureur"');
  });

  it('wilayas : noms arabes sous ar, liste d’origine en fr (décision PO du 07/12/2026)', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: null });
    const ar = await rendu('ar');
    expect(ar).toContain('<option value="15">15 — تيزي وزو</option>');
    expect(ar).not.toContain('Tizi Ouzou');
    expect(await rendu('fr')).toContain('<option value="15">15 — Tizi Ouzou</option>');
  });

  it('compteur de places : transmis avec la langue', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: null });
    const ar = await rendu('ar');
    expect(ar).toContain('المقاعد المتاحة');
    expect(fragmentsFrancaisPresents(ar, dictionnaire('fr').vitrine.compteurPlaces.listeAttente)).toEqual([]);
  });

  it('message de clôture : contenu éditable, enveloppé lang="fr" dir="ltr" sous ar, tel quel en fr', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: null });
    expect(await rendu('ar')).toContain('<p class="hint" lang="fr" dir="ltr">Clôture exceptionnelle le 10 mars.</p>');
    expect(await rendu('fr')).toContain('<p class="hint">Clôture exceptionnelle le 10 mars.</p>');
  });

  it('bouton d’assistance : libellé et mention arabes ; aucune mention en fr', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: EDITION, epreuves: EPREUVES, coureur: coureur('en validation') });
    const ar = await rendu('ar');
    expect(ar).toContain(dictionnaire('ar').assistance.appelerEquipe);
    expect(ar).toContain('class="assistance-mention"');
    expect(await rendu('fr')).not.toContain('assistance-mention');
  });

  it('clôture : écran arabe avec la date en chiffres occidentaux', async () => {
    serviceMock.getInscriptionState.mockResolvedValue({ edition: { ...EDITION, registrationOpen: false }, epreuves: EPREUVES, coureur: null });
    const ar = await rendu('ar');
    expect(ar).toContain('2027');
    expect(ar).not.toMatch(/[٠-٩]/);
    expect(ar).not.toContain('<form');
  });
});
