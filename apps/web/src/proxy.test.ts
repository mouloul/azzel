import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isErrorEnvelope } from '@azzel/shared';

import { empreinteApercu } from '@/lib/portail-ouverture';

import { config, proxy } from './proxy';

const SECRET = 'a'.repeat(40);
const ENV_INITIAL = { ...process.env };

function requete(chemin: string, entetes: Record<string, string> = {}): NextRequest {
  return new NextRequest(`http://trail-ait-aissi.com${chemin}`, { headers: entetes });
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
    expect(proxy(requete('/parcours', cookieApercu())).headers.get('x-middleware-next')).toBe('1');
    expect(proxy(requete('/api/inscriptions', cookieApercu())).headers.get('x-middleware-next')).toBe('1');
  });

  it('heure atteinte : site normal ; /bientot → 307 vers /', () => {
    vi.setSystemTime(new Date('2026-12-15T07:00:00Z'));
    expect(proxy(requete('/parcours')).headers.get('x-middleware-next')).toBe('1');
    const r = proxy(requete('/bientot'));
    expect(r.status).toBe(307);
    expect(r.headers.get('location')).toBe('http://trail-ait-aissi.com/');
  });

  it('variable absente : aucun portail', () => {
    delete process.env.AZZEL_OUVERTURE;
    expect(proxy(requete('/parcours')).headers.get('x-middleware-next')).toBe('1');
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
    ['/_next/static/chunks/app.js', false],
    ['/_next/image', false],
    ['/charte/logos/aitaissi-logo.svg', false],
    ['/sw-coureur.js', false],
    ['/volontaires/manifest.webmanifest', false],
  ])('%s concerné : %s', (chemin, attendu) => {
    expect(regle.test(chemin)).toBe(attendu);
  });
});
