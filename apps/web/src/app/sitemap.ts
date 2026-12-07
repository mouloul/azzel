import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/seo';

/** Pages publiques de la vitrine. Avant l'ouverture, le portail y sert la page de garde. */
const PAGES = ['/', '/parcours', '/region', '/retour-en-images'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((chemin) => ({
    url: new URL(chemin, SITE_URL).toString(),
    changeFrequency: 'weekly',
    priority: chemin === '/' ? 1 : 0.7,
  }));
}
