import type { MetadataRoute } from 'next';

import { readAppUrl } from '@/lib/app-url';
import { SITE_URL } from '@/lib/seo';

/** Relu à chaque requête : l'image Docker sert la prod, Vercel la recette. */
export const dynamic = 'force-dynamic';

/**
 * Espaces privés ou sans intérêt pour un moteur. `/resultats` reste ouvert :
 * la page se déclare elle-même `noindex`, encore faut-il qu'un robot la lise.
 */
const PRIVES = [
  '/admin',
  '/api/',
  '/espace-coureur',
  '/connexion',
  '/inscription',
  '/preuve',
  '/acceptations',
  '/volontaires',
];

export default function robots(): MetadataRoute.Robots {
  // Hors du domaine de prod (recette, poste local) : rien d'indexable.
  if (new URL(readAppUrl('/')).host !== new URL(SITE_URL).host) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: PRIVES },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
