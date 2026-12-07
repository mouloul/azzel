import { describe, expect, it } from 'vitest';

import { WILAYAS, paysDansLaLangue, wilayasDansLaLangue } from './provenance';

describe('wilayasDansLaLangue (noms de lieux en arabe, décision PO du 07/12/2026)', () => {
  it('fr : la liste d’origine, inchangée', () => {
    expect(wilayasDansLaLangue('fr')).toBe(WILAYAS);
  });

  it('ar : les 69 wilayas, mêmes codes et même ordre, noms en lettres arabes', () => {
    const ar = wilayasDansLaLangue('ar');
    expect(ar.map((wilaya) => wilaya.code)).toEqual(WILAYAS.map((wilaya) => wilaya.code));
    expect(ar).toHaveLength(69);
    for (const wilaya of ar) {
      expect(wilaya.nom, wilaya.code).toMatch(/^[؀-ۿ ]+$/);
    }
    expect(ar.find((wilaya) => wilaya.code === '15')?.nom).toBe('تيزي وزو');
    expect(new Set(ar.map((wilaya) => wilaya.nom)).size).toBe(69);
  });

  it('en : graphies latines d’origine, Alger devient Algiers', () => {
    const en = wilayasDansLaLangue('en');
    expect(en.find((wilaya) => wilaya.code === '16')?.nom).toBe('Algiers');
    expect(en.find((wilaya) => wilaya.code === '15')?.nom).toBe('Tizi Ouzou');
    expect(en.map((wilaya) => wilaya.code)).toEqual(WILAYAS.map((wilaya) => wilaya.code));
  });
});

describe('lieux en amazigh (13.10)', () => {
  it('ta : 69 wilayas, mêmes codes et même ordre, noms amazighs (lettres berbères)', () => {
    const ta = wilayasDansLaLangue('ta');
    expect(ta.map((wilaya) => wilaya.code)).toEqual(WILAYAS.map((wilaya) => wilaya.code));
    expect(ta.find((wilaya) => wilaya.code === '15')?.nom).toBe('Tizi Wezzu');
    expect(ta.find((wilaya) => wilaya.code === '03')?.nom).toBe('Laɣwaṭ');
    expect(ta.every((wilaya) => wilaya.nom.trim() !== '')).toBe(true);
  });

  it('ta : pays par Intl « kab », repli sur le français quand Intl rend le code', () => {
    const ta = paysDansLaLangue('ta');
    const nom = (code: string) => ta.find((pays) => pays.code === code)?.nom;
    expect(ta).toHaveLength(paysDansLaLangue('fr').length);
    expect(nom('FR')).toBe('Fransa');
    for (const pays of ta) {
      expect(pays.nom, pays.code).not.toBe(pays.code);
    }
  });
});

