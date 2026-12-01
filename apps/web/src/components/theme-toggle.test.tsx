import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { dictionnaire } from '@azzel/shared';

import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle — libellés en props (13.3.1)', () => {
  it('fr : libellés historiques', () => {
    const html = renderToStaticMarkup(<ThemeToggle libelles={dictionnaire('fr').chrome.theme} />);
    expect(html).toContain('aria-label="Thème"');
    expect(html).toContain('>Thème clair</span>');
    expect(html).toContain('>Thème sombre</span>');
  });

  it('ar : libellés arabes, aucun texte français', () => {
    const libelles = dictionnaire('ar').chrome.theme;
    const html = renderToStaticMarkup(<ThemeToggle libelles={libelles} />);
    expect(html).toContain(`aria-label="${libelles.groupe}"`);
    expect(html).toContain(`>${libelles.clair}</span>`);
    expect(html).toContain(`>${libelles.sombre}</span>`);
    expect(html).not.toContain('Thème');
  });
});
