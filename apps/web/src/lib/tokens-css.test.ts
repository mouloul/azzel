import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { siteTokens, operationsTokens } from '@azzel/shared';

import {
  ARABIC_UNICODE_RANGE,
  buildTokensCss,
  DIGITS_UNICODE_RANGE,
  TAMAZIGHT_BARLOW_RANGE,
  TAMAZIGHT_BORROWED_RANGE,
  TAMAZIGHT_INTER_RANGE,
} from './tokens-css';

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
    expect(css.match(/@font-face/g)?.length).toBe(28);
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
        `@font-face{font-family:'IBM Plex Sans Arabic';font-weight:${poids};font-style:normal;font-display:swap;src:url('/charte/fonts/ibm-plex-sans-arabic-arabic-${poids}-normal.woff2') format('woff2');unicode-range:U+0020,U+00A0,U+0621-064A,U+064B-0652,U+0640,U+060C,U+061B,U+061F,U+200C-200F}`,
      );
    }
    expect(css.match(/font-family:'IBM Plex Sans Arabic'/g)?.length).toBe(2);
  });

  it('déclare Inter Companion : Inter 400/500 entières, 600/700 réduites aux chiffres', () => {
    const faces: [string, string, string][] = [
      ['400', 'inter-latin-400-normal', ''],
      ['500', 'inter-latin-500-normal', ''],
      ['600', 'inter-latin-chiffres-600-normal', `;unicode-range:${DIGITS_UNICODE_RANGE}`],
      ['700', 'inter-latin-chiffres-700-normal', `;unicode-range:${DIGITS_UNICODE_RANGE}`],
    ];
    for (const [poids, fichier, plage] of faces) {
      expect(css).toContain(
        `@font-face{font-family:'Inter Companion';font-weight:${poids};font-style:normal;font-display:swap;src:url('/charte/fonts/${fichier}.woff2') format('woff2')${plage}}`,
      );
    }
    expect(css.match(/font-family:'Inter Companion'/g)?.length).toBe(4);
  });

  it('la pile arabe n’appelle pas « Inter » entière, qui serait téléchargée à toute graisse', () => {
    const bloc = css.slice(css.indexOf("html[lang='ar'] {"));
    expect(bloc).not.toMatch(/--font-(display|body): [^;]*[ ,"]Inter,/);
  });

  it('ne bascule les familles que sous html[lang=\'ar\'], jamais sous :lang(ar)', () => {
    const bloc = css.slice(css.indexOf("html[lang='ar'] {"));
    expect(bloc).toContain('--font-display: "IBM Plex Sans Arabic", "Inter Companion", "Inter Fallback",');
    expect(bloc).toContain('--font-body: "IBM Plex Sans Arabic", "Inter Companion", "Inter Fallback",');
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

describe('plage de la police arabe (story 13.3.4)', () => {
  const racine = fileURLToPath(new URL('../../../../', import.meta.url));

  function points(plage: string): Set<number> {
    const ensemble = new Set<number>();
    for (const morceau of plage.replace(/U\+/g, '').split(',')) {
      const [debut, fin] = morceau.split('-');
      for (let c = parseInt(debut!, 16); c <= parseInt(fin ?? debut!, 16); c++) ensemble.add(c);
    }
    return ensemble;
  }

  it('égale à la liste ARABE_UNICODES du script d’élagage', () => {
    const script = readFileSync(`${racine}scripts/sous-ensemble-polices.sh`, 'utf8');
    const liste = /^ARABE_UNICODES='([^']+)'/m.exec(script)?.[1];
    expect(liste).toBe(ARABIC_UNICODE_RANGE);
  });

  it('égale, pour Inter Companion, la liste CHIFFRES_UNICODES du script d’élagage', () => {
    const script = readFileSync(`${racine}scripts/sous-ensemble-polices.sh`, 'utf8');
    const liste = /^CHIFFRES_UNICODES='([^']+)'/m.exec(script)?.[1];
    expect(liste).toBe(DIGITS_UNICODE_RANGE);
  });

  it('couvre tous les caractères arabes des textes arabes (dictionnaire et libellés de course)', () => {
    const plage = points(ARABIC_UNICODE_RANGE);
    const FAMILLE = [
      [0x0600, 0x06ff],
      [0x0750, 0x077f],
      [0xfb50, 0xfdff],
      [0xfe70, 0xfeff],
    ];
    const hors = new Set<string>();
    for (const fichier of [
      'packages/shared/src/dictionnaires/ar.ts',
      'packages/shared/src/libelles-course.ts',
    ]) {
      for (const caractere of readFileSync(`${racine}${fichier}`, 'utf8')) {
        const c = caractere.codePointAt(0)!;
        if (FAMILLE.some(([a, b]) => c >= a! && c <= b!) && !plage.has(c)) {
          hors.add(`U+${c.toString(16).toUpperCase().padStart(4, '0')}`);
        }
      }
    }
    expect([...hors]).toEqual([]);
  });
});

describe('polices — écriture latine berbère (13.10)', () => {
  const css = buildTokensCss();

  it('les plages latin-ext ne se chevauchent pas : Barlow a č Č ǧ, Inter fournit le reste sous le nom Barlow Condensed', () => {
    const barlow = css.match(/font-family:'Barlow Condensed';font-weight:700[^}]*barlow-condensed-latin-ext[^}]*unicode-range:([^}]*)\}/)?.[1];
    const emprunt = css.match(/font-family:'Barlow Condensed';font-weight:700[^}]*inter-latin-ext-700[^}]*unicode-range:([^}]*)\}/)?.[1];
    expect(barlow).toBe(TAMAZIGHT_BARLOW_RANGE);
    expect(emprunt).toBe(TAMAZIGHT_BORROWED_RANGE);
    expect(emprunt).not.toMatch(/U\+010C|U\+01E7/);
  });

  it('chaque fichier latin-ext déclaré existe et chaque lettre berbère est couverte par une plage', () => {
    for (const [, fichier] of css.matchAll(/url\('\/charte\/fonts\/([a-z0-9-]*latin-ext[a-z0-9-]*\.woff2)'\)/g)) {
      expect(existsSync(path.join(fileURLToPath(new URL('../../public/charte/fonts/', import.meta.url)), fichier!)), fichier).toBe(true);
    }
    const plages = TAMAZIGHT_INTER_RANGE.split(',').map((plage) => {
      const [debut, fin] = plage.replace('U+', '').split('-');
      return [parseInt(debut!, 16), parseInt(fin ?? debut!, 16)] as const;
    });
    for (const lettre of 'ɛɣḍṭẓṛṣḥčǧƐƔḌṬẒṚṢḤČǦ') {
      const point = lettre.codePointAt(0)!;
      expect(plages.some(([a, b]) => point >= a && point <= b), lettre).toBe(true);
    }
  });
});
