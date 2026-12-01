import { operationsTokens, siteTokens } from '@azzel/shared';

const DARK_SUFFIX = '-sombre';

const SITE_FONT_BASE = '/charte/fonts/';

const SITE_FONT_FILES = [
  { family: 'Barlow Condensed', weight: '500', file: 'barlow-condensed-latin-500-normal.woff2' },
  { family: 'Barlow Condensed', weight: '600', file: 'barlow-condensed-latin-600-normal.woff2' },
  { family: 'Barlow Condensed', weight: '700', file: 'barlow-condensed-latin-700-normal.woff2' },
  { family: 'Barlow Condensed', weight: '800', file: 'barlow-condensed-latin-800-normal.woff2' },
  { family: 'Inter', weight: '400', file: 'inter-latin-400-normal.woff2' },
  { family: 'Inter', weight: '500', file: 'inter-latin-500-normal.woff2' },
  { family: 'Inter', weight: '600', file: 'inter-latin-600-normal.woff2' },
  { family: 'Inter', weight: '700', file: 'inter-latin-700-normal.woff2' },
] as const;

/**
 * IBM Plex Sans Arabic (story 13.2), sous-ensemble arabe. Déclarée pour toutes
 * les pages (un `@font-face` ne télécharge rien tant qu'aucune règle ne
 * demande la famille), mais seule `html[lang='ar']` la met dans sa pile : une
 * page française n'en télécharge jamais un octet, même quand le sélecteur y
 * affiche « العربية ». Ne jamais basculer sur `:lang(ar)`, qui s'applique aussi
 * au libellé du sélecteur sur une page française.
 */
const SITE_ARABIC_FONT_FILES = [
  { family: 'IBM Plex Sans Arabic', weight: '400', file: 'ibm-plex-sans-arabic-arabic-400-normal.woff2' },
  { family: 'IBM Plex Sans Arabic', weight: '700', file: 'ibm-plex-sans-arabic-arabic-700-normal.woff2' },
] as const;

const ARABIC_UNICODE_RANGE =
  'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+102E0-102FB,U+10E60-10E7E,U+10EC2-10EC4,U+10EFC-10EFF,U+1EE00-1EE03,U+1EE05-1EE1F,U+1EE21-1EE22,U+1EE24,U+1EE27,U+1EE29-1EE32,U+1EE34-1EE37,U+1EE39,U+1EE3B,U+1EE42,U+1EE47,U+1EE49,U+1EE4B,U+1EE4D-1EE4F,U+1EE51-1EE52,U+1EE54,U+1EE57,U+1EE59,U+1EE5B,U+1EE5D,U+1EE5F,U+1EE61-1EE62,U+1EE64,U+1EE67-1EE6A,U+1EE6C-1EE72,U+1EE74-1EE77,U+1EE79-1EE7C,U+1EE7E,U+1EE80-1EE89,U+1EE8B-1EE9B,U+1EEA1-1EEA3,U+1EEA5-1EEA9,U+1EEAB-1EEBB,U+1EEF0-1EEF1';

/** Pile arabe : Plex Arabic pour l'arabe, Inter pour le latin et les chiffres. */
const ARABIC_FONT_STACK =
  '"IBM Plex Sans Arabic", Inter, "Inter Fallback", system-ui, -apple-system, "Segoe UI", sans-serif';

const SITE_FONT_FALLBACKS = [
  {
    family: 'Inter Fallback',
    src: "local('Arial')",
    ascentOverride: '96.88%',
    descentOverride: '24.12%',
    lineGapOverride: '0%',
    sizeAdjust: '105.27%',
  },
  {
    family: 'Barlow Condensed Fallback',
    src: "local('Arial Narrow')",
    ascentOverride: '100%',
    descentOverride: '20%',
    lineGapOverride: '0%',
    sizeAdjust: '97.72%',
  },
] as const;

const REMAPPED_OPERATIONS_ROLES = new Set([
  'bg',
  'surface',
  'texte',
  'texte-2',
  'action',
  'action-texte',
]);

const AZ_TYPOGRAPHY_ROLES = new Set([
  'display',
  'display-sm',
  'surtitre',
  'body-lg',
  'body',
  'meta',
  'meta-lg',
  // Story 4.1 — numéro 74 px de l'e-dossard (carte sombre coureur).
  'dossard',
]);

const AZ_REMAP: Record<string, string> = {
  'az-bg': 'var(--surface)',
  'az-surface': 'var(--surface-raised)',
  'az-texte': 'var(--ink)',
  'az-texte-2': 'var(--ink-muted)',
  'az-action': 'var(--action)',
  'az-action-hover': 'var(--action-hover)',
  'az-action-texte': 'var(--on-action)',
  'az-filet': 'var(--line)',
  'az-filet-controle': 'var(--line-strong)',
  'az-focus': 'var(--focus)',
};

const SITE_LAYOUT_EMITTED = new Set(['container-max', 'text-max', 'header-height']);

function fontFaceDeclarations(): string {
  const faces = SITE_FONT_FILES.map(
    ({ family, weight, file }) =>
      `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${SITE_FONT_BASE}${file}') format('woff2')}`,
  );
  const arabic = SITE_ARABIC_FONT_FILES.map(
    ({ family, weight, file }) =>
      `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${SITE_FONT_BASE}${file}') format('woff2');unicode-range:${ARABIC_UNICODE_RANGE}}`,
  );
  const fallbacks = SITE_FONT_FALLBACKS.map(
    ({ family, src, ascentOverride, descentOverride, lineGapOverride, sizeAdjust }) =>
      `@font-face{font-family:'${family}';font-style:normal;font-weight:100 900;src:${src};ascent-override:${ascentOverride};descent-override:${descentOverride};line-gap-override:${lineGapOverride};size-adjust:${sizeAdjust}}`,
  );
  return [...faces, ...arabic, ...fallbacks].join('\n');
}

function sitePaletteDeclarations(): string {
  return Object.entries(siteTokens.colors)
    .map(([role, value]) => `  --${role}: ${value};`)
    .join('\n');
}

function siteThemeDeclarations(theme: 'light' | 'dark'): string {
  return Object.entries(siteTokens.themes[theme])
    .map(([role, value]) => `  --${role}: ${value};`)
    .join('\n');
}

function siteStaticDeclarations(): string {
  return [
    ...Object.entries(siteTokens.spacing).map(([name, value]) => `  --space-${name}: ${value};`),
    ...Object.entries(siteTokens.radius).map(([name, value]) => `  --radius-${name}: ${value};`),
    ...Object.entries(siteTokens.shadow).map(([name, value]) => `  --shadow-${name}: ${value};`),
    ...Object.entries(siteTokens.layout)
      .filter(([name]) => SITE_LAYOUT_EMITTED.has(name))
      .map(([name, value]) => `  --${name}: ${value};`),
    `  --font-display: ${siteTokens.typography.display};`,
    `  --font-body: ${siteTokens.typography.body};`,
  ].join('\n');
}

function siteStyleDeclarations(): string {
  return Object.entries(siteTokens.styles)
    .flatMap(([name, style]) => [
      `  --az-font-size-${name}: ${style.fontSize};`,
      `  --az-font-weight-${name}: ${style.fontWeight};`,
      `  --az-letter-spacing-${name}: ${style.letterSpacing};`,
    ])
    .join('\n');
}

function azRemapDeclarations(): string {
  return Object.entries(AZ_REMAP)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join('\n');
}

function isOperationsRole(role: string): boolean {
  return !REMAPPED_OPERATIONS_ROLES.has(role);
}

function operationsLightDeclarations(): string {
  return Object.entries(operationsTokens.colors)
    .filter(([role]) => !role.endsWith(DARK_SUFFIX) && isOperationsRole(role))
    .map(([role, value]) => `  --az-${role}: ${value};`)
    .join('\n');
}

function operationsDarkDeclarations(): string {
  return Object.entries(operationsTokens.colors)
    .filter(([role]) => role.endsWith(DARK_SUFFIX) && isOperationsRole(role.slice(0, -DARK_SUFFIX.length)))
    .map(([role, value]) => `  --az-${role.slice(0, -DARK_SUFFIX.length)}: ${value};`)
    .join('\n');
}

/* Story 9.1 — paires sombres opérationnelles en variables DISTINCTES, émises
 * une seule fois dans :root : une surface toujours sombre (scanner plein
 * écran, e-dossard) lit --az-succes-sombre etc. et obtient la paire sombre
 * quel que soit le thème global, sans toucher aux --az-* qui suivent
 * [data-theme="dark"]. Noms distincts = zéro collision, zéro changement de
 * rendu pour les surfaces qui basculent avec le thème. */
function operationsDarkSurfaceDeclarations(): string {
  return Object.entries(operationsTokens.colors)
    .filter(([role]) => role.endsWith(DARK_SUFFIX))
    .map(([role, value]) => `  --az-${role}: ${value};`)
    .join('\n');
}

function typographyDeclarations(): string {
  return Object.entries(operationsTokens.typography)
    .filter(([name]) => AZ_TYPOGRAPHY_ROLES.has(name))
    .map(([name, token]) => {
      const family = ['display', 'display-sm', 'surtitre', 'dossard'].includes(name)
        ? 'var(--font-display)'
        : 'var(--font-body)';
      const lines = [
        `  --az-font-${name}: ${family};`,
        `  --az-font-size-${name}: ${token.fontSize};`,
        `  --az-font-weight-${name}: ${token.fontWeight};`,
      ];
      if ('lineHeight' in token) {
        lines.push(`  --az-line-height-${name}: ${token.lineHeight};`);
      }
      return lines.join('\n');
    })
    .join('\n');
}

function roundedDeclarations(): string {
  return [
    '  --az-radius: var(--radius-md);',
    '  --az-radius-sm: var(--radius-sm);',
    '  --az-radius-md: var(--radius-md);',
    '  --az-radius-lg: var(--radius-lg);',
    '  --az-radius-full: 9999px;',
  ].join('\n');
}

/* Story 9.1 — rayons opérationnels (8/16/24 px) en variables propres : les
 * --az-radius-* sont remappés sur les rayons charte vitrine (4/6/8 px), le
 * socle et les surfaces terrain ont besoin des rayons cartes 14–20 px. */
function rayonDeclarations(): string {
  return Object.entries(operationsTokens.rounded)
    .map(([name, value]) =>
      name === 'DEFAULT' ? `  --az-rayon: ${value};` : `  --az-rayon-${name}: ${value};`,
    )
    .join('\n');
}

function spacingDeclarations(): string {
  return Object.entries(operationsTokens.spacing)
    .map(([name, value]) => `  --az-space-${name}: ${value};`)
    .join('\n');
}

/**
 * Typographie arabe, portée par `html[lang='ar']` (jamais `:lang(ar)`).
 * - Familles de titre et de texte : Plex Arabic, Inter en repli pour le latin ;
 *   Barlow Condensed n'est plus référencée, donc jamais téléchargée.
 * - `letter-spacing: 0` et `text-transform: none` partout : l'espacement
 *   casse la liaison des lettres arabes et les capitales n'existent pas. Le
 *   `!important` est voulu : il doit battre toute règle de composant,
 *   quelle que soit sa spécificité (`.a .b`, `:hover`, pseudo-éléments).
 * - Interligne du texte courant relevé (les diacritiques et les hampes arabes
 *   sont plus hautes), par une règle de spécificité nulle : un défaut que les
 *   règles de composant (citation, nav, pastilles) gardent le droit de battre ; la frappe de 15 px minimum (NFR-11) n'est pas touchée.
 */
function arabicDeclarations(): string {
  return `html[lang='ar'] {
  --font-display: ${ARABIC_FONT_STACK};
  --font-body: ${ARABIC_FONT_STACK};
  --az-line-height-body: 1.9;
  --az-line-height-body-lg: 1.95;
}

html[lang='ar'] *,
html[lang='ar'] *::before,
html[lang='ar'] *::after {
  letter-spacing: 0 !important;
  text-transform: none !important;
}

/* Spécificité nulle : simple défaut, qui ne bat aucune règle de composant. */
:where(html[lang='ar']) :where(p, li, dd, blockquote, figcaption) {
  line-height: 1.85;
}`;
}

export function buildTokensCss(): string {
  return `${fontFaceDeclarations()}

:root {
  color-scheme: light;
${sitePaletteDeclarations()}
${siteThemeDeclarations('light')}
${siteStaticDeclarations()}
${siteStyleDeclarations()}
${azRemapDeclarations()}
${operationsLightDeclarations()}
${operationsDarkSurfaceDeclarations()}
${typographyDeclarations()}
${roundedDeclarations()}
${rayonDeclarations()}
${spacingDeclarations()}
}

[data-theme="dark"] {
  color-scheme: dark;
${siteThemeDeclarations('dark')}
${operationsDarkDeclarations()}
}

${arabicDeclarations()}
`;
}
