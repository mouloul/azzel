import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// Le formulaire est un composant client (useRouter) : seule la navigation est
// mockée, le rendu serveur suffit à juger ce qui est écrit à l'écran.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

import { GuideInscription } from './guide-inscription';
import ConnexionPage from './page';

async function rendreGuide(etape: 'email' | 'code'): Promise<string> {
  const flux = await renderToReadableStream(<GuideInscription etape={etape} textes={dictionnaire('fr').connexion.guide} duree="10 minutes" />);
  return new Response(flux).text();
}

async function rendre(params?: Record<string, string>): Promise<string> {
  const page = await ConnexionPage(
    params ? { searchParams: Promise.resolve(params) } : undefined,
  );
  const flux = await renderToReadableStream(page);
  return new Response(flux).text();
}

describe('guide du parcours d’inscription (recette du 04/11/2026)', () => {
  it('numérote les deux étapes de CET écran, dans l’ordre', async () => {
    const html = await rendre({ parcours: 'inscription' });
    const positions = ['Votre adresse email', 'Le code reçu par email'].map((titre) =>
      html.indexOf(titre),
    );
    for (const position of positions) {
      expect(position).toBeGreaterThan(-1);
    }
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  // Les étapes suivantes changent de page : les numéroter ici laisserait un
  // compteur abandonné à « 2 sur 5 ». Elles sont annoncées, pas numérotées.
  it('annonce la suite SANS la numéroter ni la compter', async () => {
    const html = await rendre({ parcours: 'inscription' });
    expect(html).toContain('écran suivant');
    expect(html).toContain('sur 2, en cours');
    expect(html).not.toContain('sur 5');
    expect(html).not.toContain('guide-etape__marqueur" aria-hidden="true">3');
  });

  it('dit où aller chercher le code quand il n’arrive pas', async () => {
    const html = await rendre({ parcours: 'inscription' });
    expect(html).toContain('indésirables');
  });

  it('l’étape en cours est annoncée EN TEXTE, pas par la seule couleur', async () => {
    const html = await rendre({ parcours: 'inscription' });
    expect(html).toContain('étape 1 sur 2, en cours');
  });

  it('à l’étape du code, la première étape est marquée faite et la deuxième en cours', async () => {
    const html = await rendreGuide('code');
    expect(html).toContain('Votre adresse email<span class="guide-etape__etat"> — fait');
    expect(html).toContain('étape 2 sur 2, en cours');
  });

  it('propose un accompagnement téléphonique, numéros cliquables', async () => {
    const html = (await rendreGuide('email')).replaceAll('<!-- -->', '');
    expect(html).toContain('Besoin d’aide pour vous inscrire ?');
    expect(html).toMatch(/href="tel:0669325625"[\s\S]*?Anis[\s\S]*?0669 32 56 25/);
    expect(html).toMatch(/href="tel:0553114473"[\s\S]*?Yanis[\s\S]*?0553 11 44 73/);
  });

  it('absent du parcours « connexion » : on y revient, on connaît le chemin', async () => {
    const html = await rendre();
    expect(html).not.toContain('Comment ça se passe');
    expect(html).not.toContain('écran suivant');
  });
});
