import { formaterDate, formatLocalDateTime, type Langue } from '@azzel/shared';

/**
 * Date et heure d'un instant (« 2 décembre 2026 à 14:30 ») dans la langue de la
 * page, au fuseau de la course. En `fr`, le format historique du site ; ailleurs,
 * chiffres occidentaux via `formaterDate` (story 13.4.3).
 */
export function dateHeureDansLaLangue(langue: Langue, isoUtc: string): string {
  return langue === 'fr'
    ? formatLocalDateTime(isoUtc)
    : formaterDate(langue, isoUtc, { dateStyle: 'long', timeStyle: 'short' });
}
