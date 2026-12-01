import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const routeur = vi.hoisted(() => ({ replace: vi.fn() }));
const etat = vi.hoisted(() => ({ pending: false }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: routeur.replace, push: () => undefined }),
}));
vi.mock('@/lib/idb-volontaires', () => ({ effacerEtatVolontaires: async () => undefined }));
vi.mock('@/lib/pwa-coureur', () => ({ purgerCachesCoureur: async () => undefined }));

// Pas de DOM dans la suite : on capte le gestionnaire de clic et l'état « en
// cours » en pilotant `useState` (le composant est un pur rendu de ses props).
vi.mock('react', async (importOriginal) => {
  const reel = await importOriginal<typeof import('react')>();
  return {
    ...reel,
    useState: ((initial: unknown) => [
      etat.pending,
      (valeur: boolean) => {
        etat.pending = valeur;
      },
    ]) as unknown as typeof reel.useState,
  };
});

import { CONNEXION_PATH } from '@/modules/iam/constants';

import { LogoutButton } from './logout-button';

type Bouton = { props: { onClick: () => Promise<void> } };

/** Élément React du bouton, sans le rendre : on lit son `onClick`. */
function bouton(props: Parameters<typeof LogoutButton>[0]): Bouton {
  return LogoutButton(props) as unknown as Bouton;
}

describe('LogoutButton — destination et libellé en cours (13.3.1)', () => {
  it('redirige vers la destination fournie après la déconnexion', async () => {
    routeur.replace.mockClear();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 204 })));
    await bouton({ destination: '/ar/connexion' }).props.onClick();
    expect(routeur.replace).toHaveBeenCalledWith('/ar/connexion');
    vi.unstubAllGlobals();
  });

  it('redirige vers CONNEXION_PATH par défaut', async () => {
    routeur.replace.mockClear();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 204 })));
    await bouton({}).props.onClick();
    expect(routeur.replace).toHaveBeenCalledWith(CONNEXION_PATH);
    vi.unstubAllGlobals();
  });

  it('affiche le libellé fourni, puis le libellé « en cours » pendant l’attente', () => {
    etat.pending = false;
    expect(
      renderToStaticMarkup(<LogoutButton libelle="تسجيل الخروج" libelleEnCours="جارٍ تسجيل الخروج…" />),
    ).toContain('>تسجيل الخروج</button>');
    etat.pending = true;
    const html = renderToStaticMarkup(
      <LogoutButton libelle="تسجيل الخروج" libelleEnCours="جارٍ تسجيل الخروج…" />,
    );
    expect(html).toContain('>جارٍ تسجيل الخروج…</button>');
    expect(html).toContain('disabled');
    etat.pending = false;
  });

  it('défauts français inchangés', () => {
    etat.pending = false;
    expect(renderToStaticMarkup(<LogoutButton />)).toContain('>Se déconnecter</button>');
    etat.pending = true;
    expect(renderToStaticMarkup(<LogoutButton />)).toContain('>Déconnexion…</button>');
    etat.pending = false;
  });
});
