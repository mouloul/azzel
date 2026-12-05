import { describe, expect, it } from 'vitest';

import sitemap from './sitemap';

describe('sitemap.xml', () => {
  it('les pages publiques de la vitrine, en URL absolues du domaine de prod', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toEqual([
      'https://trail-ait-aissi.com/',
      'https://trail-ait-aissi.com/parcours',
      'https://trail-ait-aissi.com/region',
      'https://trail-ait-aissi.com/retour-en-images',
    ]);
  });
});
