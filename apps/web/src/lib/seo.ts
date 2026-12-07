import type { Metadata } from 'next';

import { cheminLocalise, dictionnaire, type Langue } from '@azzel/shared';

/**
 * Domaine public de prod : base des URL absolues (OpenGraph, canonique,
 * sitemap). Codé dur exprès : la recette et le poste local renvoient aussi
 * vers la prod, seule version que les moteurs doivent connaître.
 */
export const SITE_URL = 'https://trail-ait-aissi.com';

/** Nom du site en français (admin, volontaires, bientôt) ; les pages publiques passent par `nomSite(langue)`. */
export const NOM_SITE = dictionnaire('fr').coquille.nomSite;

/** Nom du site dans la langue de la page (siteName OpenGraph, titres de partage). */
export function nomSite(langue: Langue = 'fr'): string {
  return dictionnaire(langue).coquille.nomSite;
}

/**
 * Image d'aperçu (Facebook, WhatsApp, X, LinkedIn) : 1200 × 630, servie en
 * statique — un chemin à extension échappe au portail d'ouverture, les
 * robots la lisent donc même avant l'ouverture.
 */
export const IMAGE_PARTAGE = {
  url: '/charte/partage/trail-ait-aissi-1200x630.jpg',
  width: 1200,
  height: 630,
  alt: 'Trail d’Aït Aïssi, 2ᵉ édition : coureurs sur la ligne de départ, 28 km et 13 km',
} as const;

const LOCALE_OPEN_GRAPH: Record<Langue, string> = { fr: 'fr_FR', ar: 'ar_DZ', en: 'en_GB', ta: 'kab_DZ' };

/**
 * Aperçu de partage et URL canonique d'une page. Les métadonnées Next se
 * fusionnent en surface : une page qui déclare `openGraph` remplace celui du
 * layout en entier — d'où ce bloc complet, image comprise, à chaque page.
 */
export function partage({
  titre,
  description,
  chemin,
  langue = 'fr',
}: {
  titre: string;
  description: string;
  /** Chemin SANS préfixe de langue (`/parcours`, `/` pour l'accueil). */
  chemin: string;
  langue?: Langue;
}): Pick<Metadata, 'alternates' | 'openGraph' | 'twitter'> {
  const url = cheminLocalise(langue, chemin);
  return {
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: LOCALE_OPEN_GRAPH[langue],
      siteName: nomSite(langue),
      url,
      title: titre,
      description,
      images: [langue === 'fr' ? IMAGE_PARTAGE : { ...IMAGE_PARTAGE, alt: dictionnaire(langue).coquille.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titre,
      description,
      images: [IMAGE_PARTAGE.url],
    },
  };
}
