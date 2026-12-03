import { RESEAUX_SOCIAUX } from '@/components/reseaux-sociaux';

import { IMAGE_PARTAGE, NOM_SITE, SITE_URL } from './seo';

/**
 * Données structurées schema.org (JSON-LD) lues par Google, Bing et les
 * assistants : l'organisation et ses réseaux (panneau de marque), le site, et
 * l'événement (résultats « Événements » de Google, avec date et lieu).
 */

const ACCUEIL = `${SITE_URL}/`;
const ID_ORGANISATION = `${SITE_URL}/#organisation`;
const NOM_ORGANISATION = 'Week-end Sportif Aït Aïssi';

/**
 * Lieu de départ : stade Agni Lhoudh. Coordonnées du point « Départ » de
 * parcours.json, arrondies à 5 décimales (~1 m).
 */
const DEPART = {
  '@type': 'Place',
  name: 'Stade Agni Lhoudh',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Aït Aïssi, Yakouren',
    addressRegion: 'Tizi Ouzou',
    addressCountry: 'DZ',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 36.76262, longitude: 4.43488 },
} as const;

export function jsonLdSite() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SportsOrganization',
        '@id': ID_ORGANISATION,
        name: NOM_ORGANISATION,
        alternateName: NOM_SITE,
        url: ACCUEIL,
        logo: `${SITE_URL}/charte/logos/aitaissi-logo-email.png`,
        sameAs: RESEAUX_SOCIAUX.map((reseau) => reseau.url),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#site`,
        name: NOM_SITE,
        alternateName: NOM_ORGANISATION,
        url: ACCUEIL,
        inLanguage: 'fr',
        publisher: { '@id': ID_ORGANISATION },
      },
    ],
  } as {
    '@context': string;
    '@graph': Array<Record<string, unknown> & { '@type': string; sameAs?: string[] }>;
  };
}

/**
 * L'événement, seulement quand l'organisation a publié la date exacte
 * (`DateCourseAffichee.iso`) : une saison ne fait pas une date schema.org.
 * Distances : celles des tracés publiés, comme la page de garde.
 */
export function jsonLdEvenement(dateIso: string | undefined) {
  if (!dateIso) {
    return null;
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${NOM_SITE} ${dateIso.slice(0, 4)}`,
    description:
      'Trail en Kabylie : 28 km et 13 km sur les sentiers d’Aït Aïssi et dans la forêt de Yakouren, au départ du stade Agni Lhoudh. Deux jours de sport et de fête, initiations à d’autres sports pour petits et grands.',
    startDate: dateIso,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    sport: 'https://en.wikipedia.org/wiki/Trail_running',
    url: ACCUEIL,
    image: [`${SITE_URL}${IMAGE_PARTAGE.url}`, `${SITE_URL}/charte/photos-2026/aitaissi-2026-ligne-depart-1280.webp`],
    location: DEPART,
    organizer: { '@type': 'SportsOrganization', '@id': ID_ORGANISATION, name: NOM_ORGANISATION, url: ACCUEIL },
  };
}

/**
 * Balise `<script type="application/ld+json">`. `<` échappé : un texte venu de
 * la base ne peut pas refermer la balise (recommandation de la doc Next).
 */
export function JsonLd({ donnees }: { donnees: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, '\\u003c') }}
    />
  );
}
