import type { Dictionnaire } from './fr';

/**
 * Brouillon anglais (story 13.1) : relu en story 13.9 avant toute activation
 * en production. Les noms propres (Azzel, Aït Aïssi) ne sont pas traduits.
 */
export const en: Dictionnaire = {
  coquille: {
    lienEvitement: 'Skip to content',
    logoAria: 'Aït Aïssi Sports Weekend — Home',
    navigationEntete: 'The race',
    navigationPied: 'The sports weekend',
    mentionPied: 'Azzel platform',
    liens: {
      parcours: 'Course',
      region: 'The region',
      retourEnImages: 'Back in pictures',
      resultats: 'Results',
    },
  },
  chrome: {
    theme: {
      groupe: 'Theme',
      clair: 'Light theme',
      sombre: 'Dark theme',
    },
    monTrail: {
      onglet: 'My trail',
      titre: 'My trail',
      fermer: 'Close',
      chargement: 'Loading…',
      sessionOuverte: 'Your session is open on this device.',
      invitation: 'Registration, file and e-bib: everything happens in your area.',
      monEspace: 'My area',
      deconnexion: 'Log out',
      deconnexionEnCours: 'Logging out…',
      connexion: 'Log in',
      inscription: 'Sign up',
    },
    administration: 'Administration',
  },
  selecteur: {
    aria: 'Language',
  },
};
