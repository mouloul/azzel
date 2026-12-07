import {
  cheminLocalise,
  dictionnaire,
  formaterDate,
  formaterDateUtc,
  interpoler,
  type Langue,
} from '@azzel/shared';

import { DEFAULT_APP_URL, readAppUrl } from '@/lib/app-url';
import {
  isolerChiffres,
  isolerValeur,
  langueEmail,
  rendreEmail,
  type ContenuEmail,
  type EmailRendu,
  type LangueEmail,
} from '@/lib/email-gabarit';
import { nomEpreuveTraduit } from '@/lib/nom-epreuve';
import { CONNEXION_PATH } from '@/modules/iam/constants';
import { readEnv } from '@/modules/iam/env';

export { DEFAULT_APP_URL } from '@/lib/app-url';

export const NOTIFICATION_TYPES = [
  'inscription_recue',
  'dossier_valide',
  'dossier_refuse',
  'invitation_volontaire',
  'rappel_j7',
  'rappel_preuve',
  'inscription_expiree',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface InscriptionRecuePayload {
  prenom: string;
  epreuve: string;
  /** Slug de l'épreuve : sert à traduire son nom dans les e-mails hors français. */
  epreuveSlug?: string;
}

export interface DossierValidePayload {
  prenom: string;
  epreuve: string;
  epreuveSlug?: string;
}

export interface DossierRefusePayload {
  prenom: string;
  epreuve: string;
  epreuveSlug?: string;
  motif: string;
}

/** Story 3.1 — invitation volontaire : AUCUN jeton (le lien pointe vers
 * /connexion, connexion par code commune à tous les rôles). */
export interface InvitationVolontairePayload {
  nom: string;
}

/** Story 6.4 — rappel batterie J-7 : date de course au format SQL `YYYY-MM-DD`
 * (date civile, formatée en français lisible au rendu de l'email). */
export interface RappelJ7Payload {
  prenom: string;
  dateCourse: string;
}

export type NotificationPayload =
  | InscriptionRecuePayload
  | DossierValidePayload
  | DossierRefusePayload
  | InvitationVolontairePayload
  | RappelJ7Payload
  | RappelPreuvePayload
  | InscriptionExpireePayload;

/** Rappel de la veille : la limite est un instant ISO, rendu à l'heure d'Alger. */
export interface RappelPreuvePayload {
  coureurId: string;
  prenom: string;
  limite: string;
}

export interface InscriptionExpireePayload {
  coureurId: string;
  prenom: string;
  edition: string;
}

export const ESPACE_COUREUR_PATH = '/espace-coureur';

/**
 * Lien vers l'espace coureur. En arabe, il est préfixé `/ar` ; en français (et en
 * anglais, tant que les gabarits anglais n'existent pas) il reste sans préfixe.
 * Jamais utilisé pour le lien de l'app coureurs (`readRunnersAppUrl`).
 */
export function readEspaceCoureurUrl(langue: Langue = 'fr'): string {
  return readAppUrl(cheminLocalise(langueEmail(langue), ESPACE_COUREUR_PATH));
}

/** Story 3.1 — lien de l'invitation volontaire : la page de connexion unique. */
export function readConnexionUrl(langue: Langue = 'fr'): string {
  return readAppUrl(cheminLocalise(langueEmail(langue), CONNEXION_PATH));
}

/**
 * Story 6.4 — URL publique de l'app coureurs pour le lien du rappel J-7 :
 * `RUNNERS_APP_URL` (repli `APP_URL`), lue serveur-side, jamais codée dur.
 * Une valeur absente/malformée/schéma non cliquable retombe sur le défaut.
 */
export function readRunnersAppUrl(): string {
  const raw = readEnv('RUNNERS_APP_URL') ?? readEnv('APP_URL');
  if (raw !== null) {
    try {
      const base = new URL(raw);
      if (base.protocol === 'http:' || base.protocol === 'https:') {
        return base.toString().replace(/\/+$/, '');
      }
    } catch {
    }
  }
  return DEFAULT_APP_URL;
}

export interface NotificationEmailOptions {
  assistancePhone: string;
  espaceCoureurUrl: string;
  /** Story 3.1 — lien de l'invitation volontaire : page /connexion (sans jeton). */
  connexionUrl: string;
  /** Story 6.4 — lien vers l'app coureurs (RUNNERS_APP_URL, repli APP_URL). */
  runnersAppUrl: string;
  /**
   * Story 13.5 — langue de l'e-mail (défaut `fr`). `en` rend le français tant que
   * les gabarits anglais n'existent pas (13.8). L'invitation volontaire reste en français.
   */
  langue?: Langue;
}

export type BuiltNotificationEmail = EmailRendu;

const FR = dictionnaire('fr').emails;

export const INSCRIPTION_RECUE_SUBJECT = FR.inscriptionRecue.objet;

export const DOSSIER_VALIDE_SUBJECT = FR.dossierValide.objet;

export const DOSSIER_REFUSE_SUBJECT = FR.dossierRefuse.objet;

export const INVITATION_VOLONTAIRE_SUBJECT = 'Azzel — ton accès volontaire';

export const RAPPEL_J7_SUBJECT = FR.rappelJ7.objet;

export const RAPPEL_PREUVE_SUBJECT = FR.rappelPreuve.objet;

export const INSCRIPTION_EXPIREE_SUBJECT = FR.inscriptionExpiree.objet;

/**
 * Échéance rendue à l'heure d'Alger : l'instant est stocké en UTC, mais le
 * coureur vit à l'heure de la course. Lui écrire « 22h59 » le ferait rater
 * d'une heure. Chiffres occidentaux dans toutes les langues (`formats.ts`).
 */
function formaterEcheanceAlger(iso: string, langue: LangueEmail): string | null {
  try {
    return formaterDate(langue, iso, { dateStyle: 'full', timeStyle: 'short' });
  } catch {
    return null;
  }
}

/**
 * Story 6.4 — date de course `YYYY-MM-DD` lisible, ou NULL si la date est
 * invalide/inexistante (aller-retour : 2027-02-31 est rejeté, pas glissé au
 * 3 mars). Lue en UTC : une date civile formatée dans le fuseau du serveur
 * glisserait d'un jour selon l'hôte.
 */
function formaterDateCourse(dateCourse: string, langue: LangueEmail): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateCourse)) {
    const ms = Date.parse(`${dateCourse}T00:00:00.000Z`);
    if (!Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === dateCourse) {
      return formaterDateUtc(langue, new Date(ms).toISOString());
    }
  }
  return null;
}

/**
 * Valeurs insérées dans un texte : en arabe, chaque valeur de direction inconnue
 * (prénom, épreuve, édition) est isolée, et les chiffres des dates restent de
 * gauche à droite. Le français garde les valeurs telles quelles.
 */
function valeurTexte(valeur: string, langue: LangueEmail): string {
  return langue === 'ar' ? isolerValeur(valeur) : valeur;
}

function valeurDate(valeur: string, langue: LangueEmail): string {
  return langue === 'ar' ? isolerChiffres(valeur) : valeur;
}

/** Nom d'épreuve dans la langue de l'e-mail : traduit par slug hors français, sinon le nom stocké. */
function nomEpreuve(
  payload: { epreuve: string; epreuveSlug?: string },
  langue: LangueEmail,
): string {
  const nom = langue === 'fr' ? null : nomEpreuveTraduit(langue, payload.epreuveSlug);
  return valeurTexte(nom ?? payload.epreuve, langue);
}

function contenuNotification(
  type: NotificationType,
  payload: NotificationPayload,
  options: NotificationEmailOptions,
  langue: LangueEmail,
): ContenuEmail {
  const t = dictionnaire(langue).emails;
  const salutation = (prenom: string): string =>
    interpoler(t.commun.salutation, { prenom: valeurTexte(prenom, langue) });

  if (type === 'rappel_preuve') {
    const rappel = payload as RappelPreuvePayload;
    const echeance = formaterEcheanceAlger(rappel.limite, langue);
    const c = t.rappelPreuve;
    return {
      objet: c.objet,
      apercu: c.apercu,
      surtitre: c.surtitre,
      titre: c.titre,
      salutation: salutation(rappel.prenom),
      blocs: [
        { type: 'paragraphe', texte: c.paragraphe },
        {
          type: 'encart',
          ton: 'alerte',
          texte:
            echeance === null
              ? c.sansEcheance
              : interpoler(c.avecEcheance, { echeance: valeurDate(echeance, langue) }),
        },
        { type: 'bouton', libelle: c.bouton, url: options.espaceCoureurUrl },
        { type: 'assistance', libelle: c.assistance, telephone: options.assistancePhone },
      ],
    };
  }

  if (type === 'inscription_expiree') {
    const expiree = payload as InscriptionExpireePayload;
    const c = t.inscriptionExpiree;
    return {
      objet: c.objet,
      apercu: c.apercu,
      surtitre: c.surtitre,
      titre: c.titre,
      salutation: salutation(expiree.prenom),
      blocs: [
        {
          type: 'paragraphe',
          texte: interpoler(c.paragraphe, { edition: valeurTexte(expiree.edition, langue) }),
        },
        { type: 'paragraphe', texte: c.reprise },
        { type: 'encart', texte: c.encart },
        { type: 'bouton', libelle: c.bouton, url: options.espaceCoureurUrl },
        { type: 'assistance', libelle: c.assistance, telephone: options.assistancePhone },
      ],
    };
  }

  if (type === 'rappel_j7') {
    const rappel = payload as RappelJ7Payload;
    const dateLisible = formaterDateCourse(rappel.dateCourse, langue);
    const c = t.rappelJ7;
    return {
      objet: c.objet,
      apercu: c.apercu,
      surtitre: c.surtitre,
      titre: c.titre,
      salutation: salutation(rappel.prenom),
      blocs: [
        {
          type: 'paragraphe',
          texte:
            dateLisible === null
              ? c.courseBientot
              : interpoler(c.courseLe, { date: valeurDate(dateLisible, langue) }),
        },
        {
          type: 'etapes',
          intro: c.introEtapes,
          items: [c.etape1, c.etape2, c.etape3],
        },
        { type: 'paragraphe', texte: c.rappelApplication },
        { type: 'bouton', libelle: c.bouton, url: options.runnersAppUrl },
        { type: 'assistance', libelle: c.assistance, telephone: options.assistancePhone },
      ],
    };
  }

  if (type === 'invitation_volontaire') {
    // Hors périmètre de la 13.5 : l'invitation des volontaires reste en français.
    const invitation = payload as InvitationVolontairePayload;
    return {
      objet: INVITATION_VOLONTAIRE_SUBJECT,
      apercu: 'Bienvenue dans l’équipe des volontaires : voici comment accéder à tes missions.',
      surtitre: 'Volontaires',
      titre: 'Bienvenue dans l’équipe',
      salutation: `Salut ${invitation.nom},`,
      blocs: [
        {
          type: 'paragraphe',
          texte: 'Bienvenue dans l’équipe des volontaires ! Pour accéder à tes missions, ouvre ce lien.',
        },
        { type: 'bouton', libelle: 'Accéder à mes missions', url: options.connexionUrl },
        {
          type: 'paragraphe',
          texte:
            'Connecte-toi avec cette adresse email : tu recevras un code à saisir, pas de mot de passe à retenir.',
        },
        {
          type: 'encart',
          libelle: 'Conseil',
          texte:
            'connecte-toi la veille du jour J, sur le téléphone que tu utiliseras le jour J — ta session y reste ouverte, tu n’auras pas de code à attendre le matin de la course (une connexion sur un autre appareil fermerait la première).',
        },
        {
          type: 'assistance',
          libelle: 'Un souci pour te connecter ? Appelle l’équipe',
          telephone: options.assistancePhone,
        },
      ],
    };
  }

  if (type === 'dossier_refuse') {
    const refuse = payload as DossierRefusePayload;
    const motif = refuse.motif.trim();
    const c = t.dossierRefuse;
    return {
      objet: c.objet,
      apercu: c.apercu,
      surtitre: c.surtitre,
      titre: c.titre,
      salutation: salutation(refuse.prenom),
      blocs: [
        {
          type: 'paragraphe',
          texte: interpoler(c.paragraphe, { epreuve: nomEpreuve(refuse, langue) }),
        },
        ...(motif === ''
          ? []
          : [
              {
                type: 'encart' as const,
                ton: 'alerte' as const,
                libelle: c.libelleMotif,
                texte: motif,
              },
            ]),
        { type: 'paragraphe', texte: c.reprise },
        { type: 'paragraphe', texte: c.place },
        { type: 'bouton', libelle: c.bouton, url: options.espaceCoureurUrl },
        { type: 'assistance', libelle: c.assistance, telephone: options.assistancePhone },
      ],
    };
  }

  if (type === 'dossier_valide') {
    const valide = payload as DossierValidePayload;
    const c = t.dossierValide;
    const epreuve = nomEpreuve(valide, langue);
    return {
      objet: c.objet,
      apercu: interpoler(c.apercu, { epreuve }),
      surtitre: c.surtitre,
      titre: c.titre,
      salutation: salutation(valide.prenom),
      blocs: [
        { type: 'encart', ton: 'succes', texte: interpoler(c.encart, { epreuve }) },
        { type: 'paragraphe', texte: c.rienAFaire },
      ],
    };
  }

  const inscription = payload as InscriptionRecuePayload;
  const c = t.inscriptionRecue;
  return {
    objet: c.objet,
    apercu: c.apercu,
    surtitre: c.surtitre,
    titre: c.titre,
    salutation: salutation(inscription.prenom),
    blocs: [
      {
        type: 'paragraphe',
        texte: interpoler(c.paragraphe, { epreuve: nomEpreuve(inscription, langue) }),
      },
      { type: 'etapes', intro: c.introEtapes, items: [c.etape1, c.etape2] },
      { type: 'bouton', libelle: c.bouton, url: options.espaceCoureurUrl },
    ],
  };
}

export function buildNotificationEmail(
  type: NotificationType,
  payload: NotificationPayload,
  options: NotificationEmailOptions,
): BuiltNotificationEmail {
  // L'invitation volontaire n'est pas traduite : elle part en français quelle
  // que soit la langue demandée.
  const langue = type === 'invitation_volontaire' ? 'fr' : langueEmail(options.langue);
  return rendreEmail(contenuNotification(type, payload, options, langue), langue);
}

function payloadString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === 'string' ? value : '';
}

export function normalizeNotificationPayload(
  type: NotificationType,
  raw: unknown,
): NotificationPayload {
  const record = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  if (type === 'invitation_volontaire') {
    return { nom: payloadString(record, 'nom').trim() };
  }
  if (type === 'rappel_j7') {
    return {
      prenom: payloadString(record, 'prenom').trim(),
      dateCourse: payloadString(record, 'dateCourse').trim(),
    };
  }
  // Ces deux types ne portent ni épreuve ni motif : les ramener à la forme
  // commune perdait l'échéance du rappel et le nom de l'édition (« ton
  // inscription à undefined a expiré »).
  if (type === 'rappel_preuve') {
    return {
      coureurId: payloadString(record, 'coureurId').trim(),
      prenom: payloadString(record, 'prenom').trim(),
      limite: payloadString(record, 'limite').trim(),
    };
  }
  if (type === 'inscription_expiree') {
    return {
      coureurId: payloadString(record, 'coureurId').trim(),
      prenom: payloadString(record, 'prenom').trim(),
      edition: payloadString(record, 'edition').trim(),
    };
  }
  const epreuveSlug = payloadString(record, 'epreuveSlug').trim();
  const base = {
    prenom: payloadString(record, 'prenom').trim(),
    epreuve: payloadString(record, 'epreuve').trim(),
    ...(epreuveSlug === '' ? {} : { epreuveSlug }),
  };
  if (type === 'dossier_refuse') {
    return { ...base, motif: payloadString(record, 'motif').trim() };
  }
  return base;
}
