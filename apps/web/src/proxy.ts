import { NextResponse, type NextRequest } from 'next/server';

import { appliquerPortail } from '@/lib/portail-ouverture-proxy';

/**
 * Point d'entrée du proxy. Le portail d'ouverture passe en premier : il laisse
 * `null` quand la requête peut suivre son cours.
 */
export function proxy(request: NextRequest): NextResponse {
  return appliquerPortail(request) ?? NextResponse.next();
}

/**
 * Hors périmètre : internes Next et fichiers à extension (statiques, service
 * workers, polices, logos, manifestes) — sauf sous `/api`, où une extension
 * n'a rien d'un fichier public. Next exige un `matcher` littéral.
 */
export const config = {
  matcher: ['/((?!_next(?:/|$)|(?!api(?:/|$)).*\\.[A-Za-z0-9]+$).*)'],
};
