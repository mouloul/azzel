import { describe, expect, it } from 'vitest';

import { nomEpreuveDansLaLangue, nomEpreuveTraduit, nomPorteLaDistance } from './nom-epreuve';

describe('nomEpreuveDansLaLangue (décision PO du 07/12/2026)', () => {
  it('fr : le nom de la base, tel quel', () => {
    expect(nomEpreuveDansLaLangue('fr', 'longue', 'Le 28 km')).toBe('Le 28 km');
    expect(nomEpreuveTraduit('fr', 'longue')).toBeNull();
  });

  it('ar et en : nom du dictionnaire par slug', () => {
    expect(nomEpreuveDansLaLangue('ar', 'longue', 'Le 28 km')).toBe('سباق 28 كم');
    expect(nomEpreuveDansLaLangue('ar', 'moyenne', 'Le 13 km')).toBe('سباق 13 كم');
    expect(nomEpreuveDansLaLangue('en', 'longue', 'Le 28 km')).toBe('28 km race');
    expect(nomEpreuveDansLaLangue('en', 'moyenne', 'Le 13 km')).toBe('13 km race');
  });

  it('slug inconnu ou absent : nom de la base (à marquer lang="fr" par l’appelant)', () => {
    expect(nomEpreuveDansLaLangue('ar', 'ultra', 'L’Ultra')).toBe('L’Ultra');
    expect(nomEpreuveTraduit('ar', undefined)).toBeNull();
  });

  it('nomPorteLaDistance : km latin ou arabe, sans confondre 135 et 35', () => {
    expect(nomPorteLaDistance('سباق 28 كم', 28)).toBe(true);
    expect(nomPorteLaDistance('28 km race', 28)).toBe(true);
    expect(nomPorteLaDistance('سباق 135 كم', 35)).toBe(false);
    expect(nomPorteLaDistance('سباق 28 كم', 35)).toBe(false);
  });
});
