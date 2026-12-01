import { describe, expect, it } from 'vitest';

import { GET } from './route';

function appeler(slug: string) {
  return GET(new Request(`http://localhost:3000/api/parcours/${slug}/gpx`), {
    params: Promise.resolve({ slug }),
  });
}

describe('GET /api/parcours/[slug]/gpx — tracé téléchargeable', () => {
  it.each([
    ['longue', 'grand-trail-ait-aissi.gpx'],
    ['moyenne', 'boucle-moyenne-ait-aissi.gpx'],
  ])('%s : fichier GPX en pièce jointe', async (slug, fichier) => {
    const reponse = await appeler(slug);
    expect(reponse.status).toBe(200);
    expect(reponse.headers.get('content-type')).toBe('application/gpx+xml; charset=utf-8');
    expect(reponse.headers.get('content-disposition')).toBe(`attachment; filename="${fichier}"`);
    expect(await reponse.text()).toContain('<trkseg>');
  });

  it.each(['inconnue', 'constructor', '..%2F..', 'A'])('slug %s : 404', async (slug) => {
    const reponse = await appeler(slug);
    expect(reponse.status).toBe(404);
  });
});
