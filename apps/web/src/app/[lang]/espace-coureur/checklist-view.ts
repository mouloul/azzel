import {
  dictionnaire,
  interpoler,
  LANGUE_PAR_DEFAUT,
  type ChecklistEtat,
  type Langue,
} from '@azzel/shared';

import { statutAffiche, type StatutAffiche } from '@/modules/inscriptions/domain';
import {
  CHECKLIST_PREUVE_INDISPONIBLE,
  CHECKLIST_VALIDATION_APRES_PREUVE,
  CHECKLIST_VALIDATION_EN_ATTENTE,
  CHECKLIST_VALIDATION_EXPIREE,
  type ChecklistPiece,
} from '@/modules/inscriptions/service';

export const BANDEAU_DOSSIER_VALIDE = 'Dossier validé — dossard prêt';

export interface EtatPiece {
  texte: string;
  classe: string;
  /** Explication longue, affichée sous le libellé plutôt que dans la pastille. */
  note?: string;
}

/**
 * Code d'état d'une pièce. Le service le porte (`etat`) ; pour une pièce qui n'en
 * a pas (cache ou serveur plus ancien), il est déduit une dernière fois des
 * textes français historiques — seul endroit où ils sont comparés.
 */
export function codeEtatPiece(piece: ChecklistPiece): ChecklistEtat {
  if (piece.etat !== undefined) {
    return piece.etat;
  }
  if (piece.fait) return 'fait';
  if (piece.motifRefus != null) return 'refuse';
  switch (piece.texteSecondaire) {
    case CHECKLIST_VALIDATION_EXPIREE:
      return 'expiree';
    case CHECKLIST_VALIDATION_EN_ATTENTE:
      return 'en-attente-validation';
    case CHECKLIST_VALIDATION_APRES_PREUVE:
      return 'apres-preuve';
    case CHECKLIST_PREUVE_INDISPONIBLE:
      return 'indisponible';
    default:
      return 'a-faire';
  }
}

const CLE_ETAT = {
  fait: 'fait',
  refuse: 'refuse',
  expiree: 'expiree',
  'a-faire': 'aFaire',
  'en-attente-validation': 'enAttenteValidation',
  'apres-preuve': 'apresPreuve',
  indisponible: 'indisponible',
} as const satisfies Record<ChecklistEtat, string>;

export function etatPiece(
  piece: ChecklistPiece,
  langue: Langue = LANGUE_PAR_DEFAUT,
): EtatPiece {
  const t = dictionnaire(langue).checklist;
  const code = codeEtatPiece(piece);
  const texte = t.etats[CLE_ETAT[code]];
  if (code === 'fait') {
    return { texte, classe: 'checklist-etat checklist-etat--fait' };
  }
  if (code === 'refuse') {
    return { texte, classe: 'checklist-etat checklist-etat--refuse' };
  }
  // Une phrase entière ne tient pas dans une pastille : l'état reste court,
  // l'explication passe en note sous le libellé.
  if (code === 'expiree') {
    return { texte, classe: 'checklist-etat checklist-etat--expire', note: t.noteExpiree };
  }
  return { texte, classe: 'checklist-etat' };
}

/** Libellé d'une pièce dans la langue de la page (en français : celui du service). */
export function libellePiece(piece: ChecklistPiece, langue: Langue): string {
  return langue === LANGUE_PAR_DEFAUT
    ? piece.libelle
    : dictionnaire(langue).checklist.pieces[piece.id];
}

const CLE_ACTION = {
  inscrire: 'inscrire',
  modifier: 'modifier',
  'accepter-documents': 'accepterDocuments',
  'documents-ensemble': 'documentsEnsemble',
  'deposer-preuve': 'deposerPreuve',
  'inscriptions-fermees': 'inscriptionsFermees',
} as const;

/**
 * Libellé de l'action d'une pièce. Hors français, il vient du code d'action ;
 * sans code (ancien serveur), le texte français du service est le dernier recours.
 */
export function libelleAction(
  piece: ChecklistPiece,
  langue: Langue,
  slugEdition: string,
): string | undefined {
  if (piece.actionLabel == null) {
    return undefined;
  }
  if (langue === LANGUE_PAR_DEFAUT || piece.actionCode === undefined) {
    return piece.actionLabel;
  }
  return interpoler(dictionnaire(langue).checklist.actions[CLE_ACTION[piece.actionCode]], {
    slug: slugEdition,
  });
}

export function compteurPieces(
  pieces: readonly ChecklistPiece[],
  langue: Langue = LANGUE_PAR_DEFAUT,
): string {
  const t = dictionnaire(langue).checklist.compteur;
  const faites = pieces.filter((piece) => piece.fait).length;
  return interpoler(faites === 1 ? t.une : t.plusieurs, { faites, total: pieces.length });
}

export function estComplet(pieces: readonly ChecklistPiece[]): boolean {
  return pieces.length > 0 && pieces.every((piece) => piece.fait);
}

const CLE_STATUT: Readonly<Record<string, keyof ReturnType<typeof dictionnaire>['statuts']>> = {
  'en constitution': 'enConstitution',
  'en validation': 'enValidation',
  validé: 'valide',
  refusé: 'refuse',
  'liste d’attente': 'listeAttente',
  expirée: 'expiree',
};

/** Statut du dossier (libellé et pastille) dans la langue de la page. */
export function statutDansLaLangue(status: string, langue: Langue): StatutAffiche {
  const affiche = statutAffiche(status);
  const cle = CLE_STATUT[status];
  if (langue === LANGUE_PAR_DEFAUT || cle === undefined) {
    return affiche;
  }
  return { ...affiche, libelle: dictionnaire(langue).statuts[cle] };
}

/**
 * Libellé d'une catégorie d'âge (`AGE_CATEGORY_LABELS`, français) dans la langue
 * de la page : le libellé français est retrouvé dans le dictionnaire français
 * pour en tirer le code. `null` si la catégorie est inconnue (aucun repli ici).
 */
export function categorieDansLaLangue(libelleFr: string, langue: Langue): string | null {
  const francais = dictionnaire('fr').inscription.form.categories as Record<string, string>;
  const code = Object.keys(francais).find((cle) => francais[cle] === libelleFr);
  if (code === undefined) {
    return null;
  }
  return (dictionnaire(langue).inscription.form.categories as Record<string, string>)[code] ?? null;
}
