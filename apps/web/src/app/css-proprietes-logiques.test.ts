import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

/* Story 13.2 — garde-fou anti-propriétés physiques : les feuilles CSS des
 * surfaces publiques et coureur s'écrivent en propriétés logiques
 * (margin-inline-start, inset-inline-end, text-align: start, border-start-*-radius…),
 * jamais en gauche/droite. Sous /ar la page est en miroir (`dir="rtl"`) : une
 * déclaration physique resterait collée du mauvais côté.
 *
 * Interdits (commentaires retirés) : margin|padding|border-(left|right)[-…],
 * `left:` / `right:`, `text-align: left|right`, `float: left|right`,
 * border-(top|bottom)-(left|right)-radius, ainsi que les raccourcis à 4 valeurs
 * (margin, padding, inset, border-width|color|style, scroll-margin|padding)
 * dont la 2e et la 4e valeur (droite, gauche) diffèrent, et les border-radius
 * à 4 valeurs dissymétriques gauche/droite (1re ≠ 2e ou 4e ≠ 3e).
 *
 * Hors périmètre : app/admin/ et app/volontaires/ (en français, ltr, jamais
 * servis sous /ar) et le fichier généré tokens-synchronises.css.
 *
 * Exceptions : liste explicite avec raison et NOMBRE ÉPINGLÉ, comme
 * css-sans-litteraux.test.ts — une occurrence en plus ou en moins échoue. */

const RACINE_SRC = fileURLToPath(new URL('./..', import.meta.url));
const FICHIER_GENERE = 'app/tokens-synchronises.css';
const DOSSIERS_EXCLUS = ['app/admin/', 'app/volontaires/'];

type Exception = {
  fichier: string;
  /** Clé normalisée de l'occurrence (voir `occurrencesPhysiques`). */
  cle: string;
  nombre: number;
  raison: string;
};

const EXCEPTIONS: readonly Exception[] = [
  {
    fichier: 'app/dossier.css',
    cle: 'border-right',
    nombre: 1,
    raison:
      'chevron .tuto-canal__titre::after : un carré dont deux bordures (droite et basse) tournent de 45° pour former une flèche vers le bas. La rotation s’applique à la boîte, pas au sens de lecture : en logique (inline-end), la flèche pointerait de travers en RTL.',
  },
  {
    fichier: 'app/vitrine-textes.css',
    cle: 'left:',
    nombre: 2,
    raison:
      'piste des ravitaillements (.aa-ravitos__piste, dir="ltr") : échelle de distance, la borne est posée à left:var(--pos) puis recentrée par translateX(-50%). Un axe de distance reste de gauche à droite.',
  },
  {
    fichier: 'app/vitrine-textes.css',
    cle: 'right:',
    nombre: 1,
    raison: 'trait de la piste des ravitaillements (left:0; right:0) : même axe de distance, dir="ltr".',
  },
  {
    fichier: 'components/carte-maplibre.css',
    cle: 'border-right',
    nombre: 1,
    raison:
      'pointe de l’infobulle MapLibre ancrée à gauche (maplibregl-popup-anchor-left) : les classes d’ancrage de MapLibre sont physiques et la carte est en dir="ltr".',
  },
  {
    fichier: 'components/carte-maplibre.css',
    cle: 'border-left',
    nombre: 1,
    raison: 'pointe de l’infobulle MapLibre ancrée à droite (maplibregl-popup-anchor-right) : carte en dir="ltr".',
  },
  {
    fichier: 'components/carte-maplibre.css',
    cle: 'padding:4-valeurs',
    nombre: 1,
    raison:
      'infobulle MapLibre : 40 px de marge à droite pour le bouton de fermeture, posé en right:6px par la carte (dir="ltr") — la marge suit le bouton, pas le sens de la page.',
  },
  {
    fichier: 'components/carte-maplibre.css',
    cle: 'right:',
    nombre: 1,
    raison: 'bouton de fermeture de l’infobulle MapLibre : position imposée par la carte, qui reste en dir="ltr".',
  },
];

const INTERDITS: readonly RegExp[] = [
  /\b(?:margin|padding|border)-(?:left|right)\b/g,
  /\bborder-(?:top|bottom)-(?:left|right)-radius\b/g,
  /(?<![\w-])(?:left|right)\s*:/g,
  /\btext-align\s*:\s*(?:left|right)\b/g,
  /\bfloat\s*:\s*(?:left|right)\b/g,
];

const RACCOURCIS_4_VALEURS =
  /(?<![\w-])(margin|padding|inset|border-width|border-color|border-style|scroll-margin|scroll-padding|border-radius)\s*:\s*([^;}]+)/g;

/** Valeurs d'un raccourci, séparées aux espaces hors parenthèses
 * (`calc(1px + 2px)` et `var(--x, 1px 2px)` restent d'un bloc). */
function valeursDuRaccourci(valeur: string): string[] {
  const jetons: string[] = [];
  let profondeur = 0;
  let courant = '';
  for (const caractere of valeur.replace(/!important/i, '').trim()) {
    if (caractere === '(') profondeur += 1;
    if (caractere === ')') profondeur -= 1;
    if (/\s/.test(caractere) && profondeur === 0) {
      if (courant !== '') jetons.push(courant);
      courant = '';
    } else {
      courant += caractere;
    }
  }
  if (courant !== '') jetons.push(courant);
  return jetons;
}

/** Occurrences physiques d'une feuille, par clé normalisée : `margin-left`,
 * `border-right`, `left:`, `text-align:left`, `float:right`,
 * `padding:4-valeurs`, `border-radius:4-valeurs`… */
function occurrencesPhysiques(css: string): Map<string, number> {
  const sansCommentaires = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const compte = new Map<string, number>();
  for (const correspondance of sansCommentaires.matchAll(RACCOURCIS_4_VALEURS)) {
    const propriete = (correspondance[1] ?? '').toLowerCase();
    const valeur = correspondance[2] ?? '';
    if (valeur.includes('/')) continue;
    const [v1, v2, v3, v4, ...reste] = valeursDuRaccourci(valeur);
    if (v4 === undefined || reste.length > 0) continue;
    const dissymetrique = propriete === 'border-radius' ? v1 !== v2 || v4 !== v3 : v2 !== v4;
    if (dissymetrique) {
      const cle = `${propriete}:4-valeurs`;
      compte.set(cle, (compte.get(cle) ?? 0) + 1);
    }
  }
  for (const motif of INTERDITS) {
    for (const correspondance of sansCommentaires.matchAll(motif)) {
      const cle = correspondance[0].replace(/\s+/g, '').toLowerCase();
      compte.set(cle, (compte.get(cle) ?? 0) + 1);
    }
  }
  return compte;
}

function feuillesCss(racine: string): string[] {
  const fichiers: string[] = [];
  for (const entree of readdirSync(racine)) {
    const chemin = join(racine, entree);
    if (statSync(chemin).isDirectory()) {
      fichiers.push(...feuillesCss(chemin));
    } else if (entree.endsWith('.css')) {
      fichiers.push(chemin);
    }
  }
  return fichiers;
}

function parFichier(): Map<string, Map<string, number>> {
  const resultat = new Map<string, Map<string, number>>();
  for (const chemin of feuillesCss(RACINE_SRC)) {
    const relatif = relative(RACINE_SRC, chemin).split(sep).join('/');
    if (relatif === FICHIER_GENERE) continue;
    if (DOSSIERS_EXCLUS.some((dossier) => relatif.startsWith(dossier))) continue;
    const occurrences = occurrencesPhysiques(readFileSync(chemin, 'utf8'));
    if (occurrences.size > 0) resultat.set(relatif, occurrences);
  }
  return resultat;
}

describe('détection des propriétés physiques (story 13.2)', () => {
  it('reconnaît chaque famille interdite', () => {
    const css = `
      .a{margin-left:1px}.b{padding-right:2px}.c{border-left:1px solid red}
      .d{border-right-color:red}.e{left:0}.f{ right : 0 }.g{text-align: left}
      .h{float:right}.i{border-top-left-radius:4px}.j{border-bottom-right-radius:4px}
    `;
    const cles4 = [...occurrencesPhysiques(`
      .a{padding:0 0 0 8px}.b{margin:1px 2px 3px 4px}.c{inset:0 auto auto 0}
      .d{border-radius:0 8px 8px 0}.e{border-radius:8px 0 0 8px}
      .f{padding:var(--a) calc(1px + 2px) var(--a) 0 !important}
      .g{border-width:0 1px 0 0}
    `).keys()].sort();
    expect(cles4).toEqual([
      'border-radius:4-valeurs',
      'border-width:4-valeurs',
      'inset:4-valeurs',
      'margin:4-valeurs',
      'padding:4-valeurs',
    ]);
    const cles = [...occurrencesPhysiques(css).keys()].sort();
    expect(cles).toEqual(
      [
        'margin-left',
        'padding-right',
        'border-left',
        'border-right',
        'left:',
        'right:',
        'text-align:left',
        'float:right',
        'border-top-left-radius',
        'border-bottom-right-radius',
      ].sort(),
    );
  });

  it('laisse passer les propriétés logiques et les commentaires', () => {
    const css = `
      /* margin-left: 0 ; left: 0 */
      .a{margin-inline-start:1px;padding-inline-end:2px;inset-inline-start:0;inset-inline:0}
      .b{border-inline-start:1px solid red;text-align:start;float:inline-end}
      .c{border-start-start-radius:4px;border-end-end-radius:4px}
      .d{background-position:left;scroll-snap-align:start}
      .e{padding:1px 2px 3px 2px}.f{margin:0 auto 0 auto}.g{inset:0 0 0 0}
      .h{border-radius:4px 4px 0 0}.i{border-radius:0 0 8px 8px}.j{border-radius:10px / 2px 3px 4px 5px}
      .k{padding:var(--a) var(--b) var(--a) var(--b)}.l{margin:0 calc(1px + 2px)}
      .maplibregl-popup-anchor-left .x{color:red}
    `;
    expect([...occurrencesPhysiques(css).keys()]).toEqual([]);
  });
});

describe('CSS des surfaces publiques et coureur — propriétés logiques uniquement (story 13.2)', () => {
  const reels = parFichier();

  it('chaque exception correspond exactement à la réalité (nombre épinglé)', () => {
    for (const { fichier, cle, nombre, raison } of EXCEPTIONS) {
      const actuel = reels.get(fichier)?.get(cle) ?? 0;
      expect(
        actuel,
        `${fichier} : ${cle} — ${raison}\n` +
          'actuel < attendu : déclaration supprimée, retire l’exception périmée ; actuel > attendu : nouvelles occurrences interdites',
      ).toBe(nombre);
    }
  });

  it('aucune propriété physique en dehors des exceptions', () => {
    const autorisees = new Set(EXCEPTIONS.map(({ fichier, cle }) => `${fichier}:${cle}`));
    const imprevues: string[] = [];
    for (const [fichier, occurrences] of reels) {
      for (const [cle, nombre] of occurrences) {
        if (!autorisees.has(`${fichier}:${cle}`)) {
          imprevues.push(`${fichier} : ${cle} (×${nombre})`);
        }
      }
    }
    expect(
      imprevues,
      `propriétés physiques interdites (utilise margin-inline-*, inset-inline-*, text-align: start|end…) :\n${imprevues.join('\n')}`,
    ).toEqual([]);
  });

  it('couvre bien les feuilles publiques (et pas admin ni volontaires)', () => {
    const feuilles = feuillesCss(RACINE_SRC).map((chemin) =>
      relative(RACINE_SRC, chemin).split(sep).join('/'),
    );
    expect(feuilles).toContain('app/globals.css');
    expect(feuilles).toContain('app/dossier.css');
    expect([...reels.keys()].some((f) => f.startsWith('app/admin/'))).toBe(false);
    expect([...reels.keys()].some((f) => f.startsWith('app/volontaires/'))).toBe(false);
  });
});

describe('interligne arabe des titres serrés (story 13.3.3)', () => {
  const lire = (fichier: string) => readFileSync(join(RACINE_SRC, fichier), 'utf8');

  it('.aa-hero__title : au moins 1.25 sous html[lang=\'ar\'], le français garde 0.92', () => {
    const globals = lire('app/globals.css');
    const regle = /html\[lang='ar'\] \.aa-hero__title[^{]*\{([^}]*)\}/.exec(globals);
    expect(regle).not.toBeNull();
    const interligne = /line-height:\s*([\d.]+)/.exec(regle?.[1] ?? '');
    expect(Number(interligne?.[1])).toBeGreaterThanOrEqual(1.25);
    expect(globals).toMatch(/\.aa-hero__title\{[^}]*line-height:\.92/);
  });

  it('citations : interligne arabe relevé, règle réservée à l’arabe', () => {
    const vitrine = lire('app/vitrine-textes.css');
    expect(vitrine).toMatch(/html\[lang='ar'\] \.aa-citation__bloc p[^{]*\{line-height:1\.4\}/);
    expect(vitrine).toMatch(/\.aa-citation__bloc p\{[^}]*line-height:1\.2/);
  });
});
