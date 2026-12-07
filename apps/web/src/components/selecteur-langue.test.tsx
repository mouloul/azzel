import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const navigationMock = vi.hoisted(() => ({ pathname: '/' as string | null }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
}));

import type { Langue } from '@azzel/shared';

import { SelecteurLangue } from './selecteur-langue';

function rendre(langue: Langue = 'fr', langues: readonly Langue[] = ['fr', 'ar', 'en']): string {
  return renderToStaticMarkup(
    <SelecteurLangue langue={langue} langues={langues} libelle="Langue" />,
  );
}

describe('SelecteurLangue', () => {
  beforeEach(() => {
    navigationMock.pathname = '/';
  });

  it('un lien par langue active, libellé dans sa propre langue, avec son lang', () => {
    const html = rendre();
    expect(html).toMatch(/<a[^>]*lang="fr"[^>]*>Français<\/a>/);
    expect(html).toMatch(/<a[^>]*lang="ar"[^>]*>العربية<\/a>/);
    expect(html).toMatch(/<a[^>]*lang="en"[^>]*>English<\/a>/);
    expect(html).toContain('<nav class="selecteur-langue" aria-label="Langue">');
  });

  it('accueil : liens vers /, /ar, /en', () => {
    const html = rendre();
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/ar"');
    expect(html).toContain('href="/en"');
  });

  it('conserve la page courante : /ar/region → /region, /ar/region, /en/region', () => {
    navigationMock.pathname = '/ar/region';
    const html = rendre('ar');
    expect(html).toContain('href="/region"');
    expect(html).toContain('href="/ar/region"');
    expect(html).toContain('href="/en/region"');
  });

  it('page française sans préfixe : /resultats → /ar/resultats', () => {
    navigationMock.pathname = '/resultats';
    expect(rendre()).toContain('href="/ar/resultats"');
  });

  it('aria-current sur la seule langue active', () => {
    navigationMock.pathname = '/ar';
    const html = rendre('ar');
    expect((html.match(/aria-current="true"/g) ?? []).length).toBe(1);
    expect(html).toMatch(/<a[^>]*aria-current="true"[^>]*>العربية<\/a>/);
  });

  it('n’affiche que les langues passées (langue inactive absente)', () => {
    const html = rendre('fr', ['fr', 'ar']);
    expect(html).not.toContain('English');
    expect(html).not.toContain('href="/en"');
  });
});
