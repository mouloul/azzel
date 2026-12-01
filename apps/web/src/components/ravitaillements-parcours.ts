import { dictionnaire, type Langue } from '@azzel/shared';

import { serviceTraduit } from '@/modules/contenus/parcours/libelles-points';
import { PARCOURS_DOC } from '@/modules/contenus/parcours/lecture';

/**
 * Points de ravitaillement des deux épreuves.
 *
 * Retour comité 2027 : les chiffres (kilomètre, altitude, D+ depuis le point
 * précédent) ne sont plus recopiés à la main — ils viennent de
 * `parcours.json`, la même source que la fiche d'épreuve et le profil. Le
 * fichier ne garde que le texte rédigé. Un écart comme « +186 m » ici au-dessus
 * de « +144 m » dans les points de passage ne peut donc plus réapparaître.
 *
 * Décision du comité du 17/11/2026 : les deux postes de la Boucle Moyenne
 * lui sont PROPRES — ils tombent à 949 m et 514 m des postes de la Grande
 * Boucle. Six postes distincts à armer, donc, et non quatre dont deux
 * partagés. Placés aux km 5,81 et 10,13 du relevé de la montre, ils sont aux
 * km 6,1 et 10,4 depuis le stade : le relevé commençait 286 m après le
 * départ (prefixeBase dans parcours.config.json).
 *
 * Emplacements et contenus INDICATIFS — le comité les confirme avant
 * publication.
 */
export interface PointRavitaillement {
  readonly id: string;
  readonly kilometre: number;
  readonly nom: string;
  readonly altitudeM: number;
  /** D+ cumulé depuis le point précédent (le départ pour le premier). */
  readonly dplusDepuisPrecedentM: number;
  readonly services: readonly string[];
  readonly detail: string;
  readonly conseil: string;
}

/** Une épreuve et ses postes, dans l'ordre du parcours. */
export interface EpreuveRavitaillements {
  readonly slug: string;
  readonly nom: string;
  readonly distanceKm: number;
  readonly points: readonly PointRavitaillement[];
}

const EPREUVES = [
  { slug: 'longue', nom: 'La Grande Boucle' },
  { slug: 'moyenne', nom: 'La Boucle Moyenne' },
] as const;

function servicesDe(id: string, langue: Langue): readonly string[] {
  const services = PARCOURS_DOC?.pointsDePassage.find((point) => point.id === id)?.services ?? [];
  return services.map((service) => serviceTraduit(langue, service));
}

/**
 * Les épreuves qui ont un relevé publié, avec leurs postes rédigés dans la
 * langue demandée. Le texte vient du dictionnaire (`ravitaillements.postes`,
 * par id de point de passage) ; les chiffres, de `parcours.json`.
 */
export function ravitaillementsEpreuves(langue: Langue): readonly EpreuveRavitaillements[] {
  const { postes } = dictionnaire(langue).ravitaillements;
  const textes = postes as Readonly<
    Record<string, { nom: string; detail: string; conseil: string } | undefined>
  >;
  return EPREUVES.flatMap((epreuve) => {
    const vue = PARCOURS_DOC?.epreuves[epreuve.slug];
    if (vue === undefined) return [];
    const points = vue.pointsDePassage.flatMap((point) => {
      const texte = textes[point.id];
      if (texte === undefined) return [];
      return [
        {
          id: point.id,
          kilometre: point.kilometre,
          altitudeM: point.altitudeM ?? 0,
          dplusDepuisPrecedentM: point.dplusSegmentAmontM ?? 0,
          services: servicesDe(point.id, langue),
          ...texte,
        },
      ];
    });
    if (points.length === 0) return [];
    return [{ ...epreuve, distanceKm: vue.distanceM / 1000, points }];
  });
}

/** Version française, pour les tests et les chiffres qui ne dépendent pas de la langue. */
export const RAVITAILLEMENTS_EPREUVES: readonly EpreuveRavitaillements[] =
  ravitaillementsEpreuves('fr');

/** Nombre total de postes à armer, les deux épreuves confondues. */
export const RAVITAILLEMENTS_TOTAL = RAVITAILLEMENTS_EPREUVES.reduce(
  (total, epreuve) => total + epreuve.points.length,
  0,
);

/** Conseils de la rubrique santé, dans l'ordre d'affichage. */
export function ravitaillementsConseils(langue: Langue): readonly string[] {
  const { conseils } = dictionnaire(langue).ravitaillements;
  return [conseils.boire, conseils.manger, conseils.nouveaute, conseils.gobelet, conseils.alerte];
}
