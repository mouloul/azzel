/**
 * Dictionnaire français : SOURCE des clés. `ar` et `en` sont annotés du type
 * `Dictionnaire` dérivé d'ici — une clé manquante (ou en trop) fait échouer
 * `pnpm typecheck`. Story 13.1 : coquille du site (en-tête, pied de page,
 * navigation) et sélecteur de langue seulement ; le contenu des pages suit en
 * 13.3 et 13.4.
 */
export const fr = {
  coquille: {
    lienEvitement: 'Aller au contenu',
    logoAria: 'Week-end Sportif Aït Aïssi — Accueil',
    navigationEntete: 'La course',
    navigationPied: 'Le week-end sportif',
    mentionPied: 'Plateforme Azzel',
    liens: {
      parcours: 'Parcours',
      region: 'La région',
      retourEnImages: 'Retour en images',
      resultats: 'Résultats',
    },
  },
  selecteur: {
    aria: 'Langue',
  },
} as const;

type Feuilles<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Feuilles<T[K]>;
};

/** Forme commune des dictionnaires : les clés de `fr`, les feuilles en `string`. */
export type Dictionnaire = Feuilles<typeof fr>;
