import type { Dictionnaire } from './fr';
import { interpoler } from './interpoler';

/**
 * Libellés d'erreur par code (story 13.4.2). Le serveur envoie toujours ses
 * messages français dans l'enveloppe (pour `apps/runners` et les tests) ;
 * l'interface web affiche ces libellés, indexés par le code de l'enveloppe.
 */

export type TextesErreurs = Dictionnaire['erreurs'];

/** Sous-ensemble transmis à un composant client : seuls les groupes utiles. */
export type SousEnsembleErreurs = { readonly [K in keyof TextesErreurs]?: TextesErreurs[K] } & {
  /** Toujours présent : son `internal_error` est le dernier repli, jamais un message vide. */
  readonly iam: TextesErreurs['iam'];
};

export interface LibelleErreur {
  message: string;
  action: string;
}

/** Valeurs des jetons `{date}`, `{n}`… d'un libellé. */
export type ValeursErreur = Readonly<Record<string, string | number>>;

/**
 * Règle de validation d'un champ, telle que le serveur la joint au message
 * (`fields.regles.<champ>`) : un code de règle et ses paramètres.
 */
export interface ReglePayload {
  regle: string;
  params?: Record<string, string | number>;
}

type Groupe = Readonly<Record<string, LibelleErreur | undefined>>;

function groupe(textes: SousEnsembleErreurs, nom: string): Groupe | undefined {
  const trouve = (textes as Readonly<Record<string, unknown>>)[nom];
  return typeof trouve === 'object' && trouve !== null ? (trouve as Groupe) : undefined;
}

function estLibelle(valeur: unknown): valeur is LibelleErreur {
  return (
    typeof valeur === 'object' &&
    valeur !== null &&
    typeof (valeur as LibelleErreur).message === 'string' &&
    typeof (valeur as LibelleErreur).action === 'string'
  );
}

/** Groupes essayés, dans l'ordre, quand le préfixe du code n'a pas de `internal_error`. */
const GROUPES_DE_REPLI = ['iam', 'inscriptions'] as const;

/**
 * Message et action d'un code d'enveloppe (`iam.code_invalid`) dans la langue
 * des `textes`. Un code inconnu replie sur `<préfixe>.internal_error`, puis sur
 * celui d'un groupe de repli ; jamais sur une chaîne du serveur.
 */
export function libelleErreur(
  textes: SousEnsembleErreurs,
  code: string,
  valeurs: ValeursErreur = {},
): LibelleErreur {
  const point = code.indexOf('.');
  const prefixe = point === -1 ? '' : code.slice(0, point);
  const nom = point === -1 ? code : code.slice(point + 1);
  const direct = groupe(textes, prefixe)?.[nom];
  if (estLibelle(direct)) {
    return {
      message: interpoler(direct.message, valeurs),
      action: interpoler(direct.action, valeurs),
    };
  }
  for (const candidat of [prefixe, ...GROUPES_DE_REPLI]) {
    const repli = groupe(textes, candidat)?.internal_error;
    if (estLibelle(repli)) {
      return { message: repli.message, action: repli.action };
    }
  }
  return {
    message: textes.iam.internal_error.message,
    action: textes.iam.internal_error.action,
  };
}

type Champs = Readonly<Record<string, unknown>>;

/** Liste « a, b ou c » : les valeurs séparées par des virgules, jointes par la conjonction de la langue. */
function listeLocalisee(brut: string, conjonction: string): string {
  const valeurs = brut.split(',').filter((valeur) => valeur !== '');
  if (valeurs.length <= 1) {
    return valeurs.join('');
  }
  return `${valeurs.slice(0, -1).join(', ')} ${conjonction} ${valeurs[valeurs.length - 1] ?? ''}`;
}

/**
 * Message d'une règle de champ (`telephone` + `format`) dans la langue de
 * `champs`. Le paramètre `liste` (valeurs séparées par des virgules) est mis en
 * forme avec la conjonction de la langue ; une règle inconnue donne le repli
 * générique de la langue.
 */
export function libelleRegle(
  champs: Champs,
  champ: string,
  regle: ReglePayload['regle'],
  params: ReglePayload['params'] = {},
  langue = 'fr',
): string {
  const repli = typeof champs.repli === 'string' ? champs.repli : '';
  const groupeChamp = champs[champ];
  const regles =
    typeof groupeChamp === 'object' && groupeChamp !== null ? (groupeChamp as Champs) : {};
  // Hors français, une règle peut avoir une variante `<règle>_generique` (sans valeur
  // technique du serveur, comme la liste des épreuves).
  const modele = (langue !== 'fr' ? regles[`${regle}_generique`] : undefined) ?? regles[regle];
  if (typeof modele !== 'string') {
    return repli;
  }
  const valeurs: Record<string, string | number> = { ...params };
  if (typeof params.liste === 'string') {
    valeurs.liste = listeLocalisee(
      params.liste,
      typeof champs.conjonctionOu === 'string' ? champs.conjonctionOu : '',
    );
  }
  return interpoler(modele, valeurs);
}
