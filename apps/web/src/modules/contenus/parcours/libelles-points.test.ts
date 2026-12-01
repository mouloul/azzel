import { describe, expect, it } from 'vitest';

import { dictionnaire } from '@azzel/shared';

import { nomPointDePassage, serviceTraduit } from './libelles-points';
import { PARCOURS_DOC } from './lecture';

describe('nomPointDePassage', () => {
  it('fr : le nom de parcours.json, tel quel', () => {
    expect(nomPointDePassage('fr', 'ravito-1', 'Ravitaillement 1 · Le premier souffle')).toBe(
      'Ravitaillement 1 · Le premier souffle',
    );
  });

  it('ar : départ, arrivée et ravitaillements viennent du dictionnaire, par identifiant', () => {
    const ar = dictionnaire('ar');
    expect(nomPointDePassage('ar', 'depart', 'Départ')).toBe(ar.parcours.points.depart);
    expect(nomPointDePassage('ar', 'moyenne-arrivee', 'Arrivée')).toBe(ar.parcours.points.arrivee);
    expect(
      nomPointDePassage('ar', 'moyenne-ravito-2', 'Ravitaillement 2 · Avant la remontée'),
    ).toBe(`نقطة التموين 2 · ${ar.ravitaillements.postes['moyenne-ravito-2'].nom}`);
  });

  it('un point inconnu du dictionnaire garde son nom d’origine', () => {
    expect(nomPointDePassage('ar', 'belvedere', 'Belvédère')).toBe('Belvédère');
  });
});

describe('serviceTraduit', () => {
  it('traduit les services connus, laisse les autres', () => {
    expect(serviceTraduit('fr', 'Eau')).toBe('Eau');
    expect(serviceTraduit('ar', 'Eau')).toBe(dictionnaire('ar').ravitaillements.services.eau);
    expect(serviceTraduit('en', 'Fruits secs')).toBe('Dried fruit');
    expect(serviceTraduit('ar', 'Soupe')).toBe('Soupe');
  });
});

describe('couverture du dictionnaire arabe sur parcours.json (13.3.3)', () => {
  const doc = PARCOURS_DOC;

  it('chaque point de passage a un nom arabe, jamais l’entrée française', () => {
    expect(doc).not.toBeNull();
    const points = doc?.pointsDePassage ?? [];
    expect(points.length).toBeGreaterThan(5);
    for (const point of points) {
      const nom = nomPointDePassage('ar', point.id, point.nom);
      expect(nom, point.id).not.toBe(point.nom);
      expect(nom, point.id).toMatch(/[؀-ۿ]/);
    }
  });

  it('chaque service publié a une traduction arabe', () => {
    const services = new Set((doc?.pointsDePassage ?? []).flatMap((p) => p.services ?? []));
    expect(services.size).toBeGreaterThan(3);
    for (const service of services) {
      const traduit = serviceTraduit('ar', service);
      expect(traduit, service).not.toBe(service);
      expect(traduit, service).toMatch(/[؀-ۿ]/);
    }
  });
});
