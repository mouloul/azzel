import { NextResponse, type NextRequest } from 'next/server';

import { LANGUE_PAR_DEFAUT, estLangue } from '@azzel/shared';

import { appliquerPortail } from '@/lib/portail-ouverture-proxy';

/**
 * Premiers segments hors du routage des langues : API, exploitation
 * (`/admin`, `/volontaires`, jamais préfixées) et page de garde du portail
 * (`/bientot`, servie telle quelle). Ils restent dans le `matcher`, car le
 * portail d'ouverture doit les voir ; seule la réécriture de langue les épargne.
 */
const SEGMENTS_SANS_LANGUE: ReadonlySet<string> = new Set(['api', 'admin', 'volontaires', 'bientot']);

/**
 * Routage des langues (story 13.1). Les pages publiques et coureur vivent sous
 * `app/[lang]/` ; cette étape garde les URL françaises historiques intactes :
 *
 *   - `/fr…`        → 308 vers l'URL sans préfixe (une seule adresse par page) ;
 *   - `/ar…` `/en…` → servi tel quel (la 404 d'une langue inactive est rendue
 *                     par `app/[lang]/layout.tsx`) ;
 *   - toute autre   → réécrit EN INTERNE vers `/fr…` : l'URL du navigateur ne
 *                     change pas, aucune redirection.
 *
 * Aucune lecture de variable d'environnement ici (pas de `readEnv`, qui
 * utilise `fs`) : cette étape ne décide que de la forme de l'URL.
 */
function routerLangue(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const premierSegment = pathname.split('/')[1] ?? '';

  if (SEGMENTS_SANS_LANGUE.has(premierSegment)) {
    return NextResponse.next();
  }

  if (premierSegment === LANGUE_PAR_DEFAUT) {
    const url = request.nextUrl.clone();
    const reste = pathname.slice(`/${LANGUE_PAR_DEFAUT}`.length);
    url.pathname = reste === '' ? '/' : reste;
    return NextResponse.redirect(url, 308);
  }

  if (estLangue(premierSegment)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${LANGUE_PAR_DEFAUT}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

/**
 * Point d'entrée du proxy. Le portail d'ouverture passe en premier : il laisse
 * `null` quand la requête peut suivre son cours, et le routage des langues
 * prend alors le relais.
 */
export function proxy(request: NextRequest): NextResponse {
  return appliquerPortail(request) ?? routerLangue(request);
}

/**
 * Hors périmètre : internes Next et fichiers à extension (statiques, service
 * workers, polices, logos, manifestes) — sauf sous `/api`, où une extension
 * n'a rien d'un fichier public. Next exige un `matcher` littéral.
 */
export const config = {
  matcher: ['/((?!_next(?:/|$)|(?!api(?:/|$)).*\\.[A-Za-z0-9]+$).*)'],
};
