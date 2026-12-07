import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const navigationMock = vi.hoisted(() => ({ pathname: '/' as string | null }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
}));

import { dictionnaire } from '@azzel/shared';

import { NavVitrine, rubriqueCourante } from './nav-vitrine';

function rendre(langue: 'fr' | 'ar' | 'en' = 'fr'): string {
  return renderToStaticMarkup(
    <NavVitrine
      className="header-nav"
      label="La course"
      langue={langue}
      libelles={dictionnaire(langue).coquille.liens}
    />,
  );
}

describe('rubriqueCourante', () => {
  it('vraie sur la page et ses sous-pages, fausse ailleurs', () => {
    expect(rubriqueCourante('/parcours', '/parcours')).toBe(true);
    expect(rubriqueCourante('/parcours/longue', '/parcours')).toBe(true);
    expect(rubriqueCourante('/parcoursx', '/parcours')).toBe(false);
    expect(rubriqueCourante('/', '/parcours')).toBe(false);
    expect(rubriqueCourante(null, '/parcours')).toBe(false);
  });
});

describe('NavVitrine — indicateur de rubrique courante (retour comité 2027)', () => {
  beforeEach(() => {
    navigationMock.pathname = '/';
  });

  it('accueil : aucun lien marqué courant', () => {
    expect(rendre()).not.toContain('aria-current');
  });

  it('/parcours : seul le lien Parcours porte aria-current="page"', () => {
    navigationMock.pathname = '/parcours';
    const html = rendre();
    expect((html.match(/aria-current="page"/g) ?? []).length).toBe(1);
    expect(html).toContain('aria-current="page" href="/parcours"');
  });

  it('/region : le lien La région est courant', () => {
    navigationMock.pathname = '/region';
    expect(rendre()).toContain('aria-current="page" href="/region"');
  });
});

describe('NavVitrine — langue (story 13.1)', () => {
  beforeEach(() => {
    navigationMock.pathname = '/ar/parcours';
  });

  it('sans prop langue : français, href sans préfixe (rendu historique)', () => {
    navigationMock.pathname = '/';
    const html = rendre();
    expect(html).toContain('href="/parcours"');
    expect(html).toContain('>La région</a>');
  });

  it('ar : libellés du dictionnaire arabe, href préfixés', () => {
    const html = rendre('ar');
    for (const href of ['/ar/parcours', '/ar/region', '/ar/retour-en-images', '/ar/resultats']) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).toContain('>المنطقة</a>');
    expect(html).not.toContain('La région');
  });

  it('ar : le préfixe est retiré avant la comparaison de rubrique', () => {
    const html = rendre('ar');
    expect((html.match(/aria-current="page"/g) ?? []).length).toBe(1);
    expect(html).toContain('aria-current="page" href="/ar/parcours"');
  });

  it('en : libellés anglais, rubrique courante sur une sous-page', () => {
    navigationMock.pathname = '/en/resultats/live';
    const html = rendre('en');
    expect(html).toContain('>Results</a>');
    expect(html).toContain('aria-current="page" href="/en/resultats"');
  });

  it('/ar (accueil arabe) : aucun lien courant', () => {
    navigationMock.pathname = '/ar';
    expect(rendre('ar')).not.toContain('aria-current');
  });
});
