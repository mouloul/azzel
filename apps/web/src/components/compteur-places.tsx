import { dictionnaire, interpoler, type Langue } from '@azzel/shared';

import type { PlacesState } from '@/modules/inscriptions/service';

/**
 * Compteur du contingent de dossards.
 *
 * Muet tant qu'il reste plus de places que le seuil réglé par l'organisation :
 * annoncer « 580 places restantes » le premier jour dit surtout que personne
 * ne s'est inscrit. Muet aussi quand la base ne répond pas — un compteur
 * absent vaut mieux qu'un chiffre faux.
 *
 * « Complet » n'est pas une fin de non-recevoir : les inscriptions continuent,
 * en liste d'attente. Le libellé le dit, sinon le visiteur repart.
 */
export function CompteurPlaces({
  places,
  langue = 'fr',
}: {
  places: PlacesState;
  /** Langue de la page ; le français par défaut (page d'inscription, 13.4). */
  langue?: Langue;
}) {
  if (!places.afficher) {
    return null;
  }
  const textes = dictionnaire(langue).vitrine.compteurPlaces;

  if (places.complet) {
    return (
      <p className="compteur-places compteur-places--complet">
        <strong>{textes.complet}</strong>
        {` — ${textes.listeAttente}`}
      </p>
    );
  }

  // Phrase assemblée en une seule chaîne : interpolée morceau par morceau,
  // React la découpe en nœuds séparés et elle devient introuvable dans le HTML.
  const pluriel = places.restantes > 1;
  const valeurs = { n: places.restantes, capacite: places.capacite };
  return (
    <p className="compteur-places">
      <strong>
        {interpoler(pluriel ? textes.restantesPlusieurs : textes.restantesUne, valeurs)}
      </strong>
      {interpoler(pluriel ? textes.disponiblePlusieurs : textes.disponibleUne, valeurs)}
    </p>
  );
}
