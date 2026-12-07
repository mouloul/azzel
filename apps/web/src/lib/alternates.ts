import type { Metadata } from 'next';

import {
  LANGUE_PAR_DEFAUT,
  baliseLang,
  cheminLocalise,
  dictionnaire,
  estLangue,
  languesActives,
  type Dictionnaire,
  type Langue,
} from '@azzel/shared';

/**
 * Langues servies, d'après `AZZEL_LANGUES_ACTIVES` (lue directement dans
 * `process.env` : `readEnv` utilise `fs`, inutilisable dans le proxy et inutile
 * ici). Absente : seul `fr`.
 */
export function languesServies(): readonly Langue[] {
  return languesActives(process.env.AZZEL_LANGUES_ACTIVES);
}

/** `APP_URL` valide (http/https) pour `metadataBase`, sinon rien : Next résout alors seul. */
function baseAbsolue(): URL | undefined {
  const brut = process.env.APP_URL;
  if (!brut) return undefined;
  try {
    const url = new URL(brut);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Métadonnées de langue d'une page (story 13.1) : `canonical` de la page dans
 * sa langue, `languages` des langues ACTIVES seulement (clés = balise BCP 47, `kab` pour `ta`), `x-default` vers le
 * français. Une langue inactive n'apparaît donc jamais dans `hreflang`.
 *
 * @param chemin chemin SANS préfixe de langue (`/parcours`, `/` pour l'accueil).
 */
export function alternates(
  langue: Langue,
  chemin: string,
): Pick<Metadata, 'alternates' | 'metadataBase'> {
  const languages: Record<string, string> = {};
  for (const active of languesServies()) {
    languages[baliseLang(active)] = cheminLocalise(active, chemin);
  }
  languages['x-default'] = cheminLocalise(LANGUE_PAR_DEFAUT, chemin);
  const metadataBase = baseAbsolue();
  return {
    ...(metadataBase ? { metadataBase } : {}),
    alternates: { canonical: cheminLocalise(langue, chemin), languages },
  };
}

/** Props de page sous `[lang]` utiles aux métadonnées. */
export type PropsLangue = { params: Promise<{ lang: string }> };

/**
 * Langue d'une page sous `[lang]` d'après ses `params` (story 13.3.1). Un
 * segment inconnu (déjà rejeté en 404 par le layout) retombe sur le français.
 */
export async function langueDePage(params?: PropsLangue['params']): Promise<Langue> {
  if (!params) return LANGUE_PAR_DEFAUT;
  const { lang } = await params;
  return estLangue(lang) ? lang : LANGUE_PAR_DEFAUT;
}

/**
 * `generateMetadata` commun des pages sous `[lang]` : métadonnées propres à la
 * page (`base`) + `alternates`. Un segment inconnu (déjà rejeté en 404 par le
 * layout) retombe sur le français plutôt que de lever.
 */
export async function metadonneesDePage(
  params: PropsLangue['params'],
  chemin: string,
  base: Metadata = {},
): Promise<Metadata> {
  const langue = await langueDePage(params);
  return { ...base, ...alternates(langue, chemin) };
}

/**
 * `generateMetadata` d'une page dont `title` et `description` viennent du
 * dictionnaire de sa langue (story 13.3.2) : `extraire` choisit l'espace de la
 * page, par exemple `(d) => d.region.metadata`.
 */
export async function metadonneesDictionnaire(
  params: PropsLangue['params'],
  chemin: string,
  extraire: (d: Dictionnaire) => { title: string; description: string },
): Promise<Metadata> {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, chemin, extraire(dictionnaire(langue)));
}
