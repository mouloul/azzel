import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Portail d'ouverture du site : tant que `AZZEL_OUVERTURE` est dans le futur,
 * le public ne voit que la page de garde (`/bientot`) ; à l'heure dite le site
 * s'ouvre seul, sans redéploiement.
 *
 * Module isolé et PUR (aucune lecture d'environnement, aucun objet Next) : le
 * proxy (`src/proxy.ts`) lui passe l'état et applique la décision. Le futur
 * proxy multilingue appellera `proxy.ts`-portail en premier, sans rien
 * partager d'autre que ce module.
 *
 * Règles de sûreté :
 *   - variable absente → aucun portail (dev, recette Vercel, tests) ;
 *   - variable présente mais illisible (`demain`, vide, sans fuseau…) → portail
 *     FERMÉ : on ne publie jamais par erreur ;
 *   - le cookie d'aperçu ne porte jamais le secret, seulement son empreinte.
 */

export const OUVERTURE_ENV = 'AZZEL_OUVERTURE';
export const APERCU_SECRET_ENV = 'AZZEL_APERCU_SECRET';
export const APERCU_PARAM = 'apercu';
export const APERCU_COOKIE = 'azzel_apercu';
export const PAGE_GARDE = '/bientot';
/** En dessous, l'aperçu est désactivé : un secret court se devine. */
export const APERCU_SECRET_MIN = 32;

const UN_JOUR_MS = 86_400_000;
/** Plafond de `Retry-After` : au-delà, un client n'a plus de raison d'attendre. */
const RETRY_AFTER_MAX_S = 86_400;
const RETRY_AFTER_INVALIDE_S = 3_600;

/** ISO 8601 avec FUSEAU obligatoire : « 2026-12-15T08:00:00+01:00 » ou « …Z ». */
const FORMAT_ISO_AVEC_FUSEAU =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-](\d{2}):(\d{2}))$/;

/**
 * `Date` NORMALISE au lieu de refuser : « 2026-02-31 » devient le 3 mars,
 * « T24:00 » le lendemain. On contrôle donc chaque composante : une date
 * impossible doit rester « invalide » (portail fermé), jamais ouvrir le site à
 * une autre date.
 */
function composantesPossibles(m: RegExpExecArray): boolean {
  // Groupe absent (secondes, décalage de « Z ») → 0 ; `Number(undefined)` vaudrait NaN.
  const n = (i: number): number => Number(m[i] ?? 0);
  const [annee, mois, jour, heure, minute, seconde, decalageHeures, decalageMinutes] = [
    n(1),
    n(2),
    n(3),
    n(4),
    n(5),
    n(6),
    n(7),
    n(8),
  ];
  if (mois < 1 || mois > 12 || jour < 1) {
    return false;
  }
  // Jour 0 du mois suivant = dernier jour du mois (années bissextiles comprises).
  const joursDuMois = new Date(Date.UTC(annee, mois, 0)).getUTCDate();
  return (
    jour <= joursDuMois &&
    heure < 24 &&
    minute < 60 &&
    seconde < 60 &&
    decalageMinutes < 60 &&
    decalageHeures * 60 + decalageMinutes <= 14 * 60
  );
}

export type Ouverture =
  | { etat: 'absente' }
  | { etat: 'invalide'; brut: string }
  | { etat: 'valide'; date: Date };

/** Lit `AZZEL_OUVERTURE`. `undefined` seul vaut « absente » ; vide ou illisible vaut « invalide ». */
export function lireOuverture(brut: string | undefined): Ouverture {
  if (brut === undefined) {
    return { etat: 'absente' };
  }
  const nettoye = brut.trim();
  const correspondance = FORMAT_ISO_AVEC_FUSEAU.exec(nettoye);
  if (correspondance === null || !composantesPossibles(correspondance)) {
    return { etat: 'invalide', brut };
  }
  const date = new Date(nettoye);
  if (Number.isNaN(date.getTime())) {
    return { etat: 'invalide', brut };
  }
  return { etat: 'valide', date };
}

/** Vrai tant que le public doit être tenu à l'écart. */
export function portailFerme(ouverture: Ouverture, maintenant: Date): boolean {
  switch (ouverture.etat) {
    case 'absente':
      return false;
    case 'invalide':
      return true;
    case 'valide':
      return maintenant.getTime() < ouverture.date.getTime();
  }
}

/** Le secret d'aperçu est exploitable ? (≥ 32 caractères) */
export function secretApercuValide(secret: string | undefined): secret is string {
  return typeof secret === 'string' && secret.length >= APERCU_SECRET_MIN;
}

function sha256(texte: string): Buffer {
  return createHash('sha256').update(texte, 'utf8').digest();
}

/** Valeur du cookie d'aperçu : empreinte SHA-256 (hex) du secret, jamais le secret. */
export function empreinteApercu(secret: string): string {
  return sha256(`azzel-apercu:${secret}`).toString('hex');
}

function egalTempsConstant(a: string, b: string): boolean {
  // Les deux côtés sont ramenés à 32 octets par SHA-256 : aucune fuite de
  // longueur, et `timingSafeEqual` exige des tampons de même taille.
  return timingSafeEqual(sha256(a), sha256(b));
}

/** Le paramètre `?apercu=` correspond-il au secret ? (temps constant, secret ≥ 32 car.) */
export function parametreApercuValide(
  parametre: string | null | undefined,
  secret: string | undefined,
): boolean {
  if (!secretApercuValide(secret) || typeof parametre !== 'string') {
    return false;
  }
  return egalTempsConstant(parametre, secret);
}

/** Le cookie d'aperçu correspond-il à l'empreinte du secret ? (temps constant) */
export function cookieApercuValide(
  cookie: string | null | undefined,
  secret: string | undefined,
): boolean {
  if (!secretApercuValide(secret) || typeof cookie !== 'string') {
    return false;
  }
  return egalTempsConstant(cookie, empreinteApercu(secret));
}

/** Fin de validité du cookie d'aperçu : ouverture + 1 jour (repli : maintenant + 1 jour). */
export function expirationApercu(ouverture: Ouverture, maintenant: Date): Date {
  const base = ouverture.etat === 'valide' ? ouverture.date.getTime() : maintenant.getTime();
  return new Date(base + UN_JOUR_MS);
}

/* --- Chemins ---------------------------------------------------------------- */

const EXTENSION_FINALE = /\.[A-Za-z0-9]+$/;

/** Statique de Next ou fichier public : `/_next/*`, ou dernier segment à extension (hors `/api`). */
export function estFichierStatique(pathname: string): boolean {
  if (pathname === '/_next' || pathname.startsWith('/_next/')) {
    return true;
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return false;
  }
  return EXTENSION_FINALE.test(pathname);
}

export function estPageDeGarde(pathname: string): boolean {
  return pathname === PAGE_GARDE || pathname === `${PAGE_GARDE}/`;
}

export function estApi(pathname: string): boolean {
  return pathname === '/api' || pathname.startsWith('/api/');
}

/** Laissés libres pendant le portail : sonde du moniteur et crons (protégés par `CRON_SECRET`). */
export function estApiLibre(pathname: string): boolean {
  return (
    pathname === '/api/sante' ||
    pathname === '/api/sante/' ||
    pathname.startsWith('/api/cron/')
  );
}

/* --- Décision --------------------------------------------------------------- */

export type DecisionPortail =
  /** Servir normalement. */
  | { type: 'libre' }
  /** Portail ouvert : `/bientot` n'a plus lieu d'être → 307 vers `/`. */
  | { type: 'vers-accueil' }
  /**
   * Aperçu valide : poser le cookie (jusqu'à `expire`) et rediriger sans
   * `?apercu=` — vers `/` si le lien visait la page de garde elle-même.
   */
  | { type: 'apercu'; empreinte: string; expire: Date; versAccueil: boolean }
  /** Page : réécriture interne vers `/bientot`. */
  | { type: 'garde-page' }
  /** API : 503 enveloppe d'erreur + `Retry-After` (secondes). */
  | { type: 'garde-api'; retryApresSecondes: number };

export interface EntreePortail {
  pathname: string;
  /** Valeur de `?apercu=` (null si absent). */
  parametreApercu: string | null;
  /** Valeur du cookie `azzel_apercu` (undefined si absent). */
  cookieApercu: string | undefined;
  maintenant: Date;
  /** `process.env.AZZEL_OUVERTURE` brut. */
  ouvertureBrute: string | undefined;
  /** `process.env.AZZEL_APERCU_SECRET` brut. */
  secretApercu: string | undefined;
}

export function retryApresSecondes(ouverture: Ouverture, maintenant: Date): number {
  if (ouverture.etat !== 'valide') {
    return RETRY_AFTER_INVALIDE_S;
  }
  const restant = Math.ceil((ouverture.date.getTime() - maintenant.getTime()) / 1000);
  return Math.min(Math.max(restant, 1), RETRY_AFTER_MAX_S);
}

export function decider(entree: EntreePortail): DecisionPortail {
  const ouverture = lireOuverture(entree.ouvertureBrute);

  if (!portailFerme(ouverture, entree.maintenant)) {
    // Après l'ouverture, la page de garde renvoie vers l'accueil. Variable
    // absente : aucun portail, rien à rediriger (comportement inchangé).
    return ouverture.etat === 'valide' && estPageDeGarde(entree.pathname)
      ? { type: 'vers-accueil' }
      : { type: 'libre' };
  }

  if (estFichierStatique(entree.pathname)) {
    return { type: 'libre' };
  }

  if (!estApi(entree.pathname) && parametreApercuValide(entree.parametreApercu, entree.secretApercu)) {
    return {
      type: 'apercu',
      empreinte: empreinteApercu(entree.secretApercu as string),
      expire: expirationApercu(ouverture, entree.maintenant),
      versAccueil: estPageDeGarde(entree.pathname),
    };
  }

  if (cookieApercuValide(entree.cookieApercu, entree.secretApercu)) {
    return { type: 'libre' };
  }

  if (estApiLibre(entree.pathname) || estPageDeGarde(entree.pathname)) {
    return { type: 'libre' };
  }

  if (estApi(entree.pathname)) {
    return { type: 'garde-api', retryApresSecondes: retryApresSecondes(ouverture, entree.maintenant) };
  }

  return { type: 'garde-page' };
}
