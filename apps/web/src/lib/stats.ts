/**
 * Mesure d'audience (Umami auto-hébergé, sans cookie ni donnée personnelle).
 * Tout est inerte sans configuration : `configStats()` renvoie `undefined` et
 * aucune balise n'est émise — c'est le comportement en local et en recette,
 * qui ne doivent jamais fausser les statistiques de production.
 *
 * Variables lues côté serveur (pas de préfixe `NEXT_PUBLIC_`) : elles ne
 * demandent donc pas d'être connues au build.
 */

function lire(nom: string): string | undefined {
  const valeur = process.env[nom]?.trim();
  return valeur === undefined || valeur === '' ? undefined : valeur;
}

export interface ConfigStats {
  /** URL absolue https du script de mesure (ex. https://stats.…/mesure.js). */
  scriptUrl: string;
  /** Identifiant (UUID) du site dans Umami. */
  siteId: string;
  /** Domaines où la mesure est active (`data-domains`), séparés par des virgules. */
  domaines?: string;
}

/**
 * Configuration du suivi, ou `undefined` si l'une des deux valeurs requises
 * manque ou si l'URL du script n'est pas une URL `https:` valide : mieux vaut
 * ne rien charger que charger un script en clair ou mal adressé.
 */
export function configStats(): ConfigStats | undefined {
  const brute = lire('AZZEL_STATS_SCRIPT_URL');
  const siteId = lire('AZZEL_STATS_SITE_ID');
  if (brute === undefined || siteId === undefined) return undefined;

  let url: URL;
  try {
    url = new URL(brute);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:') return undefined;

  const domaines = lire('AZZEL_STATS_DOMAINES');
  return domaines === undefined
    ? { scriptUrl: url.href, siteId }
    : { scriptUrl: url.href, siteId, domaines };
}
