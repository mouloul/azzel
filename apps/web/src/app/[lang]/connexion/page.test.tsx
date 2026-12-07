import { renderToReadableStream } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Story 3.1 (connexion code unifiée) — rendu serveur de /connexion, page
// UNIQUE tous rôles : la page serveur lit le numéro d'assistance (repli
// ASSISTANCE_PHONE réel, aucun numéro saisi en base) et le transmet au
// formulaire client → bouton « Appeler l'équipe » (tel:). Aucun lien vers
// l'ancien flux volontaire (/connexion-volontaire, /invitation). Seules la
// navigation et la lecture du store sont mockées.

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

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

import ConnexionPage from './page';

async function rendre(params?: Record<string, string>): Promise<string> {
  const page = await ConnexionPage(
    params ? { searchParams: Promise.resolve(params) } : undefined,
  );
  const flux = await renderToReadableStream(page);
  return new Response(flux).text();
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('/connexion — page de connexion unique (story 3.1)', () => {
  it('bouton d’assistance : lien tel: construit depuis ASSISTANCE_PHONE', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    const html = await rendre();
    expect(html).toContain('Appeler l’équipe');
    expect(html).toContain('href="tel:+213555010299"');
  });

  it('surtitre neutre « Connexion », aucun lien vers l’ancien flux volontaire', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    const html = await rendre();
    expect(html).toContain('Connexion');
    expect(html).not.toContain('Espace coureur');
    const hrefs = html.match(/href="[^"]*"/g) ?? [];
    expect(hrefs.filter((href) => href.startsWith('href="/connexion-'))).toEqual([]);
    expect(hrefs.filter((href) => href.startsWith('href="/invitation'))).toEqual([]);
  });
});

describe('/connexion?parcours=inscription — « M’inscrire » (onglet Mon trail)', () => {
  it('même flux email + code, écran titré « Créer mon compte »', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    const html = await rendre({ parcours: 'inscription' });
    expect(html).toContain('<h1>Créer mon compte</h1>');
    expect(html).toContain('<p class="surtitre">Créer mon compte</p>');
    expect(html).toContain('Vous remplirez ensuite votre inscription.');
    // Même formulaire : adresse email puis code.
    expect(html).toContain('Recevoir mon code');
    expect(html).toContain('id="email"');
  });

  it('valeur inconnue ou absente : écran de connexion habituel', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    for (const html of [await rendre({ parcours: 'autre' }), await rendre()]) {
      expect(html).toContain('<h1>Connexion</h1>');
      expect(html).not.toContain('Créer mon compte');
    }
  });
});
