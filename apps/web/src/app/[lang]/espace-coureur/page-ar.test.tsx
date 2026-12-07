import { dictionnaire, formaterDate } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.4 — /ar/espace-coureur : checklist, statut, récapitulatif et
// réglage de la langue des e-mails sans texte d'interface français (garde non
// vide sur la page française). Mocks calqués sur page.test.tsx.

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const serviceMock = vi.hoisted(() => ({ getChecklistState: vi.fn() }));
vi.mock('@/modules/inscriptions/service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/inscriptions/service')>()),
  ...serviceMock,
}));

vi.mock('@/lib/observabilite', () => ({ signalerErreurInattendue: () => undefined }));

const assistanceMock = vi.hoisted(() => ({
  lireTelephoneAssistance: vi.fn(async () => '+213 555 010 200'),
  lireTelephoneAssistancePublic: vi.fn(async () => '+213 555 010 200'),
}));
vi.mock('@/lib/assistance-phone', () => assistanceMock as unknown as typeof import('@/lib/assistance-phone'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

import type { ChecklistPiece } from '@/modules/inscriptions/service';
import EspaceCoureurPage from './page';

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
const RECAP = {
  epreuve: 'La Grande Boucle — 35 km',
  distanceKm: 35,
  categorieAge: '18–39 ans',
  tshirt: 'XL',
  contactUrgenceNom: 'Mhaouili',
  contactUrgenceTelephone: '0754127932',
  dateCourse: '2027-03-26',
  dateCourseLibelle: 'printemps 2027',
};

type Piece = Pick<ChecklistPiece, 'id' | 'libelle' | 'fait'> & Partial<ChecklistPiece>;
const LIBELLES = {
  email: 'Email vérifié',
  epreuve: 'Épreuve choisie',
  decharge: 'Décharge acceptée',
  reglement: 'Règlement accepté',
  preuve: 'Preuve de paiement CCP déposée',
  validation: 'Dossier validé',
} as const;

function pieces(faites: number, surcharges: Partial<Record<keyof typeof LIBELLES, Partial<ChecklistPiece>>> = {}): Piece[] {
  return (Object.keys(LIBELLES) as (keyof typeof LIBELLES)[]).map((id, index) => ({
    id,
    libelle: LIBELLES[id],
    fait: index < faites,
    etat: index < faites ? 'fait' : 'a-faire',
    ...surcharges[id],
  }));
}

const ACTION_INSCRIRE = { actionLabel: 'M’inscrire à l’édition 2027', actionCode: 'inscrire', actionHref: '/inscription' } as const;

const ETATS: [string, Record<string, unknown>][] = [
  ['dossier complet', { edition: EDITION, pieces: pieces(6), recap: RECAP, statut: 'validé' }],
  ['en constitution', { edition: EDITION, pieces: pieces(4, { preuve: { actionLabel: 'Dépose ta preuve de paiement CCP', actionCode: 'deposer-preuve', actionHref: '/preuve' } }), recap: RECAP, statut: 'en constitution' }],
  ['en validation', { edition: EDITION, pieces: pieces(5, { validation: { etat: 'en-attente-validation', texteSecondaire: 'En attente de validation par l’organisation' } }), recap: RECAP, statut: 'en validation' }],
  ['pas inscrit', { edition: EDITION, pieces: pieces(1, { epreuve: ACTION_INSCRIRE }), recap: null, statut: null }],
  ['refusé avec motif', { edition: EDITION, pieces: pieces(4, { preuve: { fait: false }, validation: { etat: 'refuse', motifRefus: 'reçu illisible', actionLabel: 'Modifier mon inscription', actionCode: 'modifier', actionHref: '/inscription' } }), recap: RECAP, statut: 'refusé' }],
  ['expirée', { edition: EDITION, pieces: pieces(4, { validation: { etat: 'expiree', actionLabel: 'Modifier mon inscription', actionCode: 'modifier', actionHref: '/inscription' } }), recap: RECAP, statut: 'expirée' }],
  ['liste d’attente', { edition: EDITION, pieces: pieces(4), recap: RECAP, statut: 'liste d’attente' }],
  ['inscriptions fermées', { edition: { ...EDITION, registrationOpen: false }, pieces: pieces(1, { epreuve: { actionLabel: 'Inscriptions fermées', actionCode: 'inscriptions-fermees' } }), recap: null, statut: null }],
  ['sans édition', { edition: null, pieces: [], recap: null }],
];

async function rendu(lang: 'fr' | 'ar'): Promise<string> {
  const flux = await renderToReadableStream(await EspaceCoureurPage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

/** Ce qui vient de la base (édition, épreuve, motif, message de clôture) n'est pas de l'interface. */
function sansContenuBase(html: string): string {
  return html.replace(/<(span|p|strong)([^>]*) lang="fr" dir="ltr">[\s\S]*?<\/\1>/g, '');
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.espaceCoureur, d.checklist, d.statuts, d.assistance.appelerEquipe, d.inscription.form.categories];
}

function radioCoche(html: string, langue: string): boolean {
  const balise = html.match(new RegExp(`<input[^>]*value="${langue}"[^>]*>`))?.[0] ?? '';
  return balise.includes('checked');
}

function session(extra: Record<string, unknown> = {}) {
  return {
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'yani@exemple.dz', role: 'coureur', createdAt: new Date('2026-10-01T10:00:00.000Z'), ...extra },
  };
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset().mockResolvedValue(session());
  serviceMock.getChecklistState.mockReset();
});

describe('/ar/espace-coureur — aucun français d’interface (story 13.4.4)', () => {
  it.each(ETATS)('état « %s » : aucun fragment du dictionnaire français', async (_nom, etat) => {
    serviceMock.getChecklistState.mockResolvedValue(etat);
    const fr = await rendu('fr');
    const ar = sansContenuBase(await rendu('ar'));
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(5);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
    expect(ar).not.toMatch(/[٠-٩]/);
  });

  it('checklist en échec : message de l’enveloppe traduit par code, jamais le français du serveur', async () => {
    serviceMock.getChecklistState.mockRejectedValue(new Error('boum'));
    const d = dictionnaire('ar');
    const ar = await rendu('ar');
    expect(ar).toContain(d.erreurs.inscriptions.internal_error.message);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'), dictionnaire('fr').erreurs.inscriptions)).toEqual([]);
    expect(await rendu('fr')).toContain(dictionnaire('fr').erreurs.inscriptions.internal_error.message);
  });

  it('base indisponible (garde de session) : texte arabe', async () => {
    sessionMock.requireRolePage.mockResolvedValue({ status: 'db-unavailable' });
    const ar = await rendu('ar');
    expect(ar).toContain(dictionnaire('ar').espaceCoureur.connexionIndisponible.message);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
  });

  it('pièce expirée par son code : libellé arabe, sans le texte français du service', async () => {
    serviceMock.getChecklistState.mockResolvedValue(ETATS[5]![1]);
    const ar = await rendu('ar');
    const d = dictionnaire('ar').checklist;
    expect(ar).toContain(`<span class="checklist-etat checklist-etat--expire">${d.etats.expiree}</span>`);
    expect(ar).toContain(d.noteExpiree);
    expect(ar).not.toContain('Inscription expirée');
  });

  it('refus : motif isolé lang="fr" dir="ltr", libellés arabes', async () => {
    serviceMock.getChecklistState.mockResolvedValue(ETATS[4]![1]);
    const ar = await rendu('ar');
    expect(ar).toContain('<span lang="fr" dir="ltr">reçu illisible</span>');
    expect(ar).toContain(dictionnaire('ar').checklist.refus.titre);
    expect(ar).toContain('href="/ar/inscription"');
    expect(ar).toContain(dictionnaire('ar').checklist.actions.modifier);
  });

  it('liens localisés, action « s’inscrire » avec le code d’édition, e-dossard sous /ar', async () => {
    serviceMock.getChecklistState.mockResolvedValue(ETATS[3]![1]);
    const inscrit = await rendu('ar');
    expect(inscrit).toContain('href="/ar/inscription"');
    expect(inscrit).toContain('التسجيل في نسخة 2027');
    serviceMock.getChecklistState.mockResolvedValue(ETATS[0]![1]);
    const complet = await rendu('ar');
    expect(complet).toContain('href="/ar/espace-coureur/e-dossard"');
    expect(complet).toContain('المنجز: 6 من 6');
    expect(complet).toContain(dictionnaire('ar').checklist.bandeauValide);
    const fr = await rendu('fr');
    expect(fr).toContain('href="/espace-coureur/e-dossard"');
    expect(fr).not.toContain('assistance-mention');
  });

  it('chiffres occidentaux, téléphone et e-mail isolés en gauche à droite, date de course en arabe', async () => {
    serviceMock.getChecklistState.mockResolvedValue(ETATS[0]![1]);
    const ar = (await rendu('ar')).replaceAll('<!-- -->', '');
    expect(ar).toContain('<span dir="ltr">0754127932</span>');
    expect(ar).toContain('<span dir="ltr">yani@exemple.dz</span>');
    expect(ar).toContain('<span dir="ltr">18–39</span> سنة');
    expect(ar).toContain('2027');
    const date = formaterDate('ar', '2026-10-01T10:00:00.000Z', { dateStyle: 'long', timeStyle: 'short' });
    expect(ar).toContain(date);
  });

  it('épreuve sans « km » dans son nom : seul le nom est lang="fr", la distance suit le dictionnaire', async () => {
    serviceMock.getChecklistState.mockResolvedValue({
      ...(ETATS[0]![1] as object),
      recap: { ...RECAP, epreuve: 'La Grande Boucle', distanceKm: 35 },
    });
    const ar = (await rendu('ar')).replaceAll('<!-- -->', '');
    expect(ar).toContain('<strong><span lang="fr" dir="ltr">La Grande Boucle</span> (<span dir="ltr">35</span> كم)</strong>');
    const fr = (await rendu('fr')).replaceAll('<!-- -->', '');
    expect(fr).toContain('<strong>La Grande Boucle (35 km)</strong>');
  });

  it('langue des e-mails : quatre boutons radio, celle du compte cochée, indépendante de la page', async () => {
    serviceMock.getChecklistState.mockResolvedValue(ETATS[0]![1]);
    sessionMock.requireRolePage.mockResolvedValue(session({ locale: 'en' }));
    const ar = await rendu('ar');
    expect(ar.match(/name="langue-emails"/g)).toHaveLength(4);
    expect(radioCoche(ar, 'en')).toBe(true);
    expect(radioCoche(ar, 'ar')).toBe(false);
    expect(radioCoche(ar, 'ta')).toBe(false);
    // Le nom de la langue amazighe porte la balise `kab`, pas le segment d'URL `ta`.
    expect(ar).toContain('lang="kab"');
    expect(ar).toContain('Tamaziɣt');
    expect(ar).toContain(dictionnaire('ar').espaceCoureur.langueEmails.titre);
    // Sans langue sur la session (client natif, tests) : français.
    sessionMock.requireRolePage.mockResolvedValue(session());
    expect(radioCoche(await rendu('fr'), 'fr')).toBe(true);
    // Compte réglé sur l'amazigh : seul `ta` est coché.
    sessionMock.requireRolePage.mockResolvedValue(session({ locale: 'ta' }));
    const compteTa = await rendu('fr');
    expect(radioCoche(compteTa, 'ta')).toBe(true);
    expect(radioCoche(compteTa, 'fr')).toBe(false);
  });
});
