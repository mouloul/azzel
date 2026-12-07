import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.8 — /en/acceptations : traduction anglaise à jour avec la mention
// « seule la version française fait foi » et l'accès au français (lang="fr").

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
const TRADUITS = [
  {
    ...DOCUMENTS[0]!,
    traduction: { langue: 'en', titre: 'Health Waiver', content: 'Translated waiver text.' },
  },
  {
    ...DOCUMENTS[1]!,
    traduction: { langue: 'en', titre: 'Internal Rules', content: 'Translated rules text.' },
  },
];
const etat = (documents: unknown) => ({
  edition: EDITION,
  coureurStatus: 'en constitution',
  documents,
  acceptances: { decharge: null, reglement: null },
});

async function rendu(lang: 'fr' | 'en'): Promise<string> {
  const flux = await renderToReadableStream(await AcceptancesPage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

/** Ce qui vient de la base (titres et textes des documents) n'est pas de l'interface. */
function sansContenuBase(html: string): string {
  return html
    .replace(/<span lang="fr" dir="ltr">[\s\S]*?<\/span>/g, '')
    .replace(/<div class="document-content" lang="fr" dir="ltr">[\s\S]*?<\/div>/g, '');
}

beforeEach(() => {
  sessionMock.requireRolePage.mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
});

describe('/en/acceptations — documents traduits (story 13.8)', () => {
  it('traduction à jour : texte anglais, mention avant les cases, français accessible en lang="fr" dir="ltr"', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(TRADUITS));
    const en = await rendu('en');
    expect(en).toContain('<div class="document-content">Translated waiver text.</div>');
    expect(en).toContain('Health Waiver');
    const mention = dictionnaire('en').acceptations.form.versionFrancaiseFaitFoi;
    expect(mention).toMatch(/French/);
    expect(en).toContain(mention);
    expect(en.indexOf(mention)).toBeLessThan(en.indexOf('type="checkbox"'));
    expect(en).toContain(dictionnaire('en').acceptations.form.voirFrancais);
    expect(en).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique de la décharge.</div>');
    expect(en).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique du règlement.</div>');
    expect(en).toContain('href="/en/inscription"');
    expect(serviceMock.getAcceptancesState).toHaveBeenLastCalledWith(expect.anything(), {}, 'en');
  });

  it('traduction absente ou périmée : français seul, marqué lang="fr", sans mention', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(DOCUMENTS));
    const en = await rendu('en');
    expect(en).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique de la décharge.</div>');
    expect(en).not.toContain(dictionnaire('en').acceptations.form.versionFrancaiseFaitFoi);
    expect(en).not.toContain(dictionnaire('en').acceptations.form.voirFrancais);
  });

  it('traduction sur un seul document : mention présente, l’autre reste en français marqué', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat([TRADUITS[0], DOCUMENTS[1]]));
    const en = await rendu('en');
    expect(en).toContain(dictionnaire('en').acceptations.form.versionFrancaiseFaitFoi);
    expect(en).toContain('<div class="document-content">Translated waiver text.</div>');
    expect(en).toContain('<div class="document-content" lang="fr" dir="ltr">Texte juridique du règlement.</div>');
  });

  it('aucun fragment français d’interface hors contenu de base', async () => {
    serviceMock.getAcceptancesState.mockResolvedValue(etat(TRADUITS));
    const en = await rendu('en');
    const d = dictionnaire('fr');
    // « Documents » et « Validation » s'écrivent pareil en anglais : mots communs, pas du français.
    const communs = new Set(['Documents', 'Validation']);
    const fautifs = fragmentsFrancaisPresents(
      sansContenuBase(en),
      d.acceptations,
      d.assistance.appelerEquipe,
      d.filEtapes,
    ).filter((fragment) => !communs.has(fragment));
    expect(fautifs).toEqual([]);
  });
});
