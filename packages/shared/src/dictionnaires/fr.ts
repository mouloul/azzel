/**
 * Dictionnaire français : SOURCE des clés. `ar` et `en` sont annotés du type
 * `Dictionnaire` dérivé d'ici — une clé manquante (ou en trop) fait échouer
 * `pnpm typecheck`. Story 13.1 : coquille du site (en-tête, pied de page,
 * navigation), sélecteur de langue et, depuis la 13.3.1, chrome client (bascule
 * de thème, « Mon trail », lien d'administration) ; le contenu des pages suit
 * en 13.3.2 à 13.4.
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
  chrome: {
    theme: {
      groupe: 'Thème',
      clair: 'Thème clair',
      sombre: 'Thème sombre',
    },
    monTrail: {
      onglet: 'Mon trail',
      titre: 'Mon trail',
      fermer: 'Fermer',
      chargement: 'Chargement…',
      sessionOuverte: 'Votre session est ouverte sur cet appareil.',
      invitation: 'Inscription, dossier et e-dossard : tout se passe dans votre espace.',
      monEspace: 'Mon espace',
      deconnexion: 'Me déconnecter',
      deconnexionEnCours: 'Déconnexion…',
      connexion: 'Me connecter',
      inscription: 'M’inscrire',
    },
    administration: 'Administration',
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
