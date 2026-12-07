import { traceCarte } from './carte';
import type { ParcoursDoc } from './construire';
import { reperesEpreuve } from './reperes';

/**
 * GPX téléchargeable d'une épreuve, pour les montres et applications GPS.
 *
 * Construit depuis le tracé TRAITÉ de `parcours.json`, pas depuis le relevé
 * brut : le fichier de la montre contient horodatages et fréquence cardiaque
 * du coureur qui l'a enregistré, et pèse plus de 10 Mo. Ici, seulement la
 * géométrie (tous les points gardés par le pipeline, sans simplification
 * supplémentaire) et les points de passage en waypoints.
 */

/** Avertissement repris sur le site et dans le fichier : même message partout. */
export const AVERTISSEMENT_VARIATION_PARCOURS =
  'Tracés, distances et dénivelés sont communiqués à titre indicatif. L’organisation se réserve le droit de les modifier, jusqu’au jour de la course, pour s’adapter aux conditions météorologiques, à l’état des sentiers ou à la sécurité des coureurs.';

const NOMS_FICHIER: Readonly<Record<string, string>> = {
  longue: 'trail-28-km-ait-aissi',
  moyenne: 'trail-13-km-ait-aissi',
};

const NOMS_TRACE: Readonly<Record<string, string>> = {
  longue: 'Le Grand Trail d’Aït Aïssi',
  moyenne: 'Le 13 km · Aït Aïssi',
};

export function nomFichierGpx(slug: string): string {
  return `${Object.hasOwn(NOMS_FICHIER, slug) ? NOMS_FICHIER[slug] : slug}.gpx`;
}

function echapper(texte: string): string {
  return texte
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const coordonnee = (valeur: number) => valeur.toFixed(6);
const altitude = (valeur: number) => valeur.toFixed(1);

/** Le GPX de l'épreuve, ou `null` si elle n'a pas de tracé publié. */
export function gpxEpreuve(doc: ParcoursDoc | null, slug: string): string | null {
  const trace = traceCarte(doc, slug, 0);
  if (trace === null) return null;
  const nom = Object.hasOwn(NOMS_TRACE, slug) ? (NOMS_TRACE[slug] as string) : slug;

  const waypoints = reperesEpreuve(doc, slug).map(
    (repere) =>
      `  <wpt lat="${coordonnee(repere.lat)}" lon="${coordonnee(repere.lon)}">\n` +
      `    <name>${echapper(repere.titre)}</name>\n` +
      (repere.services.length > 0 ? `    <desc>${echapper(repere.services.join(', '))}</desc>\n` : '') +
      `  </wpt>\n`,
  );

  const points = trace.points.map(
    ([lon, lat, ele]) =>
      `      <trkpt lat="${coordonnee(lat)}" lon="${coordonnee(lon)}"><ele>${altitude(ele)}</ele></trkpt>\n`,
  );

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<gpx version="1.1" creator="Week-end Sportif Aït Aïssi" xmlns="http://www.topografix.com/GPX/1/1">\n' +
    '  <metadata>\n' +
    `    <name>${echapper(nom)}</name>\n` +
    `    <desc>${echapper(AVERTISSEMENT_VARIATION_PARCOURS)}</desc>\n` +
    '  </metadata>\n' +
    waypoints.join('') +
    '  <trk>\n' +
    `    <name>${echapper(nom)}</name>\n` +
    '    <trkseg>\n' +
    points.join('') +
    '    </trkseg>\n' +
    '  </trk>\n' +
    '</gpx>\n'
  );
}
