import { NextResponse, type NextRequest } from 'next/server';

import { createErrorEnvelope } from '@azzel/shared';

import { libelleOuverture } from './delai-ouverture';
import {
  APERCU_COOKIE,
  APERCU_PARAM,
  APERCU_SECRET_ENV,
  OUVERTURE_ENV,
  PAGE_GARDE,
  decider,
  lireOuverture,
} from './portail-ouverture';

/**
 * Application du portail d'ouverture à une requête Next (voir
 * `portail-ouverture.ts`, module pur). Ce fichier ne fait que LIRE
 * l'environnement et APPLIQUER la décision.
 *
 * Lecture directe de `process.env` : `readEnv` (iam/env.ts) passe par `fs` et
 * n'a pas sa place ici. Le proxy tourne en Node.js (Next 16), donc la valeur
 * est relue à chaque requête : l'ouverture se fait seule, sans redéploiement.
 *
 * Le futur proxy multilingue (branche `feat/13-*`) appellera
 * `appliquerPortail(request)` en TÊTE et ne poursuivra que si la réponse est
 * `null`.
 */

const SANS_CACHE = 'no-store';

/** Une ligne de journal par valeur illisible, pas une par requête. */
let dernierRefusJournalise: string | undefined;

/** Origine publique de la requête : derrière Traefik, le schéma vient de `X-Forwarded-Proto`. */
function urlPublique(request: NextRequest): URL {
  const url = request.nextUrl.clone();
  const transmis = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (transmis === 'https' || transmis === 'http') {
    url.protocol = transmis;
  }
  return url;
}

/**
 * Applique le portail. `null` : rien à faire, la requête suit son cours
 * (routage normal, ou routage des langues pour l'appelant).
 */
export function appliquerPortail(request: NextRequest, maintenant: Date = new Date()): NextResponse | null {
  const ouvertureBrute = process.env[OUVERTURE_ENV];
  const ouverture = lireOuverture(ouvertureBrute);
  if (ouverture.etat === 'invalide' && ouverture.brut !== dernierRefusJournalise) {
    dernierRefusJournalise = ouverture.brut;
    console.error(
      `[portail] ${OUVERTURE_ENV} illisible (${JSON.stringify(ouverture.brut)}) : portail fermé. ` +
        'Format attendu : ISO 8601 avec fuseau, par exemple 2026-12-15T07:00:00Z.',
    );
  }

  const decision = decider({
    pathname: request.nextUrl.pathname,
    parametreApercu: request.nextUrl.searchParams.get(APERCU_PARAM),
    cookieApercu: request.cookies.get(APERCU_COOKIE)?.value,
    maintenant,
    ouvertureBrute,
    secretApercu: process.env[APERCU_SECRET_ENV],
  });

  switch (decision.type) {
    case 'libre':
      return null;

    case 'vers-accueil': {
      const url = urlPublique(request);
      url.pathname = '/';
      url.search = '';
      return NextResponse.redirect(url, 307);
    }

    case 'apercu': {
      const url = urlPublique(request);
      url.searchParams.delete(APERCU_PARAM);
      if (decision.versAccueil) {
        url.pathname = '/';
      }
      const reponse = NextResponse.redirect(url, 307);
      reponse.cookies.set(APERCU_COOKIE, decision.empreinte, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        expires: decision.expire,
      });
      reponse.headers.set('Cache-Control', SANS_CACHE);
      return reponse;
    }

    case 'garde-api': {
      const quand =
        ouverture.etat === 'valide'
          ? `Le site ouvre le ${libelleOuverture(ouverture.date)}.`
          : 'Le site n’est pas encore ouvert.';
      return NextResponse.json(
        createErrorEnvelope({
          code: 'portail.ferme',
          message: quand,
          action: 'Revenez à l’ouverture du site.',
        }),
        {
          status: 503,
          headers: {
            'Retry-After': String(decision.retryApresSecondes),
            'Cache-Control': SANS_CACHE,
          },
        },
      );
    }

    case 'garde-page': {
      const url = request.nextUrl.clone();
      url.pathname = PAGE_GARDE;
      url.search = '';
      const reponse = NextResponse.rewrite(url);
      reponse.headers.set('Cache-Control', SANS_CACHE);
      return reponse;
    }
  }
}

