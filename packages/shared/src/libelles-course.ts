import type { Langue } from './langues';

/**
 * Libellés de la course servis par des fonctions pures (story 13.3.4) : durées,
 * catégories d'âge, fraîcheur des données, état vide des résultats, dernière
 * position connue. Ces fonctions tournent côté client ET serveur, et dans
 * l'application coureurs : elles ne lisent donc pas les dictionnaires du site
 * (ils embarqueraient les trois langues dans chaque bundle) mais cette petite
 * table. Le français reste la sortie historique, mot pour mot.
 *
 * Les chiffres sont toujours occidentaux ; les unités arabes sont abrégées à la
 * manière algérienne (سا, د, ثا).
 */
export interface LibellesCourse {
  /** Tranches d'âge affichées au classement. */
  categories: { Senior: string; V1: string; V2: string; V3: string };
  /** Unités d'une durée de course et d'un âge (« 2 h 05 min 38 s », « il y a 3 min »). */
  unites: { h: string; min: string; s: string };
  /** Fraîcheur du direct : `{n}` `{u}`. */
  synchronise: string;
  aucuneDonnee: string;
  /** Âge d'une position : `{n}` `{u}`. */
  ilYa: string;
  /** Position estompée : `{age}` est un âge déjà formaté. */
  dernierePositionPastille: string;
  dernierePositionListe: string;
  /** Séparateur d'une liste (dossards abandonnés). */
  separateurListe: string;
  /** État vide avant départ : `{heure}`, ou le texte neutre sans heure. */
  etatVide: string;
  etatVideSansHeure: string;
}

export const LIBELLES_COURSE: Readonly<Record<Langue, LibellesCourse>> = {
  fr: {
    categories: {
      Senior: '18–39 ans',
      V1: '40–49 ans',
      V2: '50–59 ans',
      V3: '60 ans et plus',
    },
    unites: { h: 'h', min: 'min', s: 's' },
    synchronise: 'synchronisé il y a {n} {u}',
    aucuneDonnee: 'aucune donnée reçue',
    separateurListe: ', ',
    ilYa: 'il y a {n} {u}',
    dernierePositionPastille: 'Dernière position connue {age}',
    dernierePositionListe: 'dernière position connue {age}',
    etatVide: 'Pas encore de partants — départ à {heure}',
    etatVideSansHeure: 'Les résultats apparaîtront au départ',
  },
  ar: {
    categories: {
      Senior: 'من 18 إلى 39 سنة',
      V1: 'من 40 إلى 49 سنة',
      V2: 'من 50 إلى 59 سنة',
      V3: '60 سنة فما فوق',
    },
    unites: { h: 'سا', min: 'د', s: 'ثا' },
    synchronise: 'تمّت المزامنة منذ {n} {u}',
    aucuneDonnee: 'لم تصل أي بيانات بعد',
    separateurListe: '، ',
    ilYa: 'منذ {n} {u}',
    dernierePositionPastille: 'آخر موضع معروف {age}',
    dernierePositionListe: 'آخر موضع معروف {age}',
    etatVide: 'لا يوجد مشاركون بعد — الانطلاق على الساعة {heure}',
    etatVideSansHeure: 'ستظهر النتائج عند الانطلاق',
  },
  en: {
    categories: {
      Senior: 'Ages 18–39',
      V1: 'Ages 40–49',
      V2: 'Ages 50–59',
      V3: 'Ages 60 and over',
    },
    unites: { h: 'h', min: 'min', s: 's' },
    synchronise: 'synced {n} {u} ago',
    aucuneDonnee: 'no data received yet',
    separateurListe: ', ',
    ilYa: '{n} {u} ago',
    dernierePositionPastille: 'Last known position {age}',
    dernierePositionListe: 'last known position {age}',
    etatVide: 'No starters yet — start at {heure}',
    etatVideSansHeure: 'Results will appear at the start',
  },
  ta: {
    categories: {
      Senior: '18–39 iseggasen',
      V1: '40–49 iseggasen',
      V2: '50–59 iseggasen',
      V3: '60 iseggasen d wugar',
    },
    unites: { h: 'h', min: 'min', s: 's' },
    synchronise: 'yemtawa {n} {u} aya',
    aucuneDonnee: 'ulac isefka i d-yewḍen',
    separateurListe: ', ',
    ilYa: '{n} {u} aya',
    dernierePositionPastille: 'Adeg aneggaru i d-yettwassnen {age}',
    dernierePositionListe: 'adeg aneggaru i d-yettwassnen {age}',
    etatVide: 'Ulac win i yebdan yakan — asenker ɣef {heure}',
    etatVideSansHeure: 'Igmaḍ ad d-banen mi ara yebdu usenker',
  },
};

/**
 * Remplit les jetons `{nom}` d'un modèle. Copie volontaire de `interpoler` : ce
 * module est tiré par des composants client de la vitrine et ne doit importer
 * aucun autre module du paquet (chaque import ajoute des octets au chargement
 * de l'accueil, que le budget mesure).
 */
export function remplirModele(
  modele: string,
  valeurs: Readonly<Record<string, string | number>>,
): string {
  return modele.replace(/\{(\w+)\}/g, (jeton, cle: string) =>
    Object.prototype.hasOwnProperty.call(valeurs, cle) ? String(valeurs[cle]) : jeton,
  );
}

/** Libellés de la course dans une langue (français par défaut). */
export function libellesCourse(langue: Langue = 'fr'): LibellesCourse {
  return LIBELLES_COURSE[langue];
}

/** « il y a 3 min » / « منذ 3 د » : âge d'une donnée, `unite` parmi h, min, s. */
export function libelleAge(langue: Langue, n: number, unite: 'h' | 'min' | 's'): string {
  const libelles = LIBELLES_COURSE[langue];
  return remplirModele(libelles.ilYa, { n, u: libelles.unites[unite] });
}
