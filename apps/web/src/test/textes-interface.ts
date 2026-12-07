/**
 * Aides des tests de traduction des pages de la vitrine (story 13.3.2) : sous
 * `/ar`, aucune chaîne d'interface du dictionnaire français ne doit subsister
 * dans le HTML.
 */

/** Toutes les feuilles (chaînes) d'un morceau de dictionnaire. */
export function feuilles(valeur: unknown): string[] {
  if (typeof valeur === 'string') return [valeur];
  return Object.values(valeur as Record<string, unknown>).flatMap(feuilles);
}

/** HTML lu comme du texte : commentaires React retirés, entités courantes décodées. */
export function texteDuHtml(html: string): string {
  return html
    .replaceAll('<!-- -->', '')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
}

/**
 * Fragments français à ne trouver nulle part dans une page traduite : les
 * feuilles des espaces donnés, les modèles à jetons (`{n} places`) réduits à
 * leurs fragments fixes (assez longs pour être une phrase). Les chaînes sans mot (« 96 % ») sont écartées : ce
 * ne sont pas du texte français.
 */
export function fragmentsFrancais(...espaces: unknown[]): string[] {
  const fragments = espaces.flatMap(feuilles).flatMap((feuille) => {
    const morceaux = feuille.split(/\{\w+\}/).map((morceau) => morceau.trim());
    // Un morceau isolé d'un modèle (« place », « disponible sur ») peut se
    // trouver ailleurs par hasard : il faut qu'il soit assez long pour être une phrase.
    const minimum = morceaux.length > 1 ? 10 : 4;
    return morceaux.filter((morceau) => /\p{L}{3}/u.test(morceau) && morceau.length >= minimum);
  });
  return [...new Set(fragments)];
}

/** Fragments français encore présents dans `html` (liste vide attendue sous `/ar`). */
export function fragmentsFrancaisPresents(html: string, ...espaces: unknown[]): string[] {
  const texte = texteDuHtml(html);
  return fragmentsFrancais(...espaces).filter((fragment) => texte.includes(fragment));
}
