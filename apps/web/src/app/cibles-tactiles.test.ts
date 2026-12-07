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

  it('en-tête mobile discret (< 640 px) : thème et langue gardent 44 × 44 px, sans propriété physique', () => {
    const css = readFileSync(fileURLToPath(new URL('./globals.css', import.meta.url)), 'utf8');
    const debut = css.indexOf('@media (max-width: 639px) {\n  .header-actions');
    expect(debut, 'bloc mobile de l’en-tête introuvable').toBeGreaterThan(-1);
    const bloc = css.slice(debut, css.indexOf('\n}\n', debut));
    expect(bloc).toMatch(/\.selecteur-langue__lien \{[^}]*min-block-size: 44px;[^}]*min-inline-size: 44px/);
    expect(bloc).toMatch(/\.selecteur-langue__nom \{\s*display: none/);
    expect(bloc).toMatch(/\.selecteur-langue__code \{\s*display: inline/);
    expect(bloc).toMatch(/\.theme-switch \{\s*border: 0/);
    expect(bloc).toMatch(/\.theme-switch__option:has\(input:checked\)[^{]*\{\s*display: none/);
    // La cible 44 × 44 px de .theme-switch__option (règle de base) n'est pas surchargée.
    expect(bloc).not.toMatch(/\.theme-switch__option \{[^}]*(width|height)/);
    // Pas de graisse 700 ni de nouvelle police dans le bloc.
    expect(bloc).not.toMatch(/font-weight:\s*700|font-family/);
  });
});
