import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/ar/parcours',
}));

import { dictionnaire, type Langue } from '@azzel/shared';

import { MenuVitrine } from './menu-vitrine';

function rendre(langue: Langue): string {
  const c = dictionnaire(langue).coquille;
  return renderToStaticMarkup(
    <MenuVitrine
      langue={langue}
      label={c.navigationEntete}
      libelles={{ menuOuvrir: c.menuOuvrir, menuFermer: c.menuFermer }}
      liens={c.liens}
    />,
  );
}

describe('MenuVitrine — menu hamburger de l’en-tête mobile (demande PO du 07/12/2026)', () => {
  it('fermé au premier rendu : bouton nommé, aria-expanded=false, panneau masqué relié par aria-controls', () => {
    const html = rendre('fr');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-label="Ouvrir le menu"');
    const id = html.match(/aria-controls="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toMatch(new RegExp(`<div id="${id}" class="menu-vitrine__panneau" hidden=""`));
  });

  it('porte les quatre liens vitrine, localisés et rubrique courante marquée', () => {
    const html = rendre('ar');
    const liens = dictionnaire('ar').coquille.liens;
    for (const chemin of ['/ar/parcours', '/ar/region', '/ar/retour-en-images', '/ar/resultats']) {
      expect(html).toContain(`href="${chemin}"`);
    }
    expect(html).toContain(`<a aria-current="page" href="/ar/parcours">${liens.parcours}</a>`);
    expect(html).toContain(`aria-label="${dictionnaire('ar').coquille.menuOuvrir}"`);
    expect(html).not.toContain('Ouvrir le menu');
  });
});
