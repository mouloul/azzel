import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

/* I6 (revue épopée 10) — UX-DR-23 : les trois cibles tactiles mesurées
 * sous 44 px en 10.1/10.4 (.course-ligne-annuler ≈ 21-23 px,
 * .btn-lien ≈ 41,5 px, .admin-nav__lien ≈ 43,2 px) sont corrigées. Ce
 * garde lit les feuilles réelles servies (pas des copies) — même mécanique
 * que le garde .aa-lien-texte de page.test.tsx (story 9.6). */

function regle(fichier: string, selecteur: string): string {
  const css = readFileSync(fileURLToPath(new URL(fichier, import.meta.url)), 'utf8').replace(
    /\s+/g,
    ' ',
  );
  const echappe = selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return css.match(new RegExp(`${echappe}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
}

const MIN_44 = /min-height:\s*(4[4-9]|[5-9][0-9])px/;

describe('cibles tactiles ≥ 44 px (UX-DR-23, I6 revue épopée 10)', () => {
  it('.course-ligne-annuler (course.css) : ≥ 44 px de haut, libellé centré, jamais collé au bord', () => {
    const regleCss = regle('./admin/course/course.css', '.course-ligne-annuler');
    expect(regleCss, 'règle .course-ligne-annuler introuvable').not.toBe('');
    expect(regleCss).toMatch(MIN_44);
    expect(regleCss).toMatch(/display:\s*inline-flex/);
    expect(regleCss).toMatch(/align-items:\s*center/);
    expect(regleCss).toMatch(/padding:0 calc\(/);
  });

  it('.admin-nav__lien (admin.css) : ≥ 44 px (mesuré ≈ 43,2 px avant)', () => {
    const regleCss = regle('./admin/admin.css', '.admin-nav__lien');
    expect(regleCss, 'règle .admin-nav__lien introuvable').not.toBe('');
    expect(regleCss).toMatch(MIN_44);
    expect(regleCss).toMatch(/display:\s*inline-flex/);
    expect(regleCss).toMatch(/align-items:\s*center/);
  });

  it('.btn-lien (globals.css) : ≥ 44 px, même approche que .aa-lien-texte', () => {
    const regleCss = regle('./globals.css', '.btn-lien');
    expect(regleCss, 'règle .btn-lien introuvable').not.toBe('');
    expect(regleCss).toMatch(MIN_44);
    expect(regleCss).toMatch(/display:\s*inline-flex/);
    expect(regleCss).toMatch(/align-items:\s*center/);
  });

  it('en-tête mobile discret (< 640 px) : langue en pastille de 32 px dans une boîte de 44 px, thème à deux options en réduction, sans propriété physique', () => {
    const css = readFileSync(fileURLToPath(new URL('./globals.css', import.meta.url)), 'utf8');
    const debut = css.indexOf('@media (max-width: 639px) {\n  .header-actions');
    expect(debut, 'bloc mobile de l’en-tête introuvable').toBeGreaterThan(-1);
    const bloc = css.slice(debut, css.indexOf('\n}\n', debut));
    // Liste de langues : la boîte du <select> reste à 44 px (min-block-size de la règle de base),
    // la pastille visible de 32 px = 44 px − 2 × 6 px de bordure transparente.
    expect(bloc).toMatch(/\.selecteur-langue \{\s*--selecteur-marge: 6px/);
    expect(bloc).toMatch(/\.selecteur-langue__select \{[^}]*font-size: 16px/);
    // Demande PO du 07/12/2026 : les deux boutons radio restent visibles (l'option cochée n'est plus masquée)…
    expect(bloc).not.toMatch(/theme-switch__option:has\(input:checked\)/);
    // … en pastille de 32 px, zone tactile prolongée à 44 px de haut (32 + 2 × 6).
    expect(bloc).toMatch(/\.theme-switch \.theme-switch__option \{[^}]*inline-size: 32px;[^}]*block-size: 32px/);
    expect(bloc).toMatch(/\.theme-switch \.theme-switch__option::after \{[^}]*inset-block: -6px/);
    expect(bloc).not.toMatch(/[\s;{](left|right|margin-left|margin-right|padding-left|padding-right):/);
    // Pas de graisse 700 ni de nouvelle police dans le bloc.
    expect(bloc).not.toMatch(/font-weight:\s*700|font-family/);
  });

  it('sélecteur de langue (liste déroulante) : boîte tactile ≥ 44 px, pastille dessinée dans la boîte', () => {
    const select = regle('./globals.css', '.selecteur-langue__select');
    expect(select, 'règle .selecteur-langue__select introuvable').not.toBe('');
    expect(select).toMatch(/min-block-size: 44px/);
    expect(select).toMatch(/border-block: var\(--selecteur-marge\) solid transparent/);
    expect(select).toMatch(/background-clip: padding-box/);
    // La marge est nulle par défaut (desktop : pastille de 44 px comme la bascule de thème).
    expect(regle('./globals.css', '.selecteur-langue')).toMatch(/--selecteur-marge: 0px/);
    // Repli sans JavaScript : liens de 48 px de haut.
    expect(regle('./globals.css', '.selecteur-langue__lien')).toMatch(/min-block-size: 48px/);
  });

  it('menu hamburger (< 960 px) : bouton 44 × 44 px, liens de 48 px, masqué à partir de 960 px', () => {
    expect(regle('./globals.css', '.menu-vitrine__bouton')).toMatch(/inline-size: 44px;[^}]*block-size: 44px/);
    expect(regle('./globals.css', '.menu-vitrine__nav a')).toMatch(/min-height: 48px/);
    const css = readFileSync(fileURLToPath(new URL('./globals.css', import.meta.url)), 'utf8');
    expect(css).toMatch(/@media \(min-width: 960px\) \{\s*\.menu-vitrine \{\s*display: none/);
  });
});
