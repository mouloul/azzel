import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isErrorEnvelope } from '@azzel/shared';

import { empreinteApercu } from '@/lib/portail-ouverture';

import { config, proxy } from './proxy';

const SECRET = 'a'.repeat(40);
const ORIGINE = 'http://trail-ait-aissi.com';
const ENV_INITIAL = { ...process.env };

function requete(chemin: string, entetes: Record<string, string> = {}): NextRequest {
  return new NextRequest(`http://trail-ait-aissi.com${chemin}`, { headers: entetes });
}

/** Réécriture interne produite par le routage des langues (le site normal, en français). */
function reecritVers(reponse: Response): string | null {
  return reponse.headers.get('x-middleware-rewrite');
}

function cookieApercu(): Record<string, string> {
  return { cookie: `azzel_apercu=${empreinteApercu(SECRET)}` };
}

describe('proxy — portail d’ouverture', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    process.env.AZZEL_OUVERTURE = '2026-12-15T07:00:00Z';
    process.env.AZZEL_APERCU_SECRET = SECRET;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    process.env = { ...ENV_INITIAL };
  });

  it('avant ouverture : une page est réécrite vers /bientot, sans cache', () => {
    const r = proxy(requete('/parcours'));
    expect(r.headers.get('x-middleware-rewrite')).toBe('http://trail-ait-aissi.com/bientot');
    expect(r.headers.get('cache-control')).toBe('no-store');
    expect(r.status).toBe(200);
  });

  it('avant ouverture : /admin et /volontaires sont masqués aussi', () => {
    for (const chemin of ['/admin/dossiers', '/volontaires', '/connexion']) {
      expect(proxy(requete(chemin)).headers.get('x-middleware-rewrite'), chemin).toContain('/bientot');
    }
  });

  it('avant ouverture : une API répond 503 JSON (enveloppe) avec Retry-After', async () => {
    const r = proxy(requete('/api/inscriptions/acceptances', { 'content-type': 'application/json' }));
    expect(r.status).toBe(503);
    expect(r.headers.get('retry-after')).toBe('86400');
    expect(r.headers.get('cache-control')).toBe('no-store');
    const corps: unknown = await r.json();
    expect(isErrorEnvelope(corps)).toBe(true);
    expect(corps).toMatchObject({
      error: { code: 'portail.ferme', message: expect.stringContaining('mardi 15 décembre 2026 à 8 h') },
    });
  });

  it('moniteur, crons et /bientot passent', () => {
    for (const chemin of ['/api/sante', '/api/cron/echeances', '/bientot']) {
      expect(proxy(requete(chemin)).headers.get('x-middleware-next'), chemin).toBe('1');
    }
  });

  it('aperçu valide : cookie httpOnly/Secure/Lax posé, 307 vers l’URL sans paramètre', () => {
    const r = proxy(requete(`/parcours?apercu=${SECRET}&x=1`, { 'x-forwarded-proto': 'https' }));
    expect(r.status).toBe(307);
    expect(r.headers.get('location')).toBe('https://trail-ait-aissi.com/parcours?x=1');
    const cookie = r.headers.get('set-cookie') ?? '';
    expect(cookie).toContain(`azzel_apercu=${empreinteApercu(SECRET)}`);
    expect(cookie).not.toContain(SECRET);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Secure/i);
    expect(cookie).toMatch(/SameSite=lax/i);
    expect(cookie).toMatch(/Path=\//);
    expect(cookie).toMatch(/Expires=Wed, 16 Dec 2026 07:00:00 GMT/);
  });

  it('aperçu depuis /bientot : 307 vers / avec le cookie', () => {
    const r = proxy(requete(`/bientot?apercu=${SECRET}`, { 'x-forwarded-proto': 'https' }));
    expect(r.status).toBe(307);
    expect(r.headers.get('location')).toBe('https://trail-ait-aissi.com/');
    expect(r.headers.get('set-cookie') ?? '').toContain(`azzel_apercu=${empreinteApercu(SECRET)}`);
  });

  it('aperçu faux : page de garde, aucun cookie', () => {
    const r = proxy(requete('/?apercu=x'));
    expect(r.headers.get('x-middleware-rewrite')).toContain('/bientot');
    expect(r.headers.get('set-cookie')).toBeNull();
  });

  it('secret trop court : aperçu désactivé même avec le bon paramètre', () => {
    process.env.AZZEL_APERCU_SECRET = 'court';
    const r = proxy(requete('/?apercu=court'));
    expect(r.headers.get('x-middleware-rewrite')).toContain('/bientot');
    expect(r.headers.get('set-cookie')).toBeNull();
  });

  it('cookie d’aperçu : le vrai site, API comprises', () => {
    expect(reecritVers(proxy(requete('/parcours', cookieApercu())))).toBe(`${ORIGINE}/fr/parcours`);
    expect(proxy(requete('/api/inscriptions', cookieApercu())).headers.get('x-middleware-next')).toBe('1');
  });

  it('heure atteinte : site normal ; /bientot → 307 vers /', () => {
    vi.setSystemTime(new Date('2026-12-15T07:00:00Z'));
    expect(reecritVers(proxy(requete('/parcours')))).toBe(`${ORIGINE}/fr/parcours`);
    const r = proxy(requete('/bientot'));
    expect(r.status).toBe(307);
    expect(r.headers.get('location')).toBe('http://trail-ait-aissi.com/');
  });

  it('variable absente : aucun portail', () => {
    delete process.env.AZZEL_OUVERTURE;
    expect(reecritVers(proxy(requete('/parcours')))).toBe(`${ORIGINE}/fr/parcours`);
    expect(proxy(requete('/api/inscriptions')).headers.get('x-middleware-next')).toBe('1');
  });

  it('variable invalide : portail fermé et erreur journalisée', () => {
    const erreur = vi.spyOn(console, 'error').mockImplementation(() => {});
    process.env.AZZEL_OUVERTURE = 'demain';
    expect(proxy(requete('/parcours')).headers.get('x-middleware-rewrite')).toContain('/bientot');
    expect(proxy(requete('/api/inscriptions')).status).toBe(503);
    expect(erreur).toHaveBeenCalledTimes(1);
    expect(erreur.mock.calls[0]?.[0]).toContain('AZZEL_OUVERTURE');
  });
});

describe('proxy — langues', () => {
  beforeEach(() => {
    delete process.env.AZZEL_OUVERTURE;
  });
  afterEach(() => {
    process.env = { ...ENV_INITIAL };
  });

  function appeler(chemin: string) {
    return proxy(new NextRequest(`http://localhost:3000${chemin}`));
  }

  it('URL française historique : réécrite en interne vers /fr, sans redirection', () => {
    const reponse = appeler('/parcours');
    expect(reponse.status).toBe(200);
    expect(reecritVers(reponse)).toBe('http://localhost:3000/fr/parcours');
    expect(reponse.headers.get('location')).toBeNull();
  });

  it('racine : réécrite vers /fr', () => {
    expect(reecritVers(appeler('/'))).toBe('http://localhost:3000/fr');
  });

  it('la requête est conservée par la réécriture', () => {
    expect(reecritVers(appeler('/connexion?parcours=inscription'))).toBe(
      'http://localhost:3000/fr/connexion?parcours=inscription',
    );
  });

  it('/fr/… : 308 vers l’URL sans préfixe, requête conservée', () => {
    const reponse = appeler('/fr/region?x=1');
    expect(reponse.status).toBe(308);
    expect(reponse.headers.get('location')).toBe('http://localhost:3000/region?x=1');
  });

  it('/fr : 308 vers /', () => {
    const reponse = appeler('/fr');
    expect(reponse.status).toBe(308);
    expect(reponse.headers.get('location')).toBe('http://localhost:3000/');
  });

  it('/frais n’est pas un préfixe fr : réécrit vers /fr/frais', () => {
    expect(reecritVers(appeler('/frais'))).toBe('http://localhost:3000/fr/frais');
  });

  it('/ar… et /en… : passent tels quels (ni redirection ni réécriture)', () => {
    for (const chemin of ['/ar', '/ar/parcours', '/en', '/en/espace-coureur']) {
      const reponse = appeler(chemin);
      expect(reponse.status, chemin).toBe(200);
      expect(reecritVers(reponse), chemin).toBeNull();
      expect(reponse.headers.get('location'), chemin).toBeNull();
    }
  });

  it('API, exploitation et page de garde : jamais préfixées, jamais réécrites', () => {
    for (const chemin of [
      '/api/auth/session',
      '/api/parcours/longue/trace.json',
      '/admin',
      '/admin/dossiers/12',
      '/volontaires',
      '/volontaires/scan',
      '/bientot',
    ]) {
      const reponse = appeler(chemin);
      expect(reponse.headers.get('x-middleware-next'), chemin).toBe('1');
      expect(reecritVers(reponse), chemin).toBeNull();
    }
  });
});

describe('proxy — matcher', () => {
  const [source] = config.matcher;
  // Next ancre le motif sur le chemin entier.
  const regle = new RegExp(`^${source}$`);

  it.each([
    ['/', true],
    ['/parcours', true],
    ['/bientot', true],
    ['/api/sante', true],
    ['/api/cron/echeances', true],
    ['/api/parcours/longue/trace.json', true],
    ['/admin/dossiers', true],
    ['/volontaires', true],
    ['/fr/region', true],
    ['/ar', true],
    ['/en/resultats', true],
    ['/_next/static/chunks/app.js', false],
    ['/_next/image', false],
    ['/charte/logos/aitaissi-logo.svg', false],
    ['/charte/fonts/inter-latin-400-normal.woff2', false],
    ['/icon.svg', false],
    ['/favicon.ico', false],
    ['/sw-coureur.js', false],
    ['/volontaires/manifest.webmanifest', false],
  ])('%s concerné : %s', (chemin, attendu) => {
    expect(regle.test(chemin)).toBe(attendu);
  });

  it('un préfixe de langue devant une zone d’exploitation reste dans le périmètre (404 par [lang])', () => {
    expect(regle.test('/ar/admin')).toBe(true);
    expect(reecritVers(proxy(requete('/ar/admin')))).toBeNull();
  });

  it('une page dont le nom commence comme une zone exclue reste couverte', () => {
    expect(regle.test('/administration')).toBe(true);
    expect(regle.test('/apiary')).toBe(true);
  });
});
