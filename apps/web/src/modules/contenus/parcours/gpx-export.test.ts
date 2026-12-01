import { describe, expect, it } from 'vitest';

import { gpxEpreuve, nomFichierGpx, AVERTISSEMENT_VARIATION_PARCOURS } from './gpx-export';
import { getParcoursDoc } from './lecture';

describe('gpxEpreuve — GPX téléchargeable pour montres et applications', () => {
  const doc = getParcoursDoc();

  it.each(['longue', 'moyenne'])('%s : GPX 1.1 avec tracé complet, altitudes et waypoints', (slug) => {
    const gpx = gpxEpreuve(doc, slug);
    expect(gpx).not.toBeNull();
    const texte = gpx as string;
    expect(texte.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(texte).toContain('<gpx version="1.1"');
    const points = texte.match(/<trkpt /g) ?? [];
    expect(points.length).toBeGreaterThan(500);
    expect(texte).toMatch(/<trkpt lat="36\.\d{6}" lon="4\.\d{6}"><ele>\d+\.\d<\/ele><\/trkpt>/);
    expect(texte).toContain('<name>Départ');
    expect((texte.match(/<wpt /g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it('porte l’avertissement de variation du parcours', () => {
    const gpx = gpxEpreuve(doc, 'longue') as string;
    expect(gpx).toContain(AVERTISSEMENT_VARIATION_PARCOURS.replace(/'/g, '&apos;'));
  });

  it('ne divulgue ni horodatage ni donnée physiologique du relevé brut', () => {
    const gpx = gpxEpreuve(doc, 'longue') as string;
    expect(gpx).not.toMatch(/<time>|hr>|extensions/);
  });

  it('épreuve inconnue ou document absent : null', () => {
    expect(gpxEpreuve(doc, 'inconnue')).toBeNull();
    expect(gpxEpreuve(doc, 'constructor')).toBeNull();
    expect(gpxEpreuve(null, 'longue')).toBeNull();
  });

  it('nom de fichier lisible par épreuve', () => {
    expect(nomFichierGpx('longue')).toBe('grand-trail-ait-aissi.gpx');
    expect(nomFichierGpx('moyenne')).toBe('boucle-moyenne-ait-aissi.gpx');
  });
});
