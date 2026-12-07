/**
 * Socle de langues du site (épopée 13). Primitives communes au proxy, au
 * layout `[lang]`, au sélecteur de langue et aux dictionnaires : aucune
 * dépendance, utilisables côté serveur, client et edge.
 *
 * Le français est la langue source et la langue par défaut : il se sert sans
 * préfixe (`/parcours`), l'arabe sous `/ar`, l'anglais sous `/en` et l'amazigh
 * sous `/ta` (décision PO du 07/12/2026 : le site dit « Tamaziɣt », jamais
 * « kabyle »).
 */

export const LANGUES = ['fr', 'ar', 'en', 'ta'] as const;

export type Langue = (typeof LANGUES)[number];

export const LANGUE_PAR_DEFAUT: Langue = 'fr';

export type Direction = 'ltr' | 'rtl';

/** Nom de chaque langue dans sa propre langue (libellés du sélecteur). */
export const NOMS_LANGUES: Readonly<Record<Langue, string>> = {
  fr: 'Français',
  ar: 'العربية',
  en: 'English',
  ta: 'Tamaziɣt',
};

/**
 * Code court de chaque langue (sélecteur de l'en-tête sur mobile, où les noms
 * complets sont trop larges). Décoratif : le lien garde le nom complet en
 * `aria-label`.
 */
export const NOMS_COURTS_LANGUES: Readonly<Record<Langue, string>> = {
  fr: 'FR',
  ar: 'ع',
  en: 'EN',
  ta: 'TA',
};

/**
 * Valeur de l'attribut HTML `lang` d'une langue. Le segment d'URL `ta` est un
 * choix du PO ; en BCP 47, `ta` désigne le tamoul : la page amazighe (variante
 * kabyle, écriture latine) se déclare donc `kab`, pour les lecteurs d'écran,
 * la césure et les moteurs de recherche.
 */
const BALISES_LANG: Readonly<Record<Langue, string>> = {
  fr: 'fr',
  ar: 'ar',
  en: 'en',
  ta: 'kab',
};

export function baliseLang(langue: Langue): string {
  return BALISES_LANG[langue];
}

/** `rtl` pour l'arabe, `ltr` partout ailleurs. */
export function directionDe(langue: Langue): Direction {
  return langue === 'ar' ? 'rtl' : 'ltr';
}

/** Vrai pour une langue connue (sensible à la casse : `EN` n'en est pas une). */
export function estLangue(valeur: unknown): valeur is Langue {
  return typeof valeur === 'string' && (LANGUES as readonly string[]).includes(valeur);
}

/**
 * Langues servies, d'après la valeur de `AZZEL_LANGUES_ACTIVES` : liste
 * séparée par des virgules. Absente ou vide, seul `fr` est servi ; `fr` est
 * toujours actif et les valeurs inconnues (casse comprise) sont ignorées. Le
 * résultat suit l'ordre de `LANGUES`, sans doublon.
 */
export function languesActives(valeur: string | undefined | null): readonly Langue[] {
  const demandees = new Set<string>(
    (valeur ?? '').split(',').map((element) => element.trim()),
  );
  return LANGUES.filter(
    (langue) => langue === LANGUE_PAR_DEFAUT || demandees.has(langue),
  );
}

/**
 * Chemin à une seule barre initiale : `//evil.com` (ou `/\evil.com`, que les
 * navigateurs lisent pareil) serait une URL protocol-relative, donc un lien
 * vers un domaine externe une fois préfixé ou posé dans un `href`.
 */
function normaliserChemin(chemin: string): string {
  return `/${chemin.replace(/^[/\\]+/, '')}`;
}

/**
 * Chemin d'une page dans une langue : `fr` sans préfixe, les autres sous
 * `/<langue>` (la racine `/` devient `/ar`). Un suffixe `?…` ou `#…` est
 * conservé tel quel.
 */
export function cheminLocalise(langue: Langue, chemin: string): string {
  const normalise = normaliserChemin(chemin);
  if (langue === LANGUE_PAR_DEFAUT) {
    return normalise;
  }
  const prefixe = `/${langue}`;
  if (normalise === '/' || normalise.startsWith('/?') || normalise.startsWith('/#')) {
    return `${prefixe}${normalise.slice(1)}`;
  }
  return `${prefixe}${normalise}`;
}

/**
 * Sépare le préfixe de langue d'un chemin (`pathname`, sans requête) :
 * `/ar/resultats` → `{ langue: 'ar', chemin: '/resultats' }`, `/ar` →
 * `{ langue: 'ar', chemin: '/' }`. Sans préfixe, la langue est le français.
 * Un segment qui commence comme une langue sans l'être (`/arx`) n'est pas un
 * préfixe.
 */
export function separerLangue(pathname: string | null | undefined): {
  langue: Langue;
  chemin: string;
} {
  const chemin = normaliserChemin(pathname ?? '');
  const segments = chemin.split('/');
  const premier = segments[1];
  if (estLangue(premier)) {
    const reste = segments.slice(2).join('/');
    return { langue: premier, chemin: reste === '' ? '/' : normaliserChemin(reste) };
  }
  return { langue: LANGUE_PAR_DEFAUT, chemin };
}
