import { describe, expect, it } from 'vitest';

import { IMAGE_PARTAGE, partage, SITE_URL } from './seo';

describe('seo : aperçus de partage', () => {
  it('domaine public de prod', () => {
    expect(SITE_URL).toBe('https://trail-ait-aissi.com');
  });

  it('image 1200 × 630 servie en statique (hors portail : chemin à extension)', () => {
    expect(IMAGE_PARTAGE.url).toMatch(/^\/charte\/partage\/.+\.jpg$/);
    expect(IMAGE_PARTAGE).toMatchObject({ width: 1200, height: 630 });
  });

  it('OpenGraph, carte Twitter et URL canonique d’une page', () => {
    const meta = partage({ titre: 'Parcours', description: 'Les deux tracés.', chemin: '/parcours' });
    expect(meta.alternates).toEqual({ canonical: '/parcours' });
    expect(meta.openGraph).toMatchObject({
      type: 'website',
      locale: 'fr_FR',
      siteName: 'Trail d’Aït Aïssi',
      url: '/parcours',
      title: 'Parcours',
      description: 'Les deux tracés.',
      images: [IMAGE_PARTAGE],
    });
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'Parcours',
      description: 'Les deux tracés.',
      images: [IMAGE_PARTAGE.url],
    });
  });
});
