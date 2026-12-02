import { describe, expect, it } from 'vitest';

import { decomposerDelai, libelleJourOuverture, libelleOuverture, resumeALaMinute } from './delai-ouverture';

describe('libelleJourOuverture', () => {
  it('le jour et le mois seuls, « 1er » le premier du mois, fuseau d’Alger', () => {
    expect(libelleJourOuverture(new Date('2026-12-15T07:00:00Z'))).toBe('15 décembre');
    expect(libelleJourOuverture(new Date('2027-01-01T07:00:00Z'))).toBe('1er janvier');
    // 23:30 UTC = 00:30 le lendemain à Alger.
    expect(libelleJourOuverture(new Date('2026-12-14T23:30:00Z'))).toBe('15 décembre');
  });
});

describe('libelleOuverture', () => {
  it('« mardi 15 décembre 2026 à 8 h » pour 07:00 UTC (heure d’Alger)', () => {
    expect(libelleOuverture(new Date('2026-12-15T07:00:00Z'))).toBe('mardi 15 décembre 2026 à 8 h');
  });

  it('affiche les minutes quand elles ne sont pas nulles', () => {
    expect(libelleOuverture(new Date('2026-12-15T07:30:00Z'))).toBe('mardi 15 décembre 2026 à 8 h 30');
  });
});

describe('decomposerDelai', () => {
  it('jours, heures, minutes, secondes', () => {
    const ms = ((14 * 24 + 3) * 3600 + 5 * 60 + 9) * 1000 + 999;
    expect(decomposerDelai(ms)).toEqual({ jours: 14, heures: 3, minutes: 5, secondes: 9 });
  });

  it('négatif → zéro', () => {
    expect(decomposerDelai(-5000)).toEqual({ jours: 0, heures: 0, minutes: 0, secondes: 0 });
  });
});

describe('resumeALaMinute', () => {
  it('précis à la minute, accords au pluriel', () => {
    expect(resumeALaMinute(((1 * 24 + 1) * 3600 + 60) * 1000)).toBe(
      'Ouverture dans 1 jour, 1 heure et 1 minute.',
    );
    expect(resumeALaMinute(((14 * 24 + 3) * 3600 + 5 * 60) * 1000)).toBe(
      'Ouverture dans 14 jours, 3 heures et 5 minutes.',
    );
  });

  it('ne change pas d’une seconde à l’autre', () => {
    const base = (3 * 3600 + 5 * 60) * 1000;
    expect(resumeALaMinute(base + 59_000)).toBe(resumeALaMinute(base));
  });
});
