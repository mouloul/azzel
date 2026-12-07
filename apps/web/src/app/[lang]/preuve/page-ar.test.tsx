import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.3 — /ar/preuve : état initial, après dépôt (écran en validation) et
// écrans figés sans texte d'interface français. Mocks calqués sur page.test.tsx.

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const proofServiceMock = vi.hoisted(() => ({ getPreuveState: vi.fn() }));
vi.mock('@/modules/inscriptions/proof-service', () => proofServiceMock as unknown as typeof import('@/modules/inscriptions/proof-service'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined, refresh: () => undefined }),
  redirect: () => undefined,
}));

const serviceMock = vi.hoisted(() => ({ getMontantDu: vi.fn(), getComptesPaiement: vi.fn() }));
vi.mock('@/modules/inscriptions/service', () => serviceMock as unknown as typeof import('@/modules/inscriptions/service'));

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

import PreuvePage from './page';

const EDITION = {
  id: 'edition-1',
  slug: '2027',
  nom: 'Édition 2027',
  dateCourse: '2027-03-26',
  registrationClosesAt: '2027-03-16T22:59:59.000Z',
  registrationOpen: true,
  messageCloture: 'Clôture exceptionnelle le 10 mars.',
};
const COMPTES = { ccp: '0000000/00', titulaireCcp: 'TITULAIRE TEST', baridimob: '00799999000000000000', titulaireBaridimob: 'TITULAIRE TEST' };
const PREUVE = { id: 'p1', depositedAt: '2027-03-01T10:00:00.000Z', sizeBytes: 1024, mime: 'application/pdf', format: 'PDF', numeroTransaction: 'UHGF42567U' };

function etat(coureurStatus: string | null, extra: Record<string, unknown> = {}) {
  return { edition: EDITION, coureurStatus, refusalReason: null, preuve: null, documentsAcceptes: true, ...extra };
}

async function rendu(lang: 'fr' | 'ar'): Promise<string> {
  const flux = await renderToReadableStream(await PreuvePage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

/** Contenus de base (motif, message de clôture, titulaires) : hors de l'interface. */
function sansContenuBase(html: string): string {
  return html.replace(/<(span|p|dd)([^>]*) lang="fr" dir="ltr">[\s\S]*?<\/\1>/g, '');
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.preuve, d.assistance.appelerEquipe, d.filEtapes];
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset().mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
  serviceMock.getMontantDu.mockReset().mockResolvedValue({ totalDa: 3500, avecHebergement: true, prixDossardDa: 2000, prixHebergementDa: 1500 });
  serviceMock.getComptesPaiement.mockReset().mockResolvedValue(COMPTES);
  vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 200');
});
afterEach(() => vi.unstubAllEnvs());

const ETATS: [string, Record<string, unknown>][] = [
  ['état initial', etat('en constitution')],
  ['documents manquants', etat('en constitution', { documentsAcceptes: false })],
  ['après dépôt (en validation)', etat('en validation', { preuve: PREUVE })],
  ['en validation sans détail', etat('en validation')],
  ['refusé avec motif', etat('refusé', { refusalReason: 'Reçu illisible' })],
  ['expirée', etat('expirée')],
  ['liste d’attente', etat('liste d’attente')],
  ['validé', etat('validé')],
  ['sans inscription', etat(null)],
  ['clôturé', { ...etat('en constitution'), edition: { ...EDITION, registrationOpen: false } }],
  ['sans édition', { ...etat(null), edition: null }],
];

describe('/ar/preuve — aucun français d’interface (story 13.4.3)', () => {
  it.each(ETATS)('%s : aucun fragment du dictionnaire français', async (_nom, e) => {
    proofServiceMock.getPreuveState.mockResolvedValue(e);
    const fr = await rendu('fr');
    const ar = await rendu('ar');
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(2);
    expect(fragmentsFrancaisPresents(sansContenuBase(ar), ...espaces('fr'))).toEqual([]);
  });

  it('état initial : montants en chiffres occidentaux, comptes isolés en ltr, liens /ar/…, tuto traduit', async () => {
    proofServiceMock.getPreuveState.mockResolvedValue(etat('en constitution'));
    const ar = await rendu('ar');
    expect(ar).toContain('3500');
    expect(ar).toContain('دج');
    expect(ar).not.toMatch(/[٠-٩]/);
    expect(ar).toContain('class="encart-comptes__numero" dir="ltr"');
    expect(ar).toContain('href="/ar/espace-coureur"');
    expect(ar).toContain(dictionnaire('ar').preuve.tuto.titre);
    expect(ar).toContain('<p class="meta" lang="fr" dir="ltr">Clôture exceptionnelle le 10 mars.</p>');
    const fr = await rendu('fr');
    expect(fr).toContain('3500 DA');
    expect(fr).not.toContain('dir="ltr"');
    expect(fr).toContain('<p class="meta">Clôture exceptionnelle le 10 mars.</p>');
    expect(fr).not.toContain('assistance-mention');
  });

  it('après dépôt : numéro de transaction isolé en dir="ltr" sous ar, une seule chaîne en fr', async () => {
    proofServiceMock.getPreuveState.mockResolvedValue(etat('en validation', { preuve: PREUVE }));
    expect(await rendu('ar')).toContain('<span dir="ltr">UHGF42567U</span>');
    expect(await rendu('fr')).toContain('N° de transaction : UHGF42567U');
  });

  it('documents manquants : lien vers /ar/acceptations', async () => {
    proofServiceMock.getPreuveState.mockResolvedValue(etat('en constitution', { documentsAcceptes: false }));
    expect(await rendu('ar')).toContain('href="/ar/acceptations"');
  });

  it('motif de refus : enveloppé lang="fr" dir="ltr" sous ar, tel quel en fr', async () => {
    proofServiceMock.getPreuveState.mockResolvedValue(etat('refusé', { refusalReason: 'Reçu illisible' }));
    expect(await rendu('ar')).toContain('<span lang="fr" dir="ltr">Reçu illisible</span>');
    expect(await rendu('fr')).toContain('Reçu illisible');
  });
});
