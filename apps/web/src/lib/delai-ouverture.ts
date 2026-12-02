/* Libellés et décompte, partagés serveur / client : AUCUN import Node ici (le
 * composant client du compte à rebours embarque ce fichier). */

const FUSEAU_AFFICHAGE = 'Africa/Algiers';

/** « mardi 15 décembre 2026 à 8 h » (heure d'Alger, UTC+1 toute l'année). */
export function libelleOuverture(date: Date): string {
  const jour = new Intl.DateTimeFormat('fr-FR', {
    timeZone: FUSEAU_AFFICHAGE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const parties = new Intl.DateTimeFormat('fr-FR', {
    timeZone: FUSEAU_AFFICHAGE,
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const heures = parties.find((p) => p.type === 'hour')?.value ?? '0';
  const minutes = Number(parties.find((p) => p.type === 'minute')?.value ?? '0');
  const heure = minutes === 0 ? `${Number(heures)} h` : `${Number(heures)} h ${String(minutes).padStart(2, '0')}`;
  return `${jour} à ${heure}`;
}

/** « 15 décembre » (heure d'Alger) : le jour seul, sans année ni heure — « 1er » le premier du mois. */
export function libelleJourOuverture(date: Date): string {
  const parties = new Intl.DateTimeFormat('fr-FR', {
    timeZone: FUSEAU_AFFICHAGE,
    day: 'numeric',
    month: 'long',
  }).formatToParts(date);
  const jour = parties.find((p) => p.type === 'day')?.value ?? '';
  const mois = parties.find((p) => p.type === 'month')?.value ?? '';
  return `${jour === '1' ? '1er' : jour} ${mois}`;
}

export interface Delai {
  jours: number;
  heures: number;
  minutes: number;
  secondes: number;
}

/** Décompose un délai en millisecondes (négatif ramené à zéro). */
export function decomposerDelai(ms: number): Delai {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    jours: Math.floor(total / 86_400),
    heures: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    secondes: total % 60,
  };
}

function pluriel(n: number, singulier: string, plur: string = `${singulier}s`): string {
  return `${n} ${n > 1 ? plur : singulier}`;
}

/** Résumé lu par les lecteurs d'écran : précis à la MINUTE, jamais à la seconde. */
export function resumeALaMinute(ms: number): string {
  const { jours, heures, minutes } = decomposerDelai(ms);
  return `Ouverture dans ${pluriel(jours, 'jour')}, ${pluriel(heures, 'heure')} et ${pluriel(minutes, 'minute')}.`;
}
