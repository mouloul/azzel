import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { siteTokens, operationsTokens } from '@azzel/shared';

import { buildTokensCss } from './tokens-css';

describe('tokens-synchronises.css (fichier servi, story 2.3)', () => {
  it('est synchronisé avec buildTokensCss — sinon pnpm -F @azzel/web tokens:sync', () => {
    const chemin = fileURLToPath(
      new URL('../app/tokens-synchronises.css', import.meta.url),
    );
    const fichier = readFileSync(chemin, 'utf8');
    const attendu = `/* FICHIER GÉNÉRÉ — ne pas éditer à la main.
 * Source : packages/shared (siteTokens/operationsTokens) via src/lib/tokens-css.ts.
 * Régénérer : pnpm -F @azzel/web tokens:sync (aussi exécuté avant chaque build).
 */

${buildTokensCss()}
`;
    expect(fichier).toBe(attendu);
  });
});

describe('buildTokensCss', () => {
  const css = buildTokensCss();
  const [rootBlock, darkBlock] = css.split('[data-theme="dark"]');

  it('auto-héberge les polices charte sans CDN', () => {
    expect(css).toContain(
      "src:url('/charte/fonts/barlow-condensed-latin-700-normal.woff2') format('woff2')",
    );
    expect(css).toContain(
      "src:url('/charte/fonts/inter-latin-400-normal.woff2') format('woff2')",
    );
    expect(css.match(/@font-face/g)?.length).toBe(12);
    expect(css).not.toContain('fonts.googleapis');
    expect(css).toContain('font-display:swap');
  });

  it('déclare des fallbacks à métriques ajustées', () => {
    expect(css).toContain("font-family:'Inter Fallback';font-style:normal;font-weight:100 900;src:local('Arial')");
    expect(css).toContain('size-adjust:105.27%');
    expect(css).toContain("font-family:'Barlow Condensed Fallback'");
    expect(css).toContain('size-adjust:97.72%');
  });

  it('émet les variables natives de la charte verbatim dans :root', () => {
    expect(rootBlock).toContain(`--forest: ${siteTokens.colors.forest};`);
    expect(rootBlock).toContain(`--ochre: ${siteTokens.colors.ochre};`);
    expect(rootBlock).toContain(
      `--surface: ${siteTokens.themes.light.surface};`,
    );
    expect(rootBlock).toContain(
      `--surface-raised: ${siteTokens.themes.light['surface-raised']};`,
    );
    expect(rootBlock).toContain(`--space-24: ${siteTokens.spacing['24']};`);
    expect(rootBlock).toContain(`--radius-md: ${siteTokens.radius.md};`);
    expect(rootBlock).toContain(`--shadow-card: ${siteTokens.shadow.card};`);
    expect(rootBlock).toContain(
      `--container-max: ${siteTokens.layout['container-max']};`,
    );
    expect(rootBlock).toContain(
      `--font-display: ${siteTokens.typography.display};`,
    );
  });

  it('remappe les --az-* sur les valeurs charte', () => {
    expect(rootBlock).toContain('--az-bg: var(--surface);');
    expect(rootBlock).toContain('--az-surface: var(--surface-raised);');
    expect(rootBlock).toContain('--az-texte: var(--ink);');
    expect(rootBlock).toContain('--az-texte-2: var(--ink-muted);');
    expect(rootBlock).toContain('--az-action: var(--action);');
    expect(rootBlock).toContain('--az-action-hover: var(--action-hover);');
    expect(rootBlock).toContain('--az-action-texte: var(--on-action);');
    expect(rootBlock).toContain('--az-filet: var(--line);');
    expect(rootBlock).toContain('--az-focus: var(--focus);');
  });

  it('émet le bloc sombre charte verbatim', () => {
    expect(darkBlock).toContain('color-scheme: dark;');
    expect(darkBlock).toContain(
      `--surface: ${siteTokens.themes.dark.surface};`,
    );
    expect(darkBlock).toContain(`--action: ${siteTokens.themes.dark.action};`);
    expect(darkBlock).toContain(
      `--on-action: ${siteTokens.themes.dark['on-action']};`,
    );
  });

  it('conserve les couleurs opérationnelles (jour J) en clair et sombre', () => {
    expect(rootBlock).toContain('--az-danger:');
    expect(rootBlock).toContain('--az-succes:');
    expect(rootBlock).toContain('--az-sync-attente:');
    expect(darkBlock).toContain('--az-danger:');
    expect(darkBlock).toContain('--az-sync-envoye:');
  });

  it('expose les paires sombres opérationnelles en variables distinctes, hors thème (story 9.1)', () => {
    // Chaque rôle *-sombre devient --az-<rôle>-sombre dans :root, utilisable
    // par une surface toujours sombre quel que soit le thème global.
    for (const [role, valeur] of Object.entries(operationsTokens.colors)) {
      if (!role.endsWith('-sombre')) continue;
      expect(rootBlock).toContain(`--az-${role}: ${valeur};`);
    }
    // Invariants de thème : jamais redéfinies sous [data-theme="dark"].
    expect(darkBlock).not.toContain('--az-succes-sombre:');
    expect(darkBlock).not.toContain('--az-texte-sombre:');
  });

  it('émet les rayons opérationnels (--az-rayon-*) pour cartes 14–20 px (story 9.1)', () => {
    expect(rootBlock).toContain(`--az-rayon-md: ${operationsTokens.rounded.md};`);
    expect(rootBlock).toContain(`--az-rayon-sm: ${operationsTokens.rounded.sm};`);
    expect(rootBlock).toContain(`--az-rayon-lg: ${operationsTokens.rounded.lg};`);
    expect(rootBlock).toContain(`--az-rayon-full: ${operationsTokens.rounded.full};`);
  });

  it('émet la palette poster du trailer en :root, invariante de thème (story 9.1)', () => {
    expect(rootBlock).toContain(`--forest-800: ${siteTokens.colors['forest-800']};`);
    expect(rootBlock).toContain(`--vert-altitude: ${siteTokens.colors['vert-altitude']};`);
    expect(darkBlock).not.toContain('--forest-800:');
    expect(darkBlock).not.toContain('--vert-altitude:');
  });

  it('émet les variables typographie, rayon et espacement représentatives', () => {
    expect(rootBlock).toContain('--az-font-display: var(--font-display);');
    expect(rootBlock).toContain('--az-font-body: var(--font-body);');
    expect(rootBlock).toContain('--az-font-meta: var(--font-body);');
    expect(rootBlock).toContain('--az-radius-sm: var(--radius-sm);');
    expect(rootBlock).toContain('--az-space-gutter:');
  });

  it('émet la typo dossard (story 4.1) — numéro 74 px de l’e-dossard', () => {
    expect(rootBlock).toContain('--az-font-dossard: var(--font-display);');
    expect(rootBlock).toContain(`--az-font-size-dossard: ${operationsTokens.typography.dossard.fontSize};`);
    expect(rootBlock).toContain(
      `--az-font-weight-dossard: ${operationsTokens.typography.dossard.fontWeight};`,
    );
    expect(rootBlock).toContain(
      `--az-line-height-dossard: ${operationsTokens.typography.dossard.lineHeight};`,
    );
  });

  it('émet les styles eyebrow et bouton depuis siteTokens', () => {
    expect(rootBlock).toContain(
      `--az-font-size-eyebrow: ${siteTokens.styles.eyebrow.fontSize};`,
    );
    expect(rootBlock).toContain(
      `--az-letter-spacing-eyebrow: ${siteTokens.styles.eyebrow.letterSpacing};`,
    );
    expect(rootBlock).toContain(
      `--az-font-weight-btn: ${siteTokens.styles.btn.fontWeight};`,
    );
  });

  it('ne met pas les tailles/graisses de boutons et eyebrows en dur ailleurs', () => {
    expect(rootBlock).not.toContain('font-size: 14px;');
    expect(rootBlock).not.toContain('font-size: 17px;');
  });

  it('n’émet pas de variables mortes (--bp-*, letter-spacing surtitre)', () => {
    expect(rootBlock).not.toContain('--bp-sm:');
    expect(rootBlock).not.toContain('--bp-md:');
    expect(rootBlock).not.toContain('--bp-lg:');
    expect(rootBlock).not.toContain('--az-letter-spacing-surtitre:');
  });
});

describe('typographie arabe (story 13.2)', () => {
  const css = buildTokensCss();

  it('déclare Plex Arabic 400 et 700 en local, avec unicode-range arabe et swap', () => {
    for (const poids of ['400', '700']) {
      expect(css).toContain(
        `@font-face{font-family:'IBM Plex Sans Arabic';font-weight:${poids};font-style:normal;font-display:swap;src:url('/charte/fonts/ibm-plex-sans-arabic-arabic-${poids}-normal.woff2') format('woff2');unicode-range:U+0600-06FF`,
      );
    }
    expect(css.match(/font-family:'IBM Plex Sans Arabic'/g)?.length).toBe(2);
  });

  it('ne bascule les familles que sous html[lang=\'ar\'], jamais sous :lang(ar)', () => {
    const bloc = css.slice(css.indexOf("html[lang='ar'] {"));
    expect(bloc).toContain('--font-display: "IBM Plex Sans Arabic", Inter,');
    expect(bloc).toContain('--font-body: "IBM Plex Sans Arabic", Inter,');
    expect(bloc).not.toContain('Barlow');
    expect(css).not.toContain(':lang(ar)');
    // Aucune pile arabe hors du bloc html[lang='ar'] : le français ne la référence pas.
    const avant = css.slice(0, css.indexOf("html[lang='ar'] {"));
    expect(avant).not.toMatch(/font-family:[^;}]*IBM Plex Sans Arabic[^;}]*;(?!font-weight)/);
    expect(avant).not.toMatch(/--font-(display|body):[^;]*IBM Plex/);
  });

  it('remet letter-spacing et text-transform à zéro partout, interligne relevé', () => {
    const bloc = css.slice(css.indexOf("html[lang='ar'] {"));
    expect(bloc).toMatch(
      /html\[lang='ar'\] \*,[\s\S]*letter-spacing: 0 !important;\s*text-transform: none !important;/,
    );
    expect(bloc).toMatch(/--az-line-height-body: 1\.9;/);
    expect(bloc).toMatch(
      /:where\(html\[lang='ar'\]\) :where\(p, li, dd, blockquote, figcaption\) \{\s*line-height: 1\.85;/,
    );
  });
});
