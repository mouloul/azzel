import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { config, proxy } from './proxy';

function appeler(chemin: string) {
  return proxy(new NextRequest(`http://localhost:3000${chemin}`));
}

function reecritVers(reponse: Response): string | null {
  return reponse.headers.get('x-middleware-rewrite');
}

/** Teste le matcher littéral comme Next le compile : regex ancrée sur le chemin. */
function dansLePerimetre(chemin: string): boolean {
  const motif = config.matcher[0] as string;
  return new RegExp(`^${motif}$`).test(chemin);
}

describe('proxy — langues', () => {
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
});

describe('proxy — matcher', () => {
  it('couvre les pages publiques et coureur, préfixées ou non', () => {
    for (const chemin of ['/', '/parcours', '/espace-coureur/e-dossard', '/fr/region', '/ar', '/en/resultats']) {
      expect(dansLePerimetre(chemin), chemin).toBe(true);
    }
  });

  it('exclut api, admin, volontaires et les internes Next', () => {
    for (const chemin of [
      '/api/auth/session',
      '/admin',
      '/admin/dossiers/12',
      '/volontaires',
      '/volontaires/scan',
      '/_next/static/chunks/a.js',
    ]) {
      expect(dansLePerimetre(chemin), chemin).toBe(false);
    }
  });

  it('exclut les fichiers à extension (statiques, service workers, manifestes)', () => {
    for (const chemin of [
      '/sw-coureur.js',
      '/icon.svg',
      '/charte/fonts/inter-latin-400-normal.woff2',
      '/volontaires/manifest.webmanifest',
      '/favicon.ico',
    ]) {
      expect(dansLePerimetre(chemin), chemin).toBe(false);
    }
  });

  it('un préfixe de langue devant une zone d’exploitation reste dans le périmètre (404 par [lang])', () => {
    expect(dansLePerimetre('/ar/admin')).toBe(true);
    expect(reecritVers(appeler('/ar/admin'))).toBeNull();
  });

  it('une page dont le nom commence comme une zone exclue reste couverte', () => {
    expect(dansLePerimetre('/administration')).toBe(true);
    expect(dansLePerimetre('/apiary')).toBe(true);
  });
});
