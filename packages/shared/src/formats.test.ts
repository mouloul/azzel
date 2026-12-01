import { describe, expect, it } from 'vitest';

import { formatLocalDate, formatLocalHeure } from './datetime';
import { formaterDate, formaterHeure, formaterNombre, localeDe } from './formats';
import { LANGUES } from './langues';

const CHIFFRES_ARABES_ORIENTAUX = /[٠-٩۰-۹]/;

describe('localeDe', () => {
  it('associe une étiquette Intl à chaque langue', () => {
    expect(localeDe('fr')).toBe('fr-FR');
    expect(localeDe('ar')).toBe('ar-DZ');
    expect(localeDe('en')).toBe('en-GB');
  });
});

describe('formaterNombre', () => {
  it('fr : identique à Intl fr-FR', () => {
    expect(formaterNombre('fr', 1186)).toBe(new Intl.NumberFormat('fr-FR').format(1186));
    expect(formaterNombre('fr', 1186.5, { maximumFractionDigits: 1 })).toBe(
      new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(1186.5),
    );
  });

  it('1186,5 avec un chiffre après la virgule, dans chaque langue', () => {
    const options = { maximumFractionDigits: 1 };
    expect(formaterNombre('fr', 1186.5, options)).toBe(
      new Intl.NumberFormat('fr-FR', options).format(1186.5),
    );
    expect(formaterNombre('fr', 1186.5, options)).toMatch(/^1\s186,5$/);
    expect(formaterNombre('ar', 1186.5, options)).toBe('1.186,5');
    expect(formaterNombre('en', 1186.5, options)).toBe('1,186.5');
  });

  it('ar : chiffres occidentaux uniquement', () => {
    expect(formaterNombre('ar', 1186.5, { maximumFractionDigits: 1 })).not.toMatch(
      CHIFFRES_ARABES_ORIENTAUX,
    );
  });

  it('ar : les options appelantes sont respectées', () => {
    expect(formaterNombre('ar', 0.5, { style: 'percent' })).not.toMatch(
      CHIFFRES_ARABES_ORIENTAUX,
    );
  });

  it('en : chiffres occidentaux, séparateurs en-GB', () => {
    expect(formaterNombre('en', 1186)).toBe('1,186');
  });
});

describe('formaterDate et formaterHeure', () => {
  // 00:00 UTC le jour de course : 01:00 à Alger, même jour civil.
  const MINUIT_UTC = '2027-05-02T00:00:00.000Z';
  // 23:30 UTC la veille : déjà le lendemain à Alger (UTC+1).
  const MIDI_UTC = '2027-03-26T12:30:00Z';
  const VEILLE_TARD = '2027-05-01T23:30:00.000Z';

  it('fr : identique aux formats historiques de datetime.ts', () => {
    expect(formaterDate('fr', MINUIT_UTC)).toBe(formatLocalDate(MINUIT_UTC));
    expect(formaterHeure('fr', MINUIT_UTC)).toBe(formatLocalHeure(MINUIT_UTC));
  });

  it('ar : chiffres occidentaux, jour du fuseau d’Alger', () => {
    for (const iso of [MINUIT_UTC, VEILLE_TARD]) {
      expect(formaterDate('ar', iso)).not.toMatch(CHIFFRES_ARABES_ORIENTAUX);
      expect(formaterHeure('ar', iso)).not.toMatch(CHIFFRES_ARABES_ORIENTAUX);
    }
    expect(formaterDate('ar', MINUIT_UTC)).toBe('2 ماي 2027');
    // Le 1er mai 23:30 UTC est le 2 mai à Alger : pas de décalage de jour.
    expect(formaterDate('ar', VEILLE_TARD)).toBe(formaterDate('ar', MINUIT_UTC));
    expect(formaterHeure('ar', MINUIT_UTC)).toBe('01:00');
  });

  it('date exacte dans chaque langue', () => {
    expect(formaterDate('fr', MIDI_UTC)).toBe('26 mars 2027');
    expect(formaterDate('ar', MIDI_UTC)).toBe('26 مارس 2027');
    expect(formaterDate('en', MIDI_UTC)).toBe('26 March 2027');
  });

  it('heure en 24 h dans chaque langue (ar-DZ est en 12 h par défaut)', () => {
    expect(formaterHeure('fr', MIDI_UTC)).toBe('13:30');
    expect(formaterHeure('ar', MIDI_UTC)).toBe('13:30');
    expect(formaterHeure('en', MIDI_UTC)).toBe('13:30');
  });

  it('formaterDate : 24 h imposée si les options demandent une heure, sauf cycle explicite', () => {
    expect(formaterDate('ar', MIDI_UTC, { hour: '2-digit', minute: '2-digit' })).toBe('13:30');
    expect(formaterDate('ar', MIDI_UTC, { dateStyle: 'long', timeStyle: 'short' })).toContain(
      '13:30',
    );
    expect(formaterDate('ar', MIDI_UTC, { hour: 'numeric', hour12: true })).not.toContain('13');
  });

  it('ignore le fuseau du processus (Alger fixe)', () => {
    const avant = process.env.TZ;
    process.env.TZ = 'Pacific/Auckland';
    try {
      expect(formaterDate('ar', VEILLE_TARD)).toBe(formaterDate('ar', MINUIT_UTC));
      expect(formaterHeure('fr', MINUIT_UTC)).toBe('01:00');
    } finally {
      if (avant === undefined) {
        delete process.env.TZ;
      } else {
        process.env.TZ = avant;
      }
    }
  });

  it('accepte des options de date personnalisées', () => {
    expect(formaterDate('fr', MINUIT_UTC, { dateStyle: 'short' })).toBe('02/05/2027');
  });

  it('rejette un horodatage illisible, dans chaque langue', () => {
    for (const langue of LANGUES) {
      expect(() => formaterDate(langue, 'pas-une-date')).toThrow(RangeError);
      expect(() => formaterHeure(langue, 'pas-une-date')).toThrow(RangeError);
    }
  });
});

describe('formaterDateUtc (story 13.4.2)', () => {
  it('fr : même sortie que le format historique ; ar et en : chiffres occidentaux', async () => {
    const { formaterDateUtc } = await import('./formats');
    const iso = '2027-03-16T22:59:59.000Z';
    expect(formaterDateUtc('fr', iso)).toBe('16 mars 2027');
    expect(formaterDateUtc('en', iso)).toBe('16 March 2027');
    expect(formaterDateUtc('ar', iso)).toContain('2027');
    expect(formaterDateUtc('ar', iso)).not.toMatch(/[٠-٩]/);
  });
});
