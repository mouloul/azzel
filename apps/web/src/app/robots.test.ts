import { afterEach, describe, expect, it, vi } from 'vitest';

import robots, { dynamic } from './robots';

describe('robots.txt', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('relu à chaque requête (APP_URL de l’environnement, pas du build)', () => {
    expect(dynamic).toBe('force-dynamic');
  });

  it('prod : vitrine ouverte, espaces privés fermés, sitemap annoncé', () => {
    vi.stubEnv('APP_URL', 'https://trail-ait-aissi.com');
    const r = robots();
    expect(r.rules).toMatchObject({ userAgent: '*', allow: '/' });
    const fermes = (r.rules as { disallow: string[] }).disallow;
    for (const chemin of ['/admin', '/api/', '/espace-coureur', '/connexion', '/inscription', '/preuve', '/volontaires']) {
      expect(fermes).toContain(chemin);
    }
    expect(r.sitemap).toBe('https://trail-ait-aissi.com/sitemap.xml');
  });

  it('recette ou poste local : rien d’indexable', () => {
    vi.stubEnv('APP_URL', 'https://azzel-recette.vercel.app');
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
});
