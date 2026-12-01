import { describe, expect, it } from 'vitest';

import nextConfig from '../next.config';

// Stories 3.3/4.1 — les SW vivent à la racine de public/ : l'en-tête
// Service-Worker-Allowed énonce leur frontière et le no-cache laisse les
// mises à jour passer. Ce test verrouille les deux, pour chaque SW.

describe('next.config — en-têtes des service workers', () => {
  it('headers() déclare Service-Worker-Allowed: /volontaires + no-cache pour /sw-volontaires.js', async () => {
    expect(typeof nextConfig.headers).toBe('function');
    const configuration = await nextConfig.headers?.();
    const regle = configuration?.find(({ source }) => source === '/sw-volontaires.js');
    expect(regle).toBeDefined();
    const entetes = new Map(regle?.headers.map(({ key, value }) => [key, value]));
    expect(entetes.get('Service-Worker-Allowed')).toBe('/volontaires');
    expect(entetes.get('Cache-Control')).toBe('no-cache');
  });

  it('story 4.1 — idem pour /sw-coureur.js : frontière /espace-coureur', async () => {
    expect(typeof nextConfig.headers).toBe('function');
    const configuration = await nextConfig.headers?.();
    const regle = configuration?.find(({ source }) => source === '/sw-coureur.js');
    expect(regle).toBeDefined();
    const entetes = new Map(regle?.headers.map(({ key, value }) => [key, value]));
    expect(entetes.get('Service-Worker-Allowed')).toBe('/espace-coureur');
    expect(entetes.get('Cache-Control')).toBe('no-cache');
  });

  it('story 13.4.1 — un SW coureur par langue : portée maximale suivant le préfixe', async () => {
    const configuration = await nextConfig.headers?.();
    const regles = (configuration ?? []).filter(({ source }) => source === '/sw-coureur.js');
    const parLangue = new Map(
      regles.map((regle) => [
        regle.has?.find((condition) => condition.key === 'lang')?.value ?? 'fr',
        regle.headers.find(({ key }) => key === 'Service-Worker-Allowed')?.value,
      ]),
    );
    expect(parLangue.get('fr')).toBe('/espace-coureur');
    expect(parLangue.get('ar')).toBe('/ar/espace-coureur');
    expect(parLangue.get('en')).toBe('/en/espace-coureur');
    // Le français (sans paramètre) ne se cumule jamais avec ar/en.
    expect(regles.find((r) => r.missing)?.missing).toEqual([{ type: 'query', key: 'lang' }]);
  });
});
