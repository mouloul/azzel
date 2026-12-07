import {
  baliseLang,
  dictionnaire,
  directionDe,
  siteColorTokens,
  siteThemeLight,
  type Langue,
} from '@azzel/shared';

import { readAppUrl } from './app-url';

/**
 * Gabarit commun des emails.
 *
 * Un email est décrit UNE fois, sous forme de blocs, puis rendu deux fois : en
 * texte (repli des clients qui n'affichent pas le HTML) et en HTML aux couleurs
 * de la vitrine. Écrire les deux versions à la main finirait par les faire
 * diverger : un lien corrigé d'un côté, oublié de l'autre.
 *
 * Contraintes propres à l'email, qui expliquent la forme du HTML :
 * - mise en page en tableaux et styles en ligne : Gmail retire une partie des
 *   feuilles de style, Outlook ignore flex, grid et max-width ;
 * - aucune image SVG (ni Gmail ni Outlook ne l'affichent) : le logo est un PNG
 *   servi par l'app, et son texte alternatif porte le nom si l'image est bloquée ;
 * - toute valeur venue d'une saisie (prénom, motif de refus, nom d'épreuve)
 *   est échappée : un prénom ne doit pas pouvoir injecter de balises.
 */

/** Langue de rendu d'un e-mail : `fr`, `ar`, `en` (story 13.8) ou `ta` (story 13.10). */
export type LangueEmail = Extract<Langue, 'fr' | 'ar' | 'en' | 'ta'>;

export function langueEmail(langue: Langue | undefined): LangueEmail {
  return langue === 'ar' || langue === 'en' || langue === 'ta' ? langue : 'fr';
}

/** Textes communs en français : les constantes historiques en dérivent. */
const COMMUN_FR = dictionnaire('fr').emails.commun;

export const NOM_EVENEMENT = COMMUN_FR.nomEvenement;

export const LIEU_EVENEMENT = COMMUN_FR.lieu;

export const SIGNATURE_EMAIL = COMMUN_FR.signature;

/** PNG 2× du logo négatif (crème sur forêt), affiché à 216 × 56. */
export const LOGO_EMAIL_PATH = '/charte/logos/aitaissi-logo-email.png';

/** Même PNG avec la marque en arabe, rendu depuis `aitaissi-logo-negatif-ar.svg`. */
export const LOGO_EMAIL_PATH_AR = '/charte/logos/aitaissi-logo-email-ar.png';

/** Même PNG avec la marque en anglais, rendu depuis `aitaissi-logo-negatif-en.svg`. */
export const LOGO_EMAIL_PATH_EN = '/charte/logos/aitaissi-logo-email-en.png';

/** Même PNG avec la marque en amazigh, rendu depuis `aitaissi-logo-negatif-ta.svg`. */
export const LOGO_EMAIL_PATH_TA = '/charte/logos/aitaissi-logo-email-ta.png';

function logoDe(langue: LangueEmail): string {
  if (langue === 'ar') return LOGO_EMAIL_PATH_AR;
  if (langue === 'en') return LOGO_EMAIL_PATH_EN;
  if (langue === 'ta') return LOGO_EMAIL_PATH_TA;
  return LOGO_EMAIL_PATH;
}

/**
 * Isolats bidirectionnels Unicode. Les contenus arabes entourent d'un isolat
 * les valeurs venues d'ailleurs (prénom, épreuve, chiffres) : le gabarit les
 * rend en `<bdi>` ou `<span dir="ltr">` dans le HTML, et le texte brut garde
 * les caractères, que les clients modernes interprètent.
 */
const FSI = '\u2068';
const LRI = '\u2066';
const PDI = '\u2069';

/** Isole une valeur de direction inconnue (prénom, nom d'épreuve) dans un texte arabe. */
export function isolerValeur(valeur: string): string {
  return `${FSI}${valeur}${PDI}`;
}

/** Isole en `ltr` chaque suite de chiffres (dates, heures, montants) d'un texte arabe. */
export function isolerChiffres(texte: string): string {
  return texte.replace(/\d+(?:[:.,/]\d+)*/g, (suite) => `${LRI}${suite}${PDI}`);
}

export type TonEncart = 'neutre' | 'alerte' | 'succes';

export type BlocEmail =
  | { type: 'paragraphe'; texte: string }
  | { type: 'etapes'; intro: string; items: readonly string[] }
  | { type: 'encart'; texte: string; libelle?: string; ton?: TonEncart }
  | { type: 'bouton'; libelle: string; url: string }
  | { type: 'code'; code: string }
  | { type: 'assistance'; libelle: string; telephone: string };

export interface ContenuEmail {
  objet: string;
  /** Texte d'aperçu affiché par la boîte de réception à côté de l'objet. */
  apercu: string;
  surtitre: string;
  titre: string;
  salutation: string;
  blocs: readonly BlocEmail[];
}

export interface EmailRendu {
  subject: string;
  text: string;
  html: string;
}

const COULEURS = {
  fond: siteThemeLight.surface,
  carte: siteThemeLight['surface-raised'],
  bandeau: siteThemeLight['forest-surface'],
  lisere: siteColorTokens.ochre,
  encre: siteThemeLight.ink,
  encreDouce: siteThemeLight['ink-muted'],
  titre: siteThemeLight.heading,
  filet: siteThemeLight.line,
  action: siteThemeLight.action,
  surAction: siteThemeLight['on-action'],
  surForet: siteThemeLight['on-forest'],
  encartFond: siteColorTokens.cream,
  encartNeutre: siteColorTokens.sage,
  encartAlerte: siteColorTokens.ochre,
  encartSucces: siteColorTokens['forest-400'],
} as const;

const POLICE_TEXTE =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const POLICE_TITRE = "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif";

/** Texte arabe : Tahoma et Arial portent les glyphes arabes dans la plupart des clients. */
const POLICE_TEXTE_AR = `Tahoma, Arial, ${POLICE_TEXTE}`;

const POLICE_TITRE_AR = "Tahoma, Arial, 'Segoe UI', sans-serif";

const POLICE_CODE = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Courier New', monospace";

// ---------------------------------------------------------------------------
// Texte
// ---------------------------------------------------------------------------

/** Deux-points : espace avant en français, collé en arabe, en anglais et en amazigh. */
function deuxPoints(langue: LangueEmail): string {
  return langue === 'fr' ? ' :' : ':';
}

function blocEnTexte(bloc: BlocEmail, langue: LangueEmail): string {
  switch (bloc.type) {
    case 'paragraphe':
      return bloc.texte;
    case 'etapes':
      return [bloc.intro, ...bloc.items.map((item, index) => `${index + 1}. ${item}`)].join('\n');
    case 'encart':
      return bloc.libelle === undefined
        ? bloc.texte
        : `${bloc.libelle}${deuxPoints(langue)} ${bloc.texte}`;
    case 'bouton':
      return `${bloc.libelle}${deuxPoints(langue)}\n${bloc.url}`;
    case 'code':
      return bloc.code;
    case 'assistance':
      return `${bloc.libelle}${deuxPoints(langue)} ${bloc.telephone}`;
  }
}

export function rendreEmailTexte(contenu: ContenuEmail, langueDemandee?: Langue): string {
  const langue = langueEmail(langueDemandee);
  const commun = dictionnaire(langue).emails.commun;
  return [
    contenu.salutation,
    ...contenu.blocs.map((bloc) => blocEnTexte(bloc, langue)),
    `${commun.auRevoir}\n${commun.signature}`,
  ].join('\n\n');
}

// ---------------------------------------------------------------------------
// HTML
// ---------------------------------------------------------------------------

export function echapperHtml(valeur: string): string {
  return valeur
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Texte d'un nœud HTML : échappé, puis espaces insécables de la typographie
 * française (avant « : ; ! ? % » », après « « »). Sans elles, un « 100 % » ou
 * un « ? » se retrouve seul en début de ligne sur un écran étroit.
 */
function texteHtml(valeur: string, langue: LangueEmail): string {
  const echappe = echapperHtml(valeur);
  if (langue === 'ar') {
    return echappe
      .replace(new RegExp(`${LRI}([^${PDI}]*)${PDI}`, 'g'), '<span dir="ltr">$1</span>')
      .replace(new RegExp(`${FSI}([^${PDI}]*)${PDI}`, 'g'), '<bdi>$1</bdi>');
  }
  if (langue === 'en' || langue === 'ta') {
    return echappe;
  }
  return echappe.replace(/ ([:;!?%»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');
}

/** Texte brut d'un champ HTML invisible (aperçu) : sans isolats. */
function sansIsolats(valeur: string, langue: LangueEmail): string {
  return langue === 'ar' ? valeur.replace(new RegExp(`[${FSI}${LRI}${PDI}]`, 'g'), '') : valeur;
}

/** Attributs et styles qui varient avec le sens d'écriture ; vides en français. */
interface Sens {
  langue: LangueEmail;
  /** ` dir="rtl"` en arabe, rien en français. */
  dir: string;
  /** `text-align:right;` en arabe, rien en français. */
  alignement: string;
}

function sensDe(langue: LangueEmail): Sens {
  return directionDe(langue) === 'rtl'
    ? { langue, dir: ' dir="rtl"', alignement: 'text-align:right;' }
    : { langue, dir: '', alignement: '' };
}

/** Un espacement de lettres détache les lettres arabes : nul en arabe. */
function espacement(sens: Sens, valeur: string): string {
  return sens.langue === 'ar' ? '0' : valeur;
}

function lienTelephone(telephone: string): string {
  return `tel:${telephone.replace(/[^\d+]/g, '')}`;
}

const STYLE_PARAGRAPHE = 'margin:0 0 16px;';

function couleurEncart(ton: TonEncart): string {
  if (ton === 'alerte') {
    return COULEURS.encartAlerte;
  }
  if (ton === 'succes') {
    return COULEURS.encartSucces;
  }
  return COULEURS.encartNeutre;
}

function etapesEnHtml(intro: string, items: readonly string[], sens: Sens): string {
  const { langue } = sens;
  const lignes = items
    .map(
      (item, index) => `<tr>
<td valign="top" width="36" style="padding:0 0 10px;">
<div style="width:26px;height:26px;line-height:26px;border-radius:13px;background-color:${COULEURS.bandeau};color:${COULEURS.surForet};font-size:13px;font-weight:700;text-align:center;">${index + 1}</div>
</td>
<td valign="top" style="padding:2px 0 10px;${sens.alignement}">${texteHtml(item, langue)}</td>
</tr>`,
    )
    .join('\n');
  return `<p style="${STYLE_PARAGRAPHE}">${texteHtml(intro, langue)}</p>
<table role="presentation"${sens.dir} width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
${lignes}
</table>`;
}

function encartEnHtml(
  texte: string,
  libelle: string | undefined,
  ton: TonEncart,
  sens: Sens,
): string {
  const { langue } = sens;
  const titre =
    libelle === undefined
      ? ''
      : `<div style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:${espacement(sens, '0.12em')};text-transform:uppercase;color:${COULEURS.encreDouce};">${texteHtml(libelle, langue)}</div>`;
  const filet = langue === 'ar' ? 'border-right' : 'border-left';
  return `<table role="presentation"${sens.dir} width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
<tr><td${sens.dir} bgcolor="${COULEURS.encartFond}" style="background-color:${COULEURS.encartFond};${filet}:4px solid ${couleurEncart(ton)};border-radius:4px;padding:14px 16px;${sens.alignement}">
${titre}<div>${texteHtml(texte, langue)}</div>
</td></tr>
</table>`;
}

function boutonEnHtml(libelle: string, url: string, sens: Sens): string {
  const { langue } = sens;
  const href = echapperHtml(url);
  const commun = dictionnaire(langue).emails.commun;
  const lien = `<a href="${href}" target="_blank" style="color:${COULEURS.action};word-break:break-all;">${href}</a>`;
  const police = langue === 'ar' ? POLICE_TEXTE_AR : POLICE_TEXTE;
  return `<table role="presentation"${sens.dir} cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 12px;">
<tr><td bgcolor="${COULEURS.action}" style="background-color:${COULEURS.action};border-radius:6px;">
<a href="${href}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${police};font-size:16px;font-weight:700;letter-spacing:${espacement(sens, '0.04em')};line-height:1.2;color:${COULEURS.surAction};text-decoration:none;border-radius:6px;">${texteHtml(libelle, langue)}</a>
</td></tr>
</table>
<p${sens.dir} style="margin:0 0 20px;font-size:13px;line-height:1.5;color:${COULEURS.encreDouce};${sens.alignement}">${texteHtml(commun.boutonSecours, langue)} ${langue === 'ar' ? `<span dir="ltr">${lien}</span>` : lien}</p>`;
}

function codeEnHtml(code: string, sens: Sens): string {
  // Le code reste en chiffres occidentaux, de gauche à droite, dans toutes les langues.
  const dirCode = sens.langue === 'ar' ? ' dir="ltr"' : '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;">
<tr><td align="center"${dirCode} bgcolor="${COULEURS.encartFond}" style="background-color:${COULEURS.encartFond};border:1px solid ${COULEURS.filet};border-radius:6px;padding:20px 12px;font-family:${POLICE_CODE};font-size:34px;font-weight:700;letter-spacing:0.3em;text-indent:0.3em;color:${COULEURS.titre};">${echapperHtml(code)}</td></tr>
</table>`;
}

function assistanceEnHtml(libelle: string, telephone: string, sens: Sens): string {
  const { langue } = sens;
  const appel = `<a href="${echapperHtml(lienTelephone(telephone))}" style="color:${COULEURS.action};font-weight:700;text-decoration:none;white-space:nowrap;">${echapperHtml(telephone)}</a>`;
  const separateur = langue === 'fr' ? '&nbsp;:' : ':';
  return `<p${sens.dir} style="margin:8px 0 16px;padding:12px 0 0;border-top:1px solid ${COULEURS.filet};font-size:15px;color:${COULEURS.encreDouce};${sens.alignement}">${texteHtml(libelle, langue)}${separateur} ${langue === 'ar' ? `<span dir="ltr">${appel}</span>` : appel}</p>`;
}

function blocEnHtml(bloc: BlocEmail, sens: Sens): string {
  switch (bloc.type) {
    case 'paragraphe':
      return `<p style="${STYLE_PARAGRAPHE}${sens.alignement}">${texteHtml(bloc.texte, sens.langue)}</p>`;
    case 'etapes':
      return etapesEnHtml(bloc.intro, bloc.items, sens);
    case 'encart':
      return encartEnHtml(bloc.texte, bloc.libelle, bloc.ton ?? 'neutre', sens);
    case 'bouton':
      return boutonEnHtml(bloc.libelle, bloc.url, sens);
    case 'code':
      return codeEnHtml(bloc.code, sens);
    case 'assistance':
      return assistanceEnHtml(bloc.libelle, bloc.telephone, sens);
  }
}

export function rendreEmailHtml(contenu: ContenuEmail, langueDemandee?: Langue): string {
  const langue = langueEmail(langueDemandee);
  const sens = sensDe(langue);
  const commun = dictionnaire(langue).emails.commun;
  const police = langue === 'ar' ? POLICE_TEXTE_AR : POLICE_TEXTE;
  const policeTitre = langue === 'ar' ? POLICE_TITRE_AR : POLICE_TITRE;
  const logoUrl = echapperHtml(readAppUrl(logoDe(langue)));
  const policeBarlow = echapperHtml(
    readAppUrl('/charte/fonts/barlow-condensed-latin-700-normal.woff2'),
  );
  const corps = contenu.blocs.map((bloc) => blocEnHtml(bloc, sens)).join('\n');
  return `<!doctype html>
<html lang="${baliseLang(langue)}"${sens.dir}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${echapperHtml(contenu.objet)}</title>
<style>
@font-face{font-family:'Barlow Condensed';font-weight:700;font-style:normal;src:url('${policeBarlow}') format('woff2')}
@media (max-width:600px){.az-carte{padding:28px 20px !important}.az-titre{font-size:28px !important}.az-bandeau{padding:20px !important}}
</style>
</head>
<body${sens.dir} style="margin:0;padding:0;background-color:${COULEURS.fond};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${echapperHtml(sansIsolats(contenu.apercu, langue))}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COULEURS.fond}" style="background-color:${COULEURS.fond};">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td class="az-bandeau"${sens.dir} bgcolor="${COULEURS.bandeau}" style="background-color:${COULEURS.bandeau};border-radius:8px 8px 0 0;padding:24px 32px;${sens.alignement}">
<img src="${logoUrl}" width="216" height="56" alt="${echapperHtml(commun.nomEvenement)}" style="display:block;width:216px;height:56px;border:0;outline:none;text-decoration:none;color:${COULEURS.surForet};font-family:${police};font-size:18px;font-weight:700;">
</td></tr>
<tr><td height="4" bgcolor="${COULEURS.lisere}" style="height:4px;line-height:4px;font-size:0;background-color:${COULEURS.lisere};">&nbsp;</td></tr>
<tr><td class="az-carte"${sens.dir} bgcolor="${COULEURS.carte}" style="background-color:${COULEURS.carte};border:1px solid ${COULEURS.filet};border-top:0;border-radius:0 0 8px 8px;padding:36px 32px 28px;font-family:${police};font-size:16px;line-height:1.6;color:${COULEURS.encre};${sens.alignement}">
<p style="margin:0 0 6px;font-size:13px;font-weight:600;letter-spacing:${espacement(sens, '0.28em')};text-transform:uppercase;color:${COULEURS.action};">${echapperHtml(contenu.surtitre)}</p>
<h1 class="az-titre" style="margin:0 0 24px;font-family:${policeTitre};font-size:34px;line-height:1.1;font-weight:700;text-transform:uppercase;color:${COULEURS.titre};">${texteHtml(contenu.titre, langue)}</h1>
<p style="${STYLE_PARAGRAPHE}${sens.alignement}">${texteHtml(contenu.salutation, langue)}</p>
${corps}
<p style="margin:24px 0 0;${sens.alignement}">${echapperHtml(commun.auRevoir)}<br><strong style="color:${COULEURS.titre};">${echapperHtml(commun.signature)}</strong></p>
</td></tr>
<tr><td align="center"${sens.dir} style="padding:20px 16px 8px;font-family:${police};font-size:12px;line-height:1.6;color:${COULEURS.encreDouce};">
${echapperHtml(commun.nomEvenement)} · ${echapperHtml(commun.lieu)}<br>${echapperHtml(commun.messageAutomatique)}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

export function rendreEmail(contenu: ContenuEmail, langue?: Langue): EmailRendu {
  return {
    subject: contenu.objet,
    text: rendreEmailTexte(contenu, langue),
    html: rendreEmailHtml(contenu, langue),
  };
}
