import { dictionnaire, interpoler, type Langue } from '@azzel/shared';

import {
  langueEmail,
  rendreEmailHtml,
  type ContenuEmail,
  type LangueEmail,
} from '@/lib/email-gabarit';

import { CODE_TTL_MINUTES } from './constants';
import { readEnv, readSmtpUrl } from './env';
import { EmailSendError } from './errors';

export const APP_EMAIL_FROM_DEFAUT = 'Azzel <no-reply@azzel.dz>';

/**
 * Les fournisseurs d'envoi refusent les expéditeurs qu'ils n'ont pas validés :
 * une adresse en dur empêche tout envoi depuis un environnement dont le domaine
 * n'est pas le nôtre, et l'échec se découvre quand quelqu'un attend son code.
 */
export const APP_EMAIL_FROM = readEnv('APP_EMAIL_FROM') ?? APP_EMAIL_FROM_DEFAUT;

/** Objet en français : l'objet réellement envoyé suit la langue (`buildLoginCodeEmail`). */
export const LOGIN_CODE_EMAIL_SUBJECT = dictionnaire('fr').emails.codeConnexion.objet;

export function buildLoginCodeEmailText(code: string, langue?: Langue): string {
  return interpoler(dictionnaire(langueEmail(langue)).emails.codeConnexion.apercu, {
    code,
    minutes: CODE_TTL_MINUTES,
  });
}

function contenuCodeConnexion(code: string, langue: LangueEmail): ContenuEmail {
  const c = dictionnaire(langue).emails.codeConnexion;
  return {
    objet: c.objet,
    apercu: buildLoginCodeEmailText(code, langue),
    surtitre: c.surtitre,
    titre: c.titre,
    salutation: dictionnaire(langue).emails.commun.salutationAnonyme,
    blocs: [
      { type: 'paragraphe', texte: c.intro },
      { type: 'code', code },
      { type: 'paragraphe', texte: interpoler(c.validite, { minutes: CODE_TTL_MINUTES }) },
    ],
  };
}

export function buildLoginCodeEmailHtml(code: string, langue?: Langue): string {
  const langueRendu = langueEmail(langue);
  return rendreEmailHtml(contenuCodeConnexion(code, langueRendu), langueRendu);
}

/** Objet du code de connexion dans la langue de l'e-mail. */
export function buildLoginCodeEmailSubject(langue?: Langue): string {
  return dictionnaire(langueEmail(langue)).emails.codeConnexion.objet;
}

export interface EmailInput {
  to: string;
  subject: string;
  /** Toujours fourni : repli des clients qui n'affichent pas le HTML. */
  text: string;
  html?: string;
  devLog?: () => void;
}

export async function sendEmail(input: EmailInput): Promise<void> {
  const smtpUrl = readSmtpUrl();
  if (!smtpUrl) {
    if (process.env.NODE_ENV === 'production') {
      throw new EmailSendError(new Error('SMTP_URL absente en production'));
    }
    if (input.devLog) {
      input.devLog();
    } else {
      console.info(
        '[email] envoi simulé (SMTP_URL absente) — destinataire %s, objet « %s »',
        input.to,
        input.subject,
      );
    }
    return;
  }
  try {
    const nodemailer = await import('nodemailer');
    const transport = nodemailer.createTransport(smtpUrl);
    await transport.sendMail({
      from: APP_EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.html === undefined ? {} : { html: input.html }),
    });
  } catch (cause) {
    throw new EmailSendError(cause);
  }
}

export async function sendLoginCodeEmail(
  email: string,
  code: string,
  langue?: Langue,
): Promise<void> {
  await sendEmail({
    to: email,
    subject: buildLoginCodeEmailSubject(langue),
    text: buildLoginCodeEmailText(code, langue),
    html: buildLoginCodeEmailHtml(code, langue),
    devLog: () =>
      console.info(
        '[iam] code de connexion pour %s : %s (valable %d minutes)',
        email,
        code,
        CODE_TTL_MINUTES,
      ),
  });
}
