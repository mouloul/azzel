import { baliseLang, dictionnaire, type Langue } from '@azzel/shared';

import { RESEAUX_SOCIAUX } from '@/components/reseaux-sociaux';

import { IMAGE_PARTAGE, nomSite, SITE_URL } from './seo';

/**
 * Données structurées schema.org (JSON-LD) lues par Google, Bing et les
 * assistants : l'organisation et ses réseaux (panneau de marque), le site, et
 * l'événement (résultats « Événements » de Google, avec date et lieu).
 */

const ACCUEIL = `${SITE_URL}/`;
const ID_ORGANISATION = `${SITE_URL}/#organisation`;

/**
 * Lieu de départ : stade Agni Lhoudh. Coordonnées du point « Départ » de
 * parcours.json, arrondies à 5 décimales (~1 m).
 */
function depart(langue: Langue) {
  return {
    '@type': 'Place',
    name: dictionnaire(langue).coquille.lieuDepart,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Aït Aïssi, Yakouren',
      addressRegion: 'Tizi Ouzou',
      addressCountry: 'DZ',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 36.76262, longitude: 4.43488 },
  } as const;
}

/** Nom (et description) dans la langue de la page : `fr` quand elle n'est pas connue. */
export function jsonLdSite(langue: Langue = 'fr') {
  const NOM_ORGANISATION = dictionnaire(langue).coquille.nomEvenement;
  const NOM_SITE = nomSite(langue);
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
        inLanguage: baliseLang(langue),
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
export function jsonLdEvenement(dateIso: string | undefined, langue: Langue = 'fr') {
  if (!dateIso) {
    return null;
  }
  const { nomEvenement: NOM_ORGANISATION, descriptionEvenement } = dictionnaire(langue).coquille;
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${nomSite(langue)} ${dateIso.slice(0, 4)}`,
    description: descriptionEvenement,
    startDate: dateIso,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    sport: 'https://en.wikipedia.org/wiki/Trail_running',
    url: ACCUEIL,
    image: [`${SITE_URL}${IMAGE_PARTAGE.url}`, `${SITE_URL}/charte/photos-2026/aitaissi-2026-ligne-depart-1280.webp`],
    location: depart(langue),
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
