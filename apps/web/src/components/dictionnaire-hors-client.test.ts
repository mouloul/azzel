import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Story 13.1 — les dictionnaires restent côté serveur : un module 'use client'
// qui appelle dictionnaire() embarquerait les textes de TOUTES les langues dans
// le JS du navigateur (NFR-2). Les composants client reçoivent leurs libellés
// en props.

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fichiers(dir: string): string[] {
  return readdirSync(dir).flatMap((nom) => {
    const chemin = path.join(dir, nom);
    if (statSync(chemin).isDirectory()) return fichiers(chemin);
    return /\.tsx?$/.test(nom) && !/\.test\.tsx?$/.test(nom) ? [chemin] : [];
  });
}

describe('dictionnaires hors du JS client', () => {
  it("aucun module 'use client' n'importe dictionnaire depuis @azzel/shared", () => {
    const fautifs = fichiers(SRC).filter((f) => {
      const source = readFileSync(f, 'utf8');
      return /^\s*['"]use client['"]/.test(source) && /import\s*\{[^}]*\bdictionnaire\b[^}]*\}\s*from\s*['"]@azzel\/shared['"]/.test(source);
    });
    expect(fautifs.map((f) => path.relative(SRC, f))).toEqual([]);
  });
});
