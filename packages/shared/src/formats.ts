import { FUSEAU_PRODUIT } from './datetime';
import type { Langue } from './langues';

/**
 * Formats de dates et de nombres par langue (story 13.3.1).
 *
 * - `fr` : `fr-FR`, sortie identique aux formats historiques du site.
 * - `ar` : `ar-DZ` en chiffres occidentaux (0-9) — dossards, temps, distances et
 *   dates restent lisibles de la même façon qu'en français.
 * - `en` : `en-GB`, mêmes options que l'arabe.
 * - `ta` : `fr-FR` — décision PO du 07/12/2026 : sur les pages amazighes, les
 *   dates et les nombres s'affichent comme en français.
 *
 * Les dates sont toujours rendues dans le fuseau produit (Alger), jamais celui
 * du serveur ni du navigateur.
 */
const LOCALES: Readonly<Record<Langue, string>> = {
  fr: 'fr-FR',
  ar: 'ar-DZ',
  en: 'en-GB',
  ta: 'fr-FR',
};

/** Étiquette BCP 47 passée à `Intl` pour une langue. */
export function localeDe(langue: Langue): string {
  return LOCALES[langue];
}

/** Le français garde ses options d'origine ; `ar` et `en` forcent les chiffres 0-9. */
function chiffresOccidentaux(langue: Langue): { numberingSystem?: string } {
  return langue === 'fr' || langue === 'ta' ? {} : { numberingSystem: 'latn' };
}

function versDate(isoUtc: string): Date {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Horodatage ISO 8601 UTC invalide : ${isoUtc}`);
  }
  return date;
}

/** Nombre formaté selon la langue (séparateurs de la langue, chiffres 0-9). */
export function formaterNombre(
  langue: Langue,
  valeur: number,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(localeDe(langue), {
    ...chiffresOccidentaux(langue),
    ...options,
  }).format(valeur);
}

/**
 * Cycle de 24 h imposé dès que les options demandent une heure sans cycle
 * explicite : `ar-DZ` est en 12 h par défaut (« 01:30 م »), ambigu pour une
 * heure de départ, alors que `fr-FR` et `en-GB` rendent « 13:30 ».
 */
function cycle24h(options: Intl.DateTimeFormatOptions): { hourCycle?: 'h23' } {
  const demandeUneHeure = options.hour !== undefined || options.timeStyle !== undefined;
  return demandeUneHeure && options.hourCycle === undefined && options.hour12 === undefined
    ? { hourCycle: 'h23' }
    : {};
}

/** Date longue (« 2 mai 2027 ») dans le fuseau produit ; `options` remplace le style. */
export function formaterDate(
  langue: Langue,
  isoUtc: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'long' },
): string {
  return new Intl.DateTimeFormat(localeDe(langue), {
    ...chiffresOccidentaux(langue),
    ...cycle24h(options),
    ...options,
    timeZone: FUSEAU_PRODUIT,
  }).format(versDate(isoUtc));
}

/**
 * Date longue lue en UTC (et non à Alger) : celle des dates « calendaires »
 * stockées à minuit UTC ou annoncées telles quelles (clôture des inscriptions,
 * story 13.4.2). En `fr`, identique à `formatDateFrUtc` du domaine inscriptions.
 */
export function formaterDateUtc(langue: Langue, isoUtc: string): string {
  return new Intl.DateTimeFormat(localeDe(langue), {
    ...chiffresOccidentaux(langue),
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(versDate(isoUtc));
}

/** Heure HH:MM dans le fuseau produit. */
export function formaterHeure(langue: Langue, isoUtc: string): string {
  return new Intl.DateTimeFormat(localeDe(langue), {
    ...chiffresOccidentaux(langue),
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: FUSEAU_PRODUIT,
  }).format(versDate(isoUtc));
}
