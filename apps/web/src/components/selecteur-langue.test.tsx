import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const navigationMock = vi.hoisted(() => ({ pathname: '/' as string | null }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
}));

import { NOMS_COURTS_LANGUES, type Langue } from '@azzel/shared';

import { SelecteurLangue } from './selecteur-langue';

function rendre(
  langue: Langue = 'fr',
  langues: readonly Langue[] = ['fr', 'ar', 'en', 'ta'],
): string {
  return renderToStaticMarkup(
    <SelecteurLangue langue={langue} langues={langues} libelle="Langue" />,
  );
}

/** Partie hors repli <noscript> : ce que voit un navigateur avec JavaScript. */
function avecScript(html: string): string {
  return html.replace(/<noscript>.*<\/noscript>/s, '');
}

describe('SelecteurLangue', () => {
  beforeEach(() => {
    navigationMock.pathname = '/';
  });

  it('un <select> dont le nom accessible est le libellé', () => {
    const html = avecScript(rendre());
    expect(html).toMatch(/<select[^>]*class="selecteur-langue__select"[^>]*aria-label="Langue"/);
    expect((html.match(/<select/g) ?? []).length).toBe(1);
    expect(html).not.toContain('<a ');
  });

  it('une option par langue active, nommée dans sa propre langue, avec son lang', () => {
    const html = avecScript(rendre());
    expect(html).toContain('<option value="fr" lang="fr"');
    expect(html).toContain('<option value="ar" lang="ar"');
    expect(html).toContain('<option value="en" lang="en"');
    expect(html).toMatch(/<option value="fr"[^>]*>Français<\/option>/);
    expect(html).toMatch(/<option value="ar"[^>]*>العربية<\/option>/);
    expect(html).toMatch(/<option value="en"[^>]*>English<\/option>/);
  });

  it('amazigh : valeur ta, libellé « Tamaziɣt », attribut lang="kab"', () => {
    expect(avecScript(rendre())).toMatch(/<option value="ta" lang="kab"[^>]*>Tamaziɣt<\/option>/);
  });

  it('la langue courante est la seule sélectionnée', () => {
    for (const langue of ['fr', 'ar', 'en', 'ta'] as const) {
      const html = avecScript(rendre(langue));
      expect((html.match(/selected=""/g) ?? []).length).toBe(1);
      expect(html).toMatch(new RegExp(`<option value="${langue}"[^>]*selected=""`));
    }
  });

  it('n’affiche que les langues passées (langue inactive absente)', () => {
    const html = rendre('fr', ['fr', 'ar']);
    expect(html).not.toContain('English');
    expect(html).not.toContain('Tamaziɣt');
    expect(html).not.toContain('value="en"');
  });

  it('n’affiche plus les codes courts', () => {
    const html = rendre();
    for (const code of Object.values(NOMS_COURTS_LANGUES)) {
      expect(html).not.toContain(`>${code}<`);
    }
    expect(html).not.toContain('selecteur-langue__code');
    expect(html).not.toContain('selecteur-langue__nom');
  });
});

describe('SelecteurLangue — repli sans JavaScript (<noscript>)', () => {
  beforeEach(() => {
    navigationMock.pathname = '/';
  });

  const repli = (html: string) => html.match(/<noscript>(.*)<\/noscript>/s)?.[1] ?? '';

  it('liens vers la même page dans chaque langue, accueil : /, /ar, /en, /ta', () => {
    const html = repli(rendre());
    for (const href of ['/', '/ar', '/en', '/ta']) expect(html).toContain(`href="${href}"`);
    expect(html).toContain('<nav class="selecteur-langue__repli" aria-label="Langue">');
  });

  it('conserve la page courante : /ar/region → /region, /ar/region, /en/region, /ta/region', () => {
    navigationMock.pathname = '/ar/region';
    const html = repli(rendre('ar'));
    for (const href of ['/region', '/ar/region', '/en/region', '/ta/region']) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  it('page française sans préfixe : /resultats → /ar/resultats', () => {
    navigationMock.pathname = '/resultats';
    expect(repli(rendre())).toContain('href="/ar/resultats"');
  });

  it('lang et hrefLang = balise de la langue (kab pour ta), aria-current sur la seule langue active', () => {
    navigationMock.pathname = '/ar';
    const html = repli(rendre('ar'));
    expect(html).toMatch(/<a[^>]*href="\/ta"[^>]*lang="kab"[^>]*hrefLang="kab"[^>]*>Tamaziɣt<\/a>/);
    expect((html.match(/aria-current="true"/g) ?? []).length).toBe(1);
    expect(html).toMatch(/<a[^>]*aria-current="true"[^>]*>العربية<\/a>/);
  });
});
