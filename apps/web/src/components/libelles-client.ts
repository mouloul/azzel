import type { Dictionnaire, Langue } from '@azzel/shared';

import type { TextesCarte } from '@/components/carte-parcours';
import type { LibellesCurseur } from '@/components/profil-curseur';
import type { LibellesVue } from '@/components/vue-parcours';

/**
 * Extraits de dictionnaire pour les composants client (story 13.3.3).
 *
 * Ce qui est passé en props d'un composant client est sérialisé dans la charge
 * RSC, une fois par instance : on ne transmet donc que les clés réellement
 * lues, jamais l'espace entier. Un `Pick` de type ne retire rien à l'exécution,
 * d'où ces constructeurs explicites. Module serveur : il lit des dictionnaires
 * déjà résolus, il n'importe pas `dictionnaire`.
 */

export function libellesVue(d: Dictionnaire, langue: Langue): LibellesVue {
  const { carte, profil, unites } = d;
  return {
    carte: {
      ariaVue: carte.ariaVue,
      webglVue: carte.webglVue,
      echecVue: carte.echecVue,
      afficher: carte.afficher,
      chargement: carte.chargement,
      chargementDiffere: carte.chargementDiffere,
      vue3d: carte.vue3d,
      satellite: carte.satellite,
      topo: carte.topo,
      relief: carte.relief,
      fois: carte.fois,
      profilAfficher: carte.profilAfficher,
      profilMasquer: carte.profilMasquer,
      curseurAide: carte.curseurAide,
      curseurAucun: carte.curseurAucun,
      curseurValeur: carte.curseurValeur,
      pente: carte.pente,
      stats: carte.stats,
      recentrer: carte.recentrer,
      ...(langue === 'fr' ? {} : { maplibre: carte.maplibre }),
    },
    profil: {
      paliers: profil.paliers,
      bornes: profil.bornes,
      separateur: profil.separateur,
      syntheseVue: profil.syntheseVue,
      part: profil.part,
      ravitoLong: profil.ravitoLong,
      ravitoCourt: profil.ravitoCourt,
    },
    unites: { km: unites.km, m: unites.m },
  };
}

export function textesCarte(d: Dictionnaire, langue: Langue): TextesCarte {
  const { carte } = d;
  return {
    webglCarte: carte.webglCarte,
    echecCarte: carte.echecCarte,
    afficher: carte.afficher,
    chargement: carte.chargement,
    fois: carte.fois,
    visualisation: carte.visualisation,
    titre: carte.titre,
    annonce: carte.annonce,
    relief3d: carte.relief3d,
    accentuer: carte.accentuer,
    modeEmploi: carte.modeEmploi,
    recentrer: carte.recentrer,
    ...(langue === 'fr' ? {} : { maplibre: carte.maplibre }),
  };
}

export function libellesCurseur(d: Dictionnaire): LibellesCurseur {
  const { profil, unites } = d;
  return {
    profil: {
      curseurAria: profil.curseurAria,
      lecture: profil.lecture,
      sens: profil.sens,
      repereKm: profil.repereKm,
      paliers: profil.paliers,
    },
    unites: { m: unites.m },
  };
}
