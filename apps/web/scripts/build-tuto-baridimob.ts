/**
 * Génère l'infographie « Payer avec BaridiMob » aux couleurs du site :
 *   public/charte/tuto/tuto-baridimob.svg         (écran large, 1600 × 1000)
 *   public/charte/tuto/tuto-baridimob-mobile.svg  (téléphone, 1080 × hauteur variable)
 *
 * Image autonome : les polices de la charte sont embarquées en data URI, car un
 * SVG chargé par <img> ne peut récupérer aucune ressource externe — sans cela
 * il retomberait sur Arial et perdrait l'identité du site.
 *
 * Les maquettes d'écran sont schématiques : elles montrent où toucher, pas une
 * copie de l'application, et ne portent aucune valeur (RIP, montant) qui
 * pourrait contredire les données réelles affichées sur la page.
 *
 * Régénérer : pnpm -F @azzel/web tuto:build
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const POLICES = path.join(RACINE, 'public/charte/fonts');
const SORTIE = path.join(RACINE, 'public/charte/tuto');

// Palette de la charte (packages/shared, siteTokens) — figée ici car l'image
// ne voit pas les variables CSS de la page.
const C = {
  foret: '#183A2B',
  foret800: '#122C20',
  foret600: '#24503C',
  foret400: '#2F6A4F',
  vertAltitude: '#8FD4A8',
  succes: '#187A3C',
  ocre: '#C8742B',
  ocre300: '#D98A45',
  action: '#9E5418',
  sauge: '#8FA58A',
  creme: '#F4F0E6',
  sable: '#E6E1D4',
  anthracite: '#2A2B2E',
  encreDouce: '#5D6058',
  filet: '#8A857A',
  blanc: '#FFFFFF',
};

const DISPLAY = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const CORPS = "Inter, Arial, sans-serif";

function esc(texte: string): string {
  return texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Coupe un texte en lignes d'au plus `max` caractères, sans casser les mots. */
function couper(texte: string, max: number): string[] {
  const lignes: string[] = [];
  let courante = '';
  const insecable = texte
    .replaceAll('« ', '«\u00a0')
    .replaceAll(' »', '\u00a0»')
    .replaceAll(' :', '\u00a0:');
  for (const mot of insecable.split(' ')) {
    const essai = courante === '' ? mot : `${courante} ${mot}`;
    if (essai.length > max && courante !== '') {
      lignes.push(courante);
      courante = mot;
    } else {
      courante = essai;
    }
  }
  if (courante !== '') lignes.push(courante);
  return lignes;
}

function texte(
  x: number,
  y: number,
  contenu: string,
  o: { taille: number; police?: string; graisse?: number; couleur?: string; ancre?: string; espacement?: number },
): string {
  return `<text x="${x}" y="${y}" font-family="${o.police ?? CORPS}" font-size="${o.taille}" font-weight="${o.graisse ?? 600}" fill="${o.couleur ?? C.anthracite}"${o.ancre ? ` text-anchor="${o.ancre}"` : ''}${o.espacement ? ` letter-spacing="${o.espacement}"` : ''}>${esc(contenu)}</text>`;
}

/* ------------------------------------------------------------------------ */
/* Maquettes d'écran — repère local 152 × 300 (l'écran du téléphone).         */
/* ------------------------------------------------------------------------ */

const EW = 152;

/** Halo ocre + point de toucher : désigne l'élément à toucher. */
function toucher(x: number, y: number, w: number, h: number): string {
  return [
    `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="9" fill="none" stroke="${C.ocre}" stroke-width="3"/>`,
    `<circle cx="${x + w - 6}" cy="${y + h + 2}" r="11" fill="${C.ocre}" fill-opacity="0.3"/>`,
    `<circle cx="${x + w - 6}" cy="${y + h + 2}" r="5.5" fill="${C.ocre}"/>`,
  ].join('');
}

function barreApp(titre: string, retour = true): string {
  return [
    `<rect x="0" y="0" width="${EW}" height="44" fill="${C.foret}"/>`,
    retour
      ? `<path d="M14 22 l7 -7 M14 22 l7 7" stroke="${C.creme}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`
      : '',
    texte(retour ? 30 : EW / 2, 27, titre, {
      taille: 12,
      graisse: 600,
      couleur: C.creme,
      ancre: retour ? undefined : 'middle',
    }),
  ].join('');
}

function bouton(y: number, libelle: string, actif: boolean): string {
  const x = 14;
  const w = EW - 28;
  return [
    `<rect x="${x}" y="${y}" width="${w}" height="30" rx="7" fill="${C.foret}"/>`,
    texte(EW / 2, y + 19.5, libelle, { taille: 11, graisse: 600, couleur: C.creme, ancre: 'middle' }),
    actif ? toucher(x, y, w, 30) : '',
  ].join('');
}

function champ(y: number, contenu: string, actif: boolean, etiquette?: string): string {
  const x = 14;
  const w = EW - 28;
  return [
    etiquette ? texte(x, y - 7, etiquette, { taille: 9.5, graisse: 600, couleur: C.encreDouce }) : '',
    `<rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="${C.blanc}" stroke="${C.filet}" stroke-width="1"/>`,
    texte(x + 9, y + 19.5, contenu, { taille: 11, graisse: 500, couleur: C.anthracite }),
    actif ? toucher(x, y, w, 30) : '',
  ].join('');
}

function ligneMenu(y: number, libelle: string, actif: boolean): string {
  const x = 10;
  const w = EW - 20;
  return [
    `<rect x="${x}" y="${y}" width="${w}" height="32" rx="6" fill="${C.blanc}"/>`,
    `<rect x="${x + 8}" y="${y + 9}" width="14" height="14" rx="3.5" fill="${C.foret400}" fill-opacity="0.85"/>`,
    texte(x + 30, y + 20.5, libelle, { taille: 10, graisse: actif ? 700 : 500, couleur: C.anthracite }),
    actif ? toucher(x, y, w, 32) : '',
  ].join('');
}

function barresGrises(y: number, largeurs: number[]): string {
  return largeurs
    .map((l, i) => `<rect x="14" y="${y + i * 14}" width="${l}" height="7" rx="3.5" fill="${C.sable}"/>`)
    .join('');
}

function coche(cx: number, cy: number, r: number): string {
  return [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.succes}"/>`,
    `<path d="M${cx - r * 0.42} ${cy + r * 0.02} l${r * 0.3} ${r * 0.3} l${r * 0.56} ${-r * 0.58}" stroke="${C.blanc}" stroke-width="${r * 0.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  ].join('');
}

const ECRANS: Record<number, () => string> = {
  1: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.foret}"/>`,
      `<rect x="${EW / 2 - 22}" y="34" width="44" height="44" rx="11" fill="${C.creme}"/>`,
      `<path d="M${EW / 2 - 11} 64 l11 -17 l11 17 z" fill="${C.foret}"/>`,
      `<path d="M${EW / 2 - 4} 64 l8 -10 l8 10 z" fill="${C.ocre}"/>`,
      texte(EW / 2, 98, 'BaridiMob', { taille: 15, police: DISPLAY, graisse: 700, couleur: C.creme, ancre: 'middle' }),
      `<rect x="14" y="112" width="${EW - 28}" height="24" rx="6" fill="${C.creme}" fill-opacity="0.15"/>`,
      `<rect x="14" y="142" width="${EW - 28}" height="24" rx="6" fill="${C.creme}" fill-opacity="0.15"/>`,
      `<rect x="14" y="178" width="${EW - 28}" height="30" rx="7" fill="${C.ocre}"/>`,
      texte(EW / 2, 197.5, 'Se connecter', { taille: 11, graisse: 700, couleur: C.anthracite, ancre: 'middle' }),
      toucher(14, 178, EW - 28, 30),
    ].join(''),
  2: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.sable}"/>`,
      barreApp('BaridiMob', false),
      ligneMenu(56, 'Mes comptes', false),
      ligneMenu(96, 'Virements', true),
      ligneMenu(136, 'Paiements', false),
      ligneMenu(176, 'Services', false),
    ].join(''),
  3: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.sable}"/>`,
      barreApp('Virements'),
      ligneMenu(56, 'Vers un compte CCP', true),
      ligneMenu(96, 'Vers une banque', false),
      ligneMenu(136, 'Autres virements', false),
    ].join(''),
  4: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('Virement vers CCP'),
      champ(80, '0079 ···· ···· ··', true, 'RIP du bénéficiaire'),
      bouton(140, 'Suivant', false),
    ].join(''),
  5: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('Vérification'),
      coche(EW / 2, 86, 20),
      texte(EW / 2, 130, 'Bénéficiaire', { taille: 10, graisse: 600, couleur: C.encreDouce, ancre: 'middle' }),
      `<rect x="22" y="140" width="${EW - 44}" height="28" rx="6" fill="${C.blanc}" stroke="${C.ocre}" stroke-width="3"/>`,
      `<rect x="34" y="151" width="${EW - 68}" height="7" rx="3.5" fill="${C.anthracite}" fill-opacity="0.7"/>`,
      bouton(188, 'Suivant', false),
    ].join(''),
  6: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('Montant'),
      champ(80, '····· DA', true, 'Montant du virement'),
      bouton(140, 'Suivant', false),
    ].join(''),
  7: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('Récapitulatif'),
      texte(14, 70, 'Bénéficiaire', { taille: 9.5, graisse: 600, couleur: C.encreDouce }),
      barresGrises(78, [96]),
      texte(14, 108, 'Montant', { taille: 9.5, graisse: 600, couleur: C.encreDouce }),
      barresGrises(116, [64]),
      texte(14, 146, 'Compte débité', { taille: 9.5, graisse: 600, couleur: C.encreDouce }),
      barresGrises(154, [84]),
      bouton(184, 'Confirmer', true),
    ].join(''),
  8: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('Code de sécurité'),
      texte(EW / 2, 76, 'Saisis ton code', { taille: 10, graisse: 600, couleur: C.encreDouce, ancre: 'middle' }),
      ...[0, 1, 2, 3].map((i) => {
        const x = 22 + i * 28;
        return `<rect x="${x}" y="88" width="22" height="28" rx="5" fill="${C.blanc}" stroke="${C.filet}"/><circle cx="${x + 11}" cy="102" r="4" fill="${C.anthracite}"/>`;
      }),
      bouton(140, 'Valider', true),
    ].join(''),
  9: () =>
    [
      `<rect x="0" y="0" width="${EW}" height="300" fill="${C.creme}"/>`,
      barreApp('BaridiMob', false),
      coche(EW / 2, 96, 26),
      texte(EW / 2, 144, 'Virement effectué', { taille: 12, graisse: 700, couleur: C.anthracite, ancre: 'middle' }),
      `<rect x="14" y="166" width="${EW - 28}" height="30" rx="7" fill="${C.foret}"/>`,
      `<path d="M27 175 v9 m-4 -4 l4 4 l4 -4 M22 189 h10" stroke="${C.creme}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      texte(EW / 2 + 9, 185, 'Télécharger le reçu', { taille: 9.5, graisse: 600, couleur: C.creme, ancre: 'middle' }),
      toucher(14, 166, EW - 28, 30),
    ].join(''),
};

/** Téléphone 168 × 316 (cadre + écran 152 × 300), origine en haut à gauche. */
function telephone(etape: number, id: string): string {
  return [
    `<rect x="0" y="0" width="168" height="316" rx="26" fill="${C.anthracite}"/>`,
    `<g transform="translate(8 8)"><clipPath id="ecran-${id}"><rect width="${EW}" height="300" rx="19"/></clipPath><g clip-path="url(#ecran-${id})">${ECRANS[etape]!()}</g></g>`,
    `<rect x="62" y="13" width="44" height="8" rx="4" fill="${C.anthracite}"/>`,
  ].join('');
}

/* ------------------------------------------------------------------------ */
/* Étapes, cartes et composition.                                            */
/* ------------------------------------------------------------------------ */

const ETAPES: readonly string[] = [
  'Ouvre BaridiMob et connecte-toi',
  'Va dans la rubrique « Virements »',
  'Choisis le virement vers un compte CCP',
  'Saisis le RIP du bénéficiaire',
  'Vérifie le nom du bénéficiaire',
  'Saisis le montant exact',
  'Relis le récapitulatif',
  'Confirme avec ton code de sécurité',
  'Télécharge le reçu du virement',
];

function pastille(cx: number, cy: number, r: number, n: number): string {
  return [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.action}"/>`,
    texte(cx, cy + r * 0.36, String(n), { taille: r * 1.05, police: DISPLAY, graisse: 800, couleur: C.blanc, ancre: 'middle' }),
  ].join('');
}

/** Carte verticale (écran large) : pastille + légende en haut, téléphone rogné en bas. */
function carteVerticale(x: number, y: number, w: number, h: number, n: number): string {
  const lignes = couper(ETAPES[n - 1]!, 19);
  const echelle = 0.98;
  const px = (w - 168 * echelle) / 2;
  return [
    `<g transform="translate(${x} ${y})">`,
    `<clipPath id="carte-${n}"><rect width="${w}" height="${h}" rx="18"/></clipPath>`,
    `<rect width="${w}" height="${h}" rx="18" fill="${C.creme}"/>`,
    `<g clip-path="url(#carte-${n})">`,
    `<rect x="0" y="${h - 170}" width="${w}" height="170" fill="${C.sable}"/>`,
    `<g transform="translate(${px} 98) scale(${echelle})">${telephone(n, `l${n}`)}</g>`,
    `</g>`,
    pastille(40, 42, 22, n),
    ...lignes.map((l, i) => texte(74, 36 + i * 22, l, { taille: 17, graisse: 700, couleur: C.foret })),
    `</g>`,
  ].join('');
}

/** Carte horizontale (téléphone) : légende à gauche, téléphone rogné à droite. */
function carteHorizontale(x: number, y: number, w: number, h: number, n: number): string {
  const lignes = couper(ETAPES[n - 1]!, 18);
  const echelle = 1.45;
  return [
    `<g transform="translate(${x} ${y})">`,
    `<clipPath id="carte-m-${n}"><rect width="${w}" height="${h}" rx="26"/></clipPath>`,
    `<rect width="${w}" height="${h}" rx="26" fill="${C.creme}"/>`,
    `<g clip-path="url(#carte-m-${n})">`,
    `<rect x="${w - 330}" y="0" width="330" height="${h}" fill="${C.sable}"/>`,
    `<g transform="translate(${w - 165 - 84 * echelle} 40) scale(${echelle})">${telephone(n, `m${n}`)}</g>`,
    `</g>`,
    pastille(78, 84, 42, n),
    ...lignes.map((l, i) => texte(44, 178 + i * 52, l, { taille: 44, graisse: 700, couleur: C.foret })),
    `</g>`,
  ].join('');
}

function recu(x: number, y: number, e: number): string {
  const l = (dy: number, w: number) =>
    `<rect x="${x + 16 * e}" y="${y + dy * e}" width="${w * e}" height="${5 * e}" rx="${2.5 * e}" fill="${C.action}" fill-opacity="0.45"/>`;
  return [
    `<path d="M${x} ${y} h${90 * e} v${104 * e} l${-11.25 * e} ${-8 * e} l${-11.25 * e} ${8 * e} l${-11.25 * e} ${-8 * e} l${-11.25 * e} ${8 * e} l${-11.25 * e} ${-8 * e} l${-11.25 * e} ${8 * e} l${-11.25 * e} ${-8 * e} l${-11.25 * e} ${8 * e} z" fill="${C.creme}"/>`,
    l(18, 40),
    l(32, 58),
    l(46, 50),
    `<rect x="${x + 16 * e}" y="${y + 62 * e}" width="${58 * e}" height="${16 * e}" rx="${3 * e}" fill="none" stroke="${C.ocre}" stroke-width="${2.5 * e}"/>`,
    `<text x="${x + 45 * e}" y="${y + 74 * e}" font-family="${DISPLAY}" font-size="${11 * e}" font-weight="800" fill="${C.action}" text-anchor="middle">N° 0000</text>`,
  ].join('');
}

function carteImportant(x: number, y: number, w: number, h: number, mobile: boolean): string {
  const t = mobile ? 2 : 1;
  const max = mobile ? 34 : 26;
  const garde = couper('Garde le reçu du virement : c’est ta preuve de paiement.', max);
  const suite = couper('Reviens sur cette page, saisis son numéro de transaction et dépose la photo du reçu.', max);
  const xTexte = 24 * t;
  let yc = 104 * t;
  const blocs: string[] = [];
  for (const l of garde) {
    blocs.push(texte(xTexte, yc, l, { taille: 16 * t, graisse: 700, couleur: C.creme }));
    yc += 22 * t;
  }
  yc += 10 * t;
  for (const l of suite) {
    blocs.push(texte(xTexte, yc, l, { taille: 14 * t, graisse: 500, couleur: C.sable }));
    yc += 20 * t;
  }
  const er = mobile ? 1.9 : 0.7;
  return [
    `<g transform="translate(${x} ${y})">`,
    `<rect width="${w}" height="${h}" rx="${mobile ? 26 : 18}" fill="${C.action}"/>`,
    `<circle cx="${40 * t}" cy="${44 * t}" r="${20 * t}" fill="${C.creme}"/>`,
    texte(40 * t, 53 * t, 'i', { taille: 28 * t, police: DISPLAY, graisse: 800, couleur: C.action, ancre: 'middle' }),
    texte(74 * t, 54 * t, 'IMPORTANT', { taille: 28 * t, police: DISPLAY, graisse: 800, couleur: C.creme, espacement: 1.5 * t }),
    ...blocs,
    mobile ? recu(w - 90 * er - 44, 40, er) : recu(w - 90 * er - 20, h - 104 * er - 16, er),
    `</g>`,
  ].join('');
}

async function symbole(): Promise<string> {
  const brut = await readFile(path.join(RACINE, 'public/charte/logos/aitaissi-symbole-negatif.svg'), 'utf8');
  // Contenu intérieur seulement, réinjecté dans un <svg> imbriqué dimensionné.
  return brut.replace(/^.*?<svg[^>]*>/s, '').replace(/<\/svg>\s*$/s, '');
}

function montagnes(w: number, h: number, base: number): string {
  const p = (pts: [number, number][]) =>
    `M0 ${h} ` + pts.map(([x, y]) => `L${(x * w).toFixed(0)} ${(base + y * (h - base)).toFixed(0)}`).join(' ') + ` L${w} ${h} Z`;
  return [
    `<path d="${p([[0, 0.45], [0.12, 0.2], [0.22, 0.38], [0.34, 0.05], [0.47, 0.34], [0.58, 0.18], [0.7, 0.4], [0.83, 0.1], [1, 0.36]])}" fill="${C.foret600}" fill-opacity="0.55"/>`,
    `<path d="${p([[0, 0.7], [0.15, 0.48], [0.3, 0.62], [0.44, 0.4], [0.6, 0.6], [0.76, 0.44], [0.9, 0.58], [1, 0.5]])}" fill="${C.foret400}" fill-opacity="0.45"/>`,
  ].join('');
}

async function polices(): Promise<string> {
  const faces: [string, number, string][] = [
    ['Barlow Condensed', 700, 'barlow-condensed-latin-700-normal.woff2'],
    ['Barlow Condensed', 800, 'barlow-condensed-latin-800-normal.woff2'],
    ['Inter', 500, 'inter-latin-500-normal.woff2'],
    ['Inter', 600, 'inter-latin-600-normal.woff2'],
    ['Inter', 700, 'inter-latin-700-normal.woff2'],
  ];
  const regles = await Promise.all(
    faces.map(async ([famille, graisse, fichier]) => {
      const b64 = (await readFile(path.join(POLICES, fichier))).toString('base64');
      return `@font-face{font-family:'${famille}';font-weight:${graisse};src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
    }),
  );
  return `<style>${regles.join('')}</style>`;
}

function entete(
  w: number,
  logo: string,
  o: { x: number; y: number; echelle: number; logoW: number },
): string {
  const e = o.echelle;
  const logoH = (o.logoW * 571) / 1071;
  const tx = o.x + o.logoW + 28 * e;
  return [
    `<svg x="${o.x}" y="${o.y}" width="${o.logoW}" height="${logoH}" viewBox="0 0 1071 571">${logo}</svg>`,
    texte(tx, o.y + 22 * e, 'TRAIL AÏT AÏSSI 2027 · FRAIS D’INSCRIPTION', {
      taille: 17 * e,
      police: DISPLAY,
      graisse: 700,
      couleur: C.ocre300,
      espacement: 3 * e,
    }),
    texte(tx, o.y + 86 * e, 'PAYER AVEC BARIDIMOB', { taille: 72 * e, police: DISPLAY, graisse: 800, couleur: C.creme }),
    texte(tx, o.y + 122 * e, 'Virement CCP à CCP, en 9 étapes depuis ton téléphone', {
      taille: 20 * e,
      graisse: 500,
      couleur: C.sable,
    }),
    `<rect x="${tx}" y="${o.y + 138 * e}" width="${90 * e}" height="${5 * e}" rx="${2.5 * e}" fill="${C.ocre}"/>`,
    void w,
  ]
    .filter((s) => typeof s === 'string')
    .join('');
}

function document(w: number, h: number, corps: string, defs: string, titre: string): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="titre desc">`,
    `<title id="titre">${esc(titre)}</title>`,
    `<desc id="desc">${esc(ETAPES.map((e, i) => `${i + 1}. ${e}.`).join(' '))} Garde ton reçu : tu le déposes sur la page avec son numéro de transaction.</desc>`,
    defs,
    `<defs><linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.foret800}"/><stop offset="1" stop-color="${C.foret}"/></linearGradient></defs>`,
    `<rect width="${w}" height="${h}" fill="url(#fond)"/>`,
    corps,
    `</svg>`,
  ].join('');
}

async function main(): Promise<void> {
  const [defs, logo] = await Promise.all([polices(), symbole()]);
  await mkdir(SORTIE, { recursive: true });
  const titre = 'Payer ses frais d’inscription avec BaridiMob, virement CCP à CCP, en 9 étapes';

  // Écran large : 5 cartes + 4 cartes et l'encart « Important ».
  {
    const W = 1600;
    const H = 1000;
    const cw = 276;
    const ch = 336;
    const gap = 24;
    const x0 = (W - (5 * cw + 4 * gap)) / 2;
    const y1 = 236;
    const y2 = y1 + ch + gap;
    const cartes: string[] = [];
    for (let i = 0; i < 9; i++) {
      const col = i % 5;
      const y = i < 5 ? y1 : y2;
      cartes.push(carteVerticale(x0 + col * (cw + gap), y, cw, ch, i + 1));
    }
    cartes.push(carteImportant(x0 + 4 * (cw + gap), y2, cw, ch, false));
    const corps = [
      montagnes(W, H, 520),
      entete(W, logo, { x: x0, y: 48, echelle: 1, logoW: 200 }),
      ...cartes,
      texte(W - x0, H - 22, 'Bonne course !', { taille: 26, police: DISPLAY, graisse: 700, couleur: C.ocre300, ancre: 'end', espacement: 1 }),
    ].join('');
    await writeFile(path.join(SORTIE, 'tuto-baridimob.svg'), document(W, H, corps, defs, titre));
  }

  // Téléphone : une carte par ligne, légende lisible à 360 px de large.
  {
    const W = 1080;
    const cw = 1000;
    const ch = 380;
    const gap = 32;
    const x0 = (W - cw) / 2;
    const y0 = 420;
    const cartes: string[] = [];
    for (let i = 0; i < 9; i++) {
      cartes.push(carteHorizontale(x0, y0 + i * (ch + gap), cw, ch, i + 1));
    }
    const yImp = y0 + 9 * (ch + gap);
    const hImp = 470;
    cartes.push(carteImportant(x0, yImp, cw, hImp, true));
    const H = yImp + hImp + 140;
    const corps = [
      montagnes(W, H, H - 700),
      `<svg x="${x0}" y="56" width="220" height="${(220 * 571) / 1071}" viewBox="0 0 1071 571">${logo}</svg>`,
      texte(x0, 230, 'TRAIL AÏT AÏSSI 2027 · FRAIS D’INSCRIPTION', { taille: 30, police: DISPLAY, graisse: 700, couleur: C.ocre300, espacement: 4 }),
      texte(x0, 320, 'PAYER AVEC BARIDIMOB', { taille: 104, police: DISPLAY, graisse: 800, couleur: C.creme }),
      texte(x0, 372, 'Virement CCP à CCP, en 9 étapes', { taille: 36, graisse: 500, couleur: C.sable }),
      ...cartes,
      texte(W / 2, H - 50, 'Bonne course !', { taille: 52, police: DISPLAY, graisse: 700, couleur: C.ocre300, ancre: 'middle', espacement: 2 }),
    ].join('');
    await writeFile(path.join(SORTIE, 'tuto-baridimob-mobile.svg'), document(W, H, corps, defs, titre));
  }
}

void main();
