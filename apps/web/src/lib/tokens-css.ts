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
 * Écriture latine berbère (story 13.10, amazigh) : lettres absentes du
 * sous-ensemble `latin`. Identique à TAMAZIGHT_UNICODES de
 * scripts/sous-ensemble-polices.sh, découpée pour que les plages ne se
 * chevauchent pas.
 *
 * Barlow Condensed n'a que č Č ǧ (fichier `latin-ext` élagué) ; ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ
 * Ɛ Ɣ Ḍ Ṭ Ẓ Ṛ Ṣ Ḥ Ǧ n'existent pas dans cette police : Inter les fournit, déclaré
 * sous le nom « Barlow Condensed » (même graisse, 800 → Inter 700) pour que la
 * pile des titres ne change pas. Inter les porte toutes.
 */
export const TAMAZIGHT_BARLOW_RANGE = 'U+010C-010D,U+01E7';
export const TAMAZIGHT_BORROWED_RANGE =
  'U+01E6,U+0190,U+0194,U+025B,U+0263,U+1E0C-1E0D,U+1E24-1E25,U+1E5A-1E5B,U+1E62-1E63,U+1E6C-1E6D,U+1E92-1E93';
export const TAMAZIGHT_INTER_RANGE = `U+010C-010D,U+01E7,${TAMAZIGHT_BORROWED_RANGE}`;

const SITE_TAMAZIGHT_FONT_FILES = [
  { family: 'Barlow Condensed', weight: '500', file: 'barlow-condensed-latin-ext-500-normal.woff2', range: TAMAZIGHT_BARLOW_RANGE },
  { family: 'Barlow Condensed', weight: '600', file: 'barlow-condensed-latin-ext-600-normal.woff2', range: TAMAZIGHT_BARLOW_RANGE },
  { family: 'Barlow Condensed', weight: '700', file: 'barlow-condensed-latin-ext-700-normal.woff2', range: TAMAZIGHT_BARLOW_RANGE },
  { family: 'Barlow Condensed', weight: '800', file: 'barlow-condensed-latin-ext-800-normal.woff2', range: TAMAZIGHT_BARLOW_RANGE },
  { family: 'Barlow Condensed', weight: '500', file: 'inter-latin-ext-500-normal.woff2', range: TAMAZIGHT_BORROWED_RANGE },
  { family: 'Barlow Condensed', weight: '600', file: 'inter-latin-ext-600-normal.woff2', range: TAMAZIGHT_BORROWED_RANGE },
  { family: 'Barlow Condensed', weight: '700', file: 'inter-latin-ext-700-normal.woff2', range: TAMAZIGHT_BORROWED_RANGE },
  { family: 'Barlow Condensed', weight: '800', file: 'inter-latin-ext-700-normal.woff2', range: TAMAZIGHT_BORROWED_RANGE },
  { family: 'Inter', weight: '400', file: 'inter-latin-ext-400-normal.woff2', range: TAMAZIGHT_INTER_RANGE },
  { family: 'Inter', weight: '500', file: 'inter-latin-ext-500-normal.woff2', range: TAMAZIGHT_INTER_RANGE },
  { family: 'Inter', weight: '600', file: 'inter-latin-ext-600-normal.woff2', range: TAMAZIGHT_INTER_RANGE },
  { family: 'Inter', weight: '700', file: 'inter-latin-ext-700-normal.woff2', range: TAMAZIGHT_INTER_RANGE },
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

/**
 * Plage de caractères du fichier arabe (story 13.3.4) : espaces, lettres arabes
 * de base, voyelles brèves, tatweel, ponctuation arabe et liants. Identique à
 * ARABE_UNICODES de scripts/sous-ensemble-polices.sh. Les espaces y sont : sans
 * eux, chaque espace d'un texte arabe en gras tirait Inter 600 ou 700 (20 Ko
 * chacune) en plus de Plex Arabic. Le reste (chiffres, ponctuation latine,
 * chiffres arabo-indiens, lettres persanes ou ourdoues) n'est pas dans le
 * fichier et retombe sur la pile (Inter Companion, Arial, système).
 */
export const ARABIC_UNICODE_RANGE =
  'U+0020,U+00A0,U+0621-064A,U+064B-0652,U+0640,U+060C,U+061B,U+061F,U+200C-200F';

/**
 * « Inter Companion » : l'Inter de la pile arabe, à la place d'« Inter ».
 * - 400 et 500 : les fichiers d'Inter, sans `unicode-range` (même octets, même
 *   téléchargement partagé que sur le reste du site).
 * - 600 et 700 : sous-ensembles ne portant que les chiffres et la ponctuation de
 *   base (6 Ko chacun au lieu de 21), identiques à CHIFFRES_UNICODES de
 *   scripts/sous-ensemble-polices.sh. Les nombres d'un texte arabe en gras
 *   (dates, durées, distances, téléphone) tiraient jusque-là Inter 600 et 700 en
 *   entier. Les lettres latines en gras (« GPX ») et les rares caractères
 *   qu'Inter n'a pas (espace fine U+202F, ▼) retombent sur « Inter Fallback »
 *   (Arial) : « Inter » complète, sans `unicode-range`, serait téléchargée dès
 *   le premier de ces caractères.
 */
export const DIGITS_UNICODE_RANGE = 'U+0021-0040,U+00B7,U+00D7,U+2013-2014,U+2026,U+2212';

const SITE_COMPANION_FONT_FILES = [
  { weight: '400', file: 'inter-latin-400-normal.woff2', range: null },
  { weight: '500', file: 'inter-latin-500-normal.woff2', range: null },
  { weight: '600', file: 'inter-latin-chiffres-600-normal.woff2', range: DIGITS_UNICODE_RANGE },
  { weight: '700', file: 'inter-latin-chiffres-700-normal.woff2', range: DIGITS_UNICODE_RANGE },
] as const;

/** Pile arabe : Plex Arabic pour l'arabe, Inter Companion pour le latin et les chiffres. */
const ARABIC_FONT_STACK =
  '"IBM Plex Sans Arabic", "Inter Companion", "Inter Fallback", system-ui, -apple-system, "Segoe UI", sans-serif';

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
  const tamazight = SITE_TAMAZIGHT_FONT_FILES.map(
    ({ family, weight, file, range }) =>
      `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${SITE_FONT_BASE}${file}') format('woff2');unicode-range:${range}}`,
  );
  const arabic = SITE_ARABIC_FONT_FILES.map(
    ({ family, weight, file }) =>
      `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${SITE_FONT_BASE}${file}') format('woff2');unicode-range:${ARABIC_UNICODE_RANGE}}`,
  );
  const companion = SITE_COMPANION_FONT_FILES.map(
    ({ weight, file, range }) =>
      `@font-face{font-family:'Inter Companion';font-weight:${weight};font-style:normal;font-display:swap;src:url('${SITE_FONT_BASE}${file}') format('woff2')${range === null ? '' : `;unicode-range:${range}`}}`,
  );
  const fallbacks = SITE_FONT_FALLBACKS.map(
    ({ family, src, ascentOverride, descentOverride, lineGapOverride, sizeAdjust }) =>
      `@font-face{font-family:'${family}';font-style:normal;font-weight:100 900;src:${src};ascent-override:${ascentOverride};descent-override:${descentOverride};line-gap-override:${lineGapOverride};size-adjust:${sizeAdjust}}`,
  );
  return [...faces, ...tamazight, ...arabic, ...companion, ...fallbacks].join('\n');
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
