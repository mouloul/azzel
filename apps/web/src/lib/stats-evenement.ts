/**
 * Événements de conversion pour la mesure d'audience (Umami). Helper CLIENT.
 *
 * Ne lève jamais : sans script de mesure (local, recette, bloqueur de
 * publicité), l'appel ne fait rien — la mesure ne doit jamais casser le métier.
 * Ne JAMAIS passer de donnée personnelle en paramètre (email, nom, téléphone,
 * numéro de dossard, identifiant de compte) : seulement des libellés
 * techniques (« inscription-envoyee », « parcours=28km »).
 */

type DonneesEvenement = Record<string, string | number | boolean>;

interface UmamiGlobal {
  track?: (nom: string, donnees?: DonneesEvenement) => unknown;
}

export function suivreEvenement(nom: string, donnees?: DonneesEvenement): void {
  try {
    if (typeof window === 'undefined') return;
    const umami = (window as unknown as { umami?: UmamiGlobal }).umami;
    if (typeof umami?.track !== 'function') return;
    umami.track(nom, donnees);
  } catch {
    // La mesure ne casse jamais le métier.
  }
}
