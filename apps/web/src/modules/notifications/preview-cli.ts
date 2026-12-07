import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import nodemailer from 'nodemailer';

import {
  buildLoginCodeEmailHtml,
  buildLoginCodeEmailSubject,
  buildLoginCodeEmailText,
  APP_EMAIL_FROM,
} from '@/modules/iam/email';

import {
  buildNotificationEmail,
  readConnexionUrl,
  readEspaceCoureurUrl,
  readRunnersAppUrl,
  type NotificationPayload,
  type NotificationType,
} from './email-contents';

/**
 * Story 13.5.2 — prévisualisation des e-mails coureurs : envoie chacun des six
 * types de notification et le code de connexion, en français, en arabe, en anglais et en amazigh (`ta`), à un
 * Mailpit local (`bash scripts/dev-mail.sh up`, SMTP 2525, interface 8026).
 * Aucune base ni file d'envoi : le rendu part de payloads factices.
 *
 * Garde-fou : le script refuse tout SMTP qui n'est pas local. Il ne lit pas
 * `SMTP_URL`, pour ne jamais écrire à de vrais coureurs par erreur.
 */

export const PREVIEW_SMTP_URL_DEFAUT = 'smtp://azzel:azzel@localhost:2525';

const HOTES_LOCAUX = new Set(['localhost', '127.0.0.1', '[::1]']);

type PreviewLangue = 'fr' | 'ar' | 'en' | 'ta';

export const PREVIEW_LANGUES: readonly PreviewLangue[] = ['fr', 'ar', 'en', 'ta'];

export const PREVIEW_TYPES: readonly Exclude<NotificationType, 'invitation_volontaire'>[] = [
  'inscription_recue',
  'dossier_valide',
  'dossier_refuse',
  'rappel_j7',
  'rappel_preuve',
  'inscription_expiree',
];

const PRENOMS: Record<PreviewLangue, string> = { fr: 'Yani', ar: 'ياني', en: 'Yani', ta: 'Yani' };

const MOTIFS_REFUS: Record<PreviewLangue, string> = {
  fr: 'Reçu de paiement illisible, merci d’envoyer une photo plus nette.',
  ar: 'الإيصال غير مقروء، يرجى إرسال صورة أوضح.',
  en: 'The payment receipt is unreadable, please send a clearer photo.',
  ta: 'Asekned n lexlaṣ ur yettwaɣri ara, ttxil-k azen-d tawlaft yettbanen mliḥ.',
};

/** Payloads réalistes, par langue : le nom d'épreuve français vient de la base, la traduction du slug. */
function payloadFactice(
  type: (typeof PREVIEW_TYPES)[number],
  langue: PreviewLangue,
): NotificationPayload {
  const prenom = PRENOMS[langue];
  switch (type) {
    case 'inscription_recue':
    case 'dossier_valide':
      return { prenom, epreuve: 'Le 28 km', epreuveSlug: 'longue' };
    case 'dossier_refuse':
      return {
        prenom,
        epreuve: 'Le 28 km',
        epreuveSlug: 'longue',
        motif: MOTIFS_REFUS[langue],
      };
    case 'rappel_j7':
      return { prenom, dateCourse: '2027-03-26' };
    case 'rappel_preuve':
      return { coureurId: 'apercu', prenom, limite: '2027-01-14T22:59:00.000Z' };
    case 'inscription_expiree':
      return { coureurId: 'apercu', prenom, edition: 'Trail Aït Aïssi 2027' };
  }
}

export interface MessageApercu {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Construit les 28 messages (7 e-mails × 4 langues), sans rien envoyer. */
export function construireApercus(): MessageApercu[] {
  const messages: MessageApercu[] = [];
  for (const langue of PREVIEW_LANGUES) {
    const to = `apercu-${langue}@azzel.test`;
    for (const type of PREVIEW_TYPES) {
      const email = buildNotificationEmail(type, payloadFactice(type, langue), {
        assistancePhone: '+213 555 01 02 03',
        espaceCoureurUrl: readEspaceCoureurUrl(langue),
        connexionUrl: readConnexionUrl(langue),
        runnersAppUrl: readRunnersAppUrl(),
        langue,
      });
      messages.push({ to, ...email });
    }
    messages.push({
      to,
      subject: buildLoginCodeEmailSubject(langue),
      text: buildLoginCodeEmailText('123456', langue),
      html: buildLoginCodeEmailHtml('123456', langue),
    });
  }
  return messages;
}

export function lireSmtpApercu(): URL {
  const brut = process.env.PREVIEW_SMTP_URL ?? PREVIEW_SMTP_URL_DEFAUT;
  const url = new URL(brut);
  if (!HOTES_LOCAUX.has(url.hostname)) {
    throw new Error(
      `SMTP non local refusé (${url.hostname}) : la prévisualisation n'écrit que vers Mailpit.`,
    );
  }
  return url;
}

async function main(): Promise<void> {
  const smtp = lireSmtpApercu();
  const transport = nodemailer.createTransport(smtp.toString());
  const messages = construireApercus();
  try {
    for (const message of messages) {
      await transport.sendMail({ from: APP_EMAIL_FROM, ...message });
    }
  } finally {
    transport.close();
  }
  console.info(
    `${messages.length} e-mails envoyés à Mailpit (${smtp.host}) — interface http://localhost:8026`,
  );
}

const invokedDirectly = (() => {
  if (typeof process.argv[1] !== 'string') {
    return false;
  }
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  main().catch((error: unknown) => {
    console.error('Prévisualisation impossible :', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
