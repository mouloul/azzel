import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.4 — /ar/espace-coureur/e-dossard : aucun texte d'interface français
// (garde non vide en fr), dossard en chiffres occidentaux lus de gauche à droite.

const sessionMock = vi.hoisted(() => ({ requireRolePage: vi.fn() }));
vi.mock('@/modules/iam/session', () => sessionMock as unknown as typeof import('@/modules/iam/session'));

const serviceMock = vi.hoisted(() => ({ obtenirEdossard: vi.fn() }));
vi.mock('@/modules/inscriptions/service', () => serviceMock as unknown as typeof import('@/modules/inscriptions/service'));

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

import { NoEditionError } from '@/modules/inscriptions/errors';
import EdossardPage from './page';

const PRET = {
  jeton: 'AbCdEf0123456789-_XyZa',
  dossard: 12,
  prenom: 'Yani',
  nom: 'Ulahianne',
  epreuveNom: 'La Grande Boucle — 35 km',
  editionNom: 'Édition 2027',
};

async function rendu(lang: 'fr' | 'ar'): Promise<string> {
  const flux = await renderToReadableStream(await EdossardPage({ params: Promise.resolve({ lang }) }));
  return await new Response(flux).text();
}

function sansContenuBase(html: string): string {
  return html.replace(/<(span|p)([^>]*) lang="fr" dir="ltr">[\s\S]*?<\/\1>/g, '');
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.eDossard, d.espaceCoureur.connexionIndisponible, d.assistance.appelerEquipe, d.filEtapes, d.erreurs.inscriptions];
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset().mockResolvedValue({
    status: 'authenticated',
    session: { accountId: 'a', organisationId: 'org-1', email: 'y@exemple.dz', role: 'coureur', createdAt: new Date() },
  });
  serviceMock.obtenirEdossard.mockReset();
});

const ETATS: [string, () => void][] = [
  ['prêt, numéroté', () => serviceMock.obtenirEdossard.mockResolvedValue(PRET)],
  ['prêt, numéro à venir', () => serviceMock.obtenirEdossard.mockResolvedValue({ ...PRET, dossard: null })],
  ['dossier non validé', () => serviceMock.obtenirEdossard.mockResolvedValue(null)],
  ['sans édition', () => serviceMock.obtenirEdossard.mockRejectedValue(new NoEditionError())],
  ['échec de lecture', () => serviceMock.obtenirEdossard.mockRejectedValue(new Error('boum'))],
  ['base indisponible', () => sessionMock.requireRolePage.mockResolvedValue({ status: 'db-unavailable' })],
];

describe('/ar/espace-coureur/e-dossard — aucun français d’interface (story 13.4.4)', () => {
  it.each(ETATS)('état « %s » : aucun fragment du dictionnaire français', async (_nom, preparer) => {
    preparer();
    const fr = await rendu('fr');
    const ar = sansContenuBase(await rendu('ar'));
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(2);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
    expect(ar).not.toMatch(/[٠-٩]/);
  });

  it('dossard et QR : chiffres occidentaux lus de gauche à droite ; fr inchangé', async () => {
    serviceMock.obtenirEdossard.mockResolvedValue(PRET);
    const ar = await rendu('ar');
    expect(ar).toContain('<p class="edossard-numero"><span dir="ltr">12</span></p>');
    expect(ar).toContain('data-edossard="pret"');
    expect(ar).toContain('<svg');
    expect(ar).toContain(dictionnaire('ar').eDossard.pret.badge);
    expect(ar).toContain('<span lang="fr" dir="ltr">Édition 2027</span>');
    const fr = await rendu('fr');
    expect(fr).toContain('<p class="edossard-numero">12</p>');
    expect(fr).toContain('HORS-LIGNE PRÊT');
    expect(fr).not.toContain('lang="fr"');
  });

  it('fil d’étapes et liens : sous /ar, étapes en arabe', async () => {
    serviceMock.obtenirEdossard.mockResolvedValue(PRET);
    const ar = await rendu('ar');
    for (const lien of ['/ar/inscription', '/ar/acceptations', '/ar/preuve', '/ar/espace-coureur']) {
      expect(ar).toContain(`href="${lien}"`);
    }
    expect(ar).toContain(dictionnaire('ar').filEtapes.etapes.validation);
    expect(ar).toContain('aria-label="' + dictionnaire('ar').filEtapes.aria + '"');
    expect(await rendu('fr')).toContain('href="/espace-coureur"');
  });

  it('numéro à venir et assistance trilingue sous ar, absente en fr', async () => {
    serviceMock.obtenirEdossard.mockResolvedValue({ ...PRET, dossard: null });
    const ar = await rendu('ar');
    expect(ar).toContain(dictionnaire('ar').eDossard.pret.numeroAvenir);
    expect(ar).toContain('assistance-mention');
    expect(await rendu('fr')).not.toContain('assistance-mention');
  });
});
