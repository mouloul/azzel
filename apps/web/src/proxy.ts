import { NextResponse, type NextRequest } from 'next/server';

import { LANGUE_PAR_DEFAUT, estLangue } from '@azzel/shared';

/**
 * Routage des langues (story 13.1). Les pages publiques et coureur vivent sous
 * `app/[lang]/` ; ce proxy garde les URL françaises historiques intactes :
 *
 *   - `/fr…`        → 308 vers l'URL sans préfixe (une seule adresse par page) ;
 *   - `/ar…` `/en…` → servi tel quel (la 404 d'une langue inactive est rendue
 *                     par `app/[lang]/layout.tsx`) ;
 *   - toute autre   → réécrit EN INTERNE vers `/fr…` : l'URL du navigateur ne
 *                     change pas, aucune redirection.
 *
 * Aucune lecture de variable d'environnement ici (pas de `readEnv`, qui
 * utilise `fs`) : le proxy ne décide que de la forme de l'URL.
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const premierSegment = pathname.split('/')[1];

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
 * Hors périmètre : API, exploitation (`/admin`, `/volontaires`, jamais
 * préfixées), internes Next et fichiers à extension (statiques, service
 * workers, manifestes). Next exige un `matcher` littéral.
 */
export const config = {
  matcher: ['/((?!(?:api|admin|volontaires|_next)(?:/|$)|.*\\..*).*)'],
};
