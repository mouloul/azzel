import { LANGUE_PAR_DEFAUT, estLangue, type Langue } from '@azzel/shared';

/**
 * Langue annoncée par le corps d'une requête API (`langue`), validée par
 * `estLangue`. Champ absent : `undefined` (les clients natifs n'envoient rien et
 * gardent le comportement actuel). Valeur invalide : français.
 */
export function langueDuCorps(body: unknown): Langue | undefined {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return undefined;
  }
  const valeur = (body as { langue?: unknown }).langue;
  if (valeur === undefined || valeur === null) {
    return undefined;
  }
  return estLangue(valeur) ? valeur : LANGUE_PAR_DEFAUT;
}
