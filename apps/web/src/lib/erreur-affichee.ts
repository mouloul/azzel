import {
  libelleErreur,
  libelleRegle,
  type Langue,
  type LibelleErreur,
  type ReglePayload,
  type SousEnsembleErreurs,
  type ValeursErreur,
} from '@azzel/shared';

/**
 * Erreur à afficher pour une réponse d'API (story 13.4.2).
 *
 * - Réponse sans enveloppe lisible (réseau, JSON illisible) : le libellé
 *   `reseau` (`iam.network_error`) de la langue.
 * - `fr` : le message et l'action du serveur, comme avant (repli historique).
 * - Autres langues : le libellé du dictionnaire pour le code ; un code inconnu
 *   donne le repli `<préfixe>.internal_error`, jamais du français du serveur.
 */
export function erreurAffichee(
  payload: unknown,
  options: {
    textes: SousEnsembleErreurs;
    langue: Langue;
    /** Code de l'erreur réseau, côté interface : `iam.network_error`. */
    reseau: string;
    valeurs?: ValeursErreur;
  },
): LibelleErreur {
  const { textes, langue, reseau, valeurs } = options;
  const error =
    typeof payload === 'object' && payload !== null && 'error' in payload
      ? (payload as { error?: { code?: unknown; message?: unknown; action?: unknown } }).error
      : undefined;
  if (langue === 'fr') {
    return typeof error?.message === 'string' && typeof error?.action === 'string'
      ? { message: error.message, action: error.action }
      : libelleErreur(textes, reseau);
  }
  return typeof error?.code === 'string'
    ? libelleErreur(textes, error.code, valeurs)
    : libelleErreur(textes, reseau);
}

type MessagesChamps = Record<string, string>;

/**
 * Messages des champs en erreur d'une réponse `fields` : chaque champ porteur
 * d'une règle (`fields.regles.<champ>`) est rédigé depuis le dictionnaire ; sans
 * règle, le message du serveur en `fr`, le repli générique ailleurs.
 */
export function messagesChampsServeur(
  fields: unknown,
  champs: Readonly<Record<string, unknown>>,
  langue: Langue,
  ordre: readonly string[],
): MessagesChamps {
  const resultat: MessagesChamps = {};
  if (typeof fields !== 'object' || fields === null) {
    return resultat;
  }
  const brut = fields as Record<string, unknown>;
  const regles =
    typeof brut.regles === 'object' && brut.regles !== null
      ? (brut.regles as Record<string, Partial<ReglePayload> | undefined>)
      : {};
  for (const champ of ordre) {
    const message = brut[champ];
    if (typeof message !== 'string') {
      continue;
    }
    const regle = regles[champ];
    if (typeof regle?.regle === 'string') {
      resultat[champ] = libelleRegle(champs, champ, regle.regle, regle.params, langue);
    } else {
      resultat[champ] = langue === 'fr' ? message : libelleRegle(champs, champ, '');
    }
  }
  return resultat;
}
