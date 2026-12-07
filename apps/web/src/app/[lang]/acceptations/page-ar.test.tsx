import { dictionnaire, formaterDate } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.3 — /ar/acceptations : aucun texte d'interface français (garde non
// vide sur la page française), texte juridique marqué lang="fr" dir="ltr".

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const serviceMock = vi.hoisted(() => ({ getAcceptancesState: vi.fn() }));
vi.mock('@/modules/inscriptions/service', () => serviceMock as unknown as typeof import('@/modules/inscriptions/service'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined, refresh: () => undefined }),
  redirect: () => undefined,
}));

import AcceptancesPage from './page';

const EDITION = {
  id: 'edition-1',
  slug: '2027',
  nom: 'Édition 2027',
  dateCourse: '2027-03-26',
  registrationClosesAt: '2027-03-16T22:59:59.000Z',
  registrationOpen: true,
};
const DOCUMENTS = [
  { slug: 'decharge', titre: 'Décharge de bonne santé', version: 'v1', content: 'Texte juridique de la décharge.' },
  { slug: 'reglement', titre: 'Règlement intérieur', version: 'v1', content: 'Texte juridique du règlement.' },
];
const VIERGES = { decharge: null, reglement: null };

async function rendu(lang: 'fr' | 'ar'): Promise<string> {
  const flux = await renderToReadableStream(await AcceptancesPage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

/** Ce qui vient de la base (titres et textes des documents) n'est pas de l'interface. */
function sansContenuBase(html: string): string {
  return html
    .replace(/<span lang="fr" dir="ltr">[\s\S]*?<\/span>/g, '')
    .replace(/<div class="document-content" lang="fr" dir="ltr">[\s\S]*?<\/div>/g, '');
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.acceptations, d.assistance.appelerEquipe, d.filEtapes];
}

beforeEach(() => {
  sessionMock.requireRolePage.mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
});

const ETATS: [string, Record<string, unknown>][] = [
  ['formulaire', { edition: EDITION, coureurStatus: 'en constitution', documents: DOCUMENTS, acceptances: VIERGES }],
  ['sans inscription', { edition: EDITION, coureurStatus: null, documents: DOCUMENTS, acceptances: VIERGES }],
  ['clôturé', { edition: { ...EDITION, registrationOpen: false }, coureurStatus: 'en constitution', documents: DOCUMENTS, acceptances: VIERGES }],
  ['en validation', { edition: EDITION, coureurStatus: 'en validation', documents: DOCUMENTS, acceptances: VIERGES }],
  ['refusé', { edition: EDITION, coureurStatus: 'refusé', documents: DOCUMENTS, acceptances: VIERGES }],
  ['liste d’attente', { edition: EDITION, coureurStatus: 'liste d’attente', documents: DOCUMENTS, acceptances: VIERGES }],
  ['validé', { edition: EDITION, coureurStatus: 'validé', documents: DOCUMENTS, acceptances: VIERGES }],
  ['documents non publiés', { edition: EDITION, coureurStatus: 'en constitution', documents: [], acceptances: VIERGES }],
  ['sans édition', { edition: null, coureurStatus: null, documents: [], acceptances: VIERGES }],
];

describe('/ar/acceptations — aucun français d’interface (story 13.4.3)', () => {
  it.each(ETATS)('état « %s » : aucun fragment du dictionnaire français', async (_nom, etat) => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat);
    const fr = await rendu('fr');
    const ar = await rendu('ar');
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(2);
    expect(fragmentsFrancaisPresents(sansContenuBase(ar), ...espaces('fr'))).toEqual([]);
  });

  it('texte juridique et titres : marqués lang="fr" dir="ltr" sous ar, tels quels en fr', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(ETATS[0]![1]);
    const ar = await rendu('ar');
    expect(ar).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique de la décharge.</div>');
    expect(ar).toContain('<span lang="fr" dir="ltr">Décharge de bonne santé</span>');
    const fr = await rendu('fr');
    expect(fr).toContain('<div class="document-content">Texte juridique de la décharge.</div>');
    expect(fr).not.toContain('lang="fr"');
  });

  it('fil d’étapes et liens : /ar/inscription, étape courante arabe ; fr inchangé', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(ETATS[0]![1]);
    const ar = await rendu('ar');
    expect(ar).toContain('href="/ar/inscription"');
    expect(ar).toContain('الخطوة 2 من 4');
    expect(ar).toContain('aria-current="step"');
    expect(await rendu('fr')).toContain('href="/inscription"');
  });

  it('écrans figés : liens localisés ; mention d’assistance absente en fr', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(ETATS[4]![1]);
    expect(await rendu('ar')).toContain('href="/ar/inscription"');
    serviceMock.getAcceptancesState.mockResolvedValue(ETATS[3]![1]);
    expect(await rendu('ar')).toContain('href="/ar/espace-coureur"');
    expect(await rendu('fr')).not.toContain('assistance-mention');
  });

  it('clôture : date en chiffres occidentaux', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(ETATS[2]![1]);
    const ar = await rendu('ar');
    const date = formaterDate('ar', EDITION.registrationClosesAt, { dateStyle: 'long', timeStyle: 'short' });
    expect(date).toMatch(/2027/);
    expect(ar).toContain(date);
    expect(ar).not.toMatch(/[٠-٩]/);
  });
});

// Story 13.6 — traduction à jour sous /ar : texte arabe, mention « seule la
// version française fait foi » avant les cases, accès au français (lang="fr").
describe('/ar/acceptations — documents traduits (story 13.6)', () => {
  const TRADUITS = [
    {
      ...DOCUMENTS[0]!,
      traduction: { langue: 'ar', titre: 'التصريح بالسلامة الصحية', content: 'نص التصريح المترجم.' },
    },
    {
      ...DOCUMENTS[1]!,
      traduction: { langue: 'ar', titre: 'النظام الداخلي', content: 'نص النظام المترجم.' },
    },
  ];
  const etat = (documents: unknown) => ({
    edition: EDITION,
    coureurStatus: 'en constitution',
    documents,
    acceptances: VIERGES,
  });

  it('traduction à jour : texte arabe, mention avant les cases, français accessible en lang="fr" dir="ltr"', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(TRADUITS));
    const ar = await rendu('ar');
    expect(ar).toContain('<div class="document-content">نص التصريح المترجم.</div>');
    expect(ar).toContain('التصريح بالسلامة الصحية');
    const mention = dictionnaire('ar').acceptations.form.versionFrancaiseFaitFoi;
    expect(ar).toContain(mention);
    expect(ar.indexOf(mention)).toBeLessThan(ar.indexOf('type="checkbox"'));
    expect(ar).toContain(dictionnaire('ar').acceptations.form.voirFrancais);
    expect(ar).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique de la décharge.</div>');
    expect(ar).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique du règlement.</div>');
    // La page demande la traduction dans sa langue.
    expect(serviceMock.getAcceptancesState).toHaveBeenLastCalledWith(expect.anything(), {}, 'ar');
  });

  it('traduction absente ou périmée : français seul, marqué lang="fr", sans mention', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(DOCUMENTS));
    const ar = await rendu('ar');
    expect(ar).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique de la décharge.</div>');
    expect(ar).not.toContain(dictionnaire('ar').acceptations.form.versionFrancaiseFaitFoi);
    expect(ar).not.toContain(dictionnaire('ar').acceptations.form.voirFrancais);
  });

  it('traduction sur un seul document : mention présente, l’autre reste en français marqué', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat([TRADUITS[0], DOCUMENTS[1]]));
    const ar = await rendu('ar');
    expect(ar).toContain(dictionnaire('ar').acceptations.form.versionFrancaiseFaitFoi);
    expect(ar).toContain('<div class="document-content">نص التصريح المترجم.</div>');
    expect(ar).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique du règlement.</div>');
  });

  it('fr : aucune mention, page identique, langue fr demandée au service', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(DOCUMENTS));
    const fr = await rendu('fr');
    expect(fr).not.toContain(dictionnaire('fr').acceptations.form.versionFrancaiseFaitFoi);
    expect(fr).toContain('<div class="document-content">Texte juridique de la décharge.</div>');
    expect(serviceMock.getAcceptancesState).toHaveBeenLastCalledWith(expect.anything(), {}, 'fr');
  });
});
