// Story 6.1 — contrat JSON du dossier coureur (checklist) partagé entre le
// monolithe web (GET /api/coureur/dossier) et l'app native (@azzel/runners).
// Unique source de vérité : le web rend la checklist en HTML depuis ces mêmes
// types, l'app la consomme en JSON — jamais réinventé localement.

/** Synthèse d'édition servie aux coureurs (checklist, inscriptions). */
export interface EditionSummary {
  id: string;
  slug: string;
  nom: string;
  /**
   * Date exacte, AMORCE de calcul uniquement (âge à la course). Ne pas
   * l'afficher : ce que le public lit est `dateCourseLibelle`, que
   * l'organisation décide de préciser ou non.
   */
  dateCourse: string;
  /** « printemps 2027 » ou « 26 mars 2027 », selon le réglage d'administration. */
  dateCourseLibelle: string;
  /** Même chose, prête pour une phrase : « au printemps 2027 », « le 26 mars 2027 ». */
  dateCoursePhrase: string;
  /**
   * Forme structurée de la date affichée (saison ou date publique), pour la
   * rédiger dans une autre langue que le français (13.4.2). Absente si la date
   * est inconnue ; la date exacte n'y figure que si elle est publique.
   */
  dateCourseDetail?:
    | { genre: 'date'; iso: string }
    | { genre: 'saison'; saison: 'printemps' | 'été' | 'automne' | 'hiver'; annee: number };
  registrationClosesAt: string;
  registrationOpen: boolean;
  /**
   * Annonce de clôture saisie par l'organisation ; null = ne rien afficher.
   * Texte pur, à rendre sans HTML. Optionnel : un cache hors-ligne
   * ancien ne le porte pas. La date exacte reste `registrationClosesAt`.
   */
  messageCloture?: string | null;
}

export type ChecklistPieceId =
  | 'email'
  | 'epreuve'
  | 'decharge'
  | 'reglement'
  | 'preuve'
  | 'validation';

/**
 * État d'une pièce, en code (story 13.4.4) : l'interface en déduit son libellé
 * dans la langue de la page, sans comparer de chaîne française. Optionnel : un
 * cache ou un serveur plus ancien ne le porte pas.
 */
export type ChecklistEtat =
  | 'fait'
  | 'refuse'
  | 'expiree'
  | 'en-attente-validation'
  | 'apres-preuve'
  | 'indisponible'
  | 'a-faire';

/** Action proposée sur une pièce, en code (libellé rédigé par l'interface). */
export type ChecklistActionCode =
  | 'inscrire'
  | 'modifier'
  | 'accepter-documents'
  | 'documents-ensemble'
  | 'deposer-preuve'
  | 'inscriptions-fermees';

export interface ChecklistPiece {
  id: ChecklistPieceId;
  libelle: string;
  fait: boolean;
  /** Code de l'état affiché (les textes français ci-dessous restent produits). */
  etat?: ChecklistEtat;
  /** Code de l'action (`actionLabel` reste le texte français). */
  actionCode?: ChecklistActionCode;
  actionLabel?: string;
  actionHref?: string;
  texteSecondaire?: string;
  motifRefus?: string;
}

export interface ChecklistRecap {
  epreuve: string;
  /** Slug de l'épreuve : l'interface traduit le nom hors français. */
  epreuveSlug?: string;
  distanceKm: number;
  categorieAge: string;
  tshirt: string;
  contactUrgenceNom: string;
  contactUrgenceTelephone: string;
  /** Voir EditionSummary.dateCourse : amorce de calcul, jamais affichée. */
  dateCourse: string;
  dateCourseLibelle: string;
}

export interface ChecklistState {
  edition: EditionSummary | null;
  pieces: ChecklistPiece[];
  recap: ChecklistRecap | null;
  /**
   * Statut STOCKÉ du dossier (null sans inscription). Brut à dessein : le
   * libellé affiché dépend aussi de la preuve (pièce « preuve »), et chaque
   * surface — web, application — l'habille à sa façon.
   */
  statut?: string | null;
}
