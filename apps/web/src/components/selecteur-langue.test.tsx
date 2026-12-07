import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const navigationMock = vi.hoisted(() => ({ pathname: '/' as string | null }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
}));

import { NOMS_COURTS_LANGUES, NOMS_LANGUES, type Langue } from '@azzel/shared';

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
    expect(html).toMatch(/<a[^>]*lang="fr"[^>]*><span class="selecteur-langue__nom">Français<\/span>/);
    expect(html).toMatch(/<a[^>]*lang="ar"[^>]*><span class="selecteur-langue__nom">العربية<\/span>/);
    expect(html).toMatch(/<a[^>]*lang="en"[^>]*><span class="selecteur-langue__nom">English<\/span>/);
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
    expect(html).toMatch(
      /<a[^>]*aria-current="true"[^>]*><span class="selecteur-langue__nom">العربية<\/span>/,
    );
  });

  it('n’affiche que les langues passées (langue inactive absente)', () => {
    const html = rendre('fr', ['fr', 'ar']);
    expect(html).not.toContain('English');
    expect(html).not.toContain('href="/en"');
  });

  it('aria-label = nom complet de la langue, sur chaque lien', () => {
    const html = rendre();
    expect(html).toMatch(/<a[^>]*lang="fr"[^>]*aria-label="Français"/);
    expect(html).toMatch(/<a[^>]*lang="ar"[^>]*aria-label="العربية"/);
    expect(html).toMatch(/<a[^>]*lang="en"[^>]*aria-label="English"/);
  });

  it('rend le code court, masqué aux technologies d’assistance, à côté du nom', () => {
    const html = rendre();
    for (const code of ['FR', 'ع', 'EN']) {
      expect(html).toContain(`<span class="selecteur-langue__code" aria-hidden="true">${code}</span>`);
    }
    expect((html.match(/selecteur-langue__code/g) ?? []).length).toBe(3);
    expect((html.match(/selecteur-langue__nom/g) ?? []).length).toBe(3);
  });

  it('les codes viennent de NOMS_COURTS_LANGUES, le nom accessible de NOMS_LANGUES', () => {
    const html = rendre('fr', ['fr', 'en']);
    expect(html).toContain(`aria-hidden="true">${NOMS_COURTS_LANGUES.fr}</span>`);
    expect(html).toContain(`aria-label="${NOMS_LANGUES.en}"`);
    expect(html).not.toContain(NOMS_COURTS_LANGUES.ar);
  });
});
