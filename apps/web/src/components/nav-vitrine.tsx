'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cheminLocalise, separerLangue, type Dictionnaire, type Langue } from '@azzel/shared';

/**
 * Navigation vitrine (en-tête ≥ 960 px, pied de page en dessous). Retour
 * comité 2027 : en passant de l'accueil à /parcours, rien dans l'en-tête ne
 * signalait la page courante. Le lien de la rubrique ouverte porte
 * `aria-current="page"` — le style (filet cuivre) s'y accroche, jamais la
 * couleur seule.
 *
 * Story 13.1 : les libellés viennent du dictionnaire de la langue, les href
 * sont localisés (`/ar/parcours`), et le préfixe de langue est retiré du chemin
 * courant avant la comparaison de rubrique. Les libellés arrivent en PROPS,
 * résolus côté serveur : un composant client n'importe jamais `dictionnaire()`,
 * qui embarquerait les textes de toutes les langues dans le JS du navigateur.
 */
export const LIENS_VITRINE = [
  { href: '/parcours', cle: 'parcours' },
  { href: '/region', cle: 'region' },
  { href: '/retour-en-images', cle: 'retourEnImages' },
  { href: '/resultats', cle: 'resultats' },
] as const;

/** La rubrique est courante sur sa page et sur ses sous-pages. */
export function rubriqueCourante(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavVitrine({
  className,
  label,
  langue,
  libelles,
}: {
  className: string;
  label: string;
  langue: Langue;
  libelles: Dictionnaire['coquille']['liens'];
}) {
  const pathname = usePathname();
  const { chemin } = separerLangue(pathname);
  return (
    <nav className={className} aria-label={label}>
      {LIENS_VITRINE.map((lien) => (
        <Link
          key={lien.href}
          href={cheminLocalise(langue, lien.href)}
          aria-current={rubriqueCourante(pathname === null ? null : chemin, lien.href) ? 'page' : undefined}
        >
          {libelles[lien.cle]}
        </Link>
      ))}
    </nav>
  );
}
