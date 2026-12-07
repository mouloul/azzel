/**
 * Liens de page (`<a href="/…">`) d'un HTML rendu, hors téléchargements et
 * ressources statiques (`/api/…`, `/charte/…`). Sert aux tests de localisation
 * des pages de la vitrine (story 13.3.1) : sous `/ar`, tous commencent par `/ar`.
 */
export function liensInternes(html: string): string[] {
  return [...html.matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g)]
    .map((correspondance) => correspondance[1] as string)
    .filter((href) => !href.startsWith('/api/') && !href.startsWith('/charte/'));
}

/** Vrai si `href` est la page `/ar` ou une page sous `/ar/`, `/ar?…`, `/ar#…`. */
export function estSousAr(href: string): boolean {
  return /^\/ar(?:[/?#]|$)/.test(href);
}
