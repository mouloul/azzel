import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

// Story 13.4.2 — /ar/connexion : aucun texte d'interface français (garde non vide en fr).

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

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

import ConnexionPage from './page';

async function rendre(lang: 'fr' | 'ar', parcours?: string): Promise<string> {
  const page = await ConnexionPage({
    params: Promise.resolve({ lang }),
    searchParams: Promise.resolve(parcours ? { parcours } : {}),
  });
  return new Response(await renderToReadableStream(page)).text();
}

function espaces(lang: 'fr' | 'ar') {
  const d = dictionnaire(lang);
  return [d.connexion, d.assistance.appelerEquipe];
}

describe('/ar/connexion — aucun français d’interface (story 13.4.2)', () => {
  it.each([undefined, 'inscription'])('parcours %s : aucun fragment français, garde non vide en fr', async (parcours) => {
    const fr = await rendre('fr', parcours);
    const ar = await rendre('ar', parcours);
    expect(fragmentsFrancaisPresents(fr, ...espaces('fr')).length).toBeGreaterThan(2);
    expect(fragmentsFrancaisPresents(ar, ...espaces('fr'))).toEqual([]);
    expect(ar).toContain(dictionnaire('ar').connexion.parcours[parcours === 'inscription' ? 'inscription' : 'connexion'].titre);
    expect(ar).toContain('class="assistance-mention"');
    expect(ar).toContain('المدة: 10 دقيقة');
  });

  it('en fr : durée « 10 minutes » et pas de mention d’assistance', async () => {
    const fr = await rendre('fr');
    expect(fr).toContain('valable 10 minutes.');
    expect(fr).not.toContain('assistance-mention');
  });
});
