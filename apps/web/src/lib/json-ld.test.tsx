import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { JsonLd, jsonLdEvenement, jsonLdSite } from './json-ld';

describe('JSON-LD (données structurées schema.org)', () => {
  it('site : organisation (logo, réseaux sociaux) et site web', () => {
    const graphe = jsonLdSite()['@graph'];
    const organisation = graphe.find((n) => n['@type'] === 'SportsOrganization');
    expect(organisation).toMatchObject({
      '@id': 'https://trail-ait-aissi.com/#organisation',
      name: 'Week-end Sportif Aït Aïssi',
      url: 'https://trail-ait-aissi.com/',
      logo: 'https://trail-ait-aissi.com/charte/logos/aitaissi-logo-email.png',
    });
    expect(organisation?.sameAs).toEqual([
      'https://www.facebook.com/people/Weekend-Sportif-Ait-Aissi/61578660363827/',
      'https://www.instagram.com/weekendsportifait/',
      'https://www.tiktok.com/@weekend.sportif.a',
    ]);
    expect(graphe.find((n) => n['@type'] === 'WebSite')).toMatchObject({
      name: 'Trail d’Aït Aïssi',
      inLanguage: 'fr',
      publisher: { '@id': 'https://trail-ait-aissi.com/#organisation' },
    });
  });

  it('événement : rien sans date publiée — Google ne doit pas recevoir une date devinée', () => {
    expect(jsonLdEvenement(undefined)).toBeNull();
  });

  it('événement : SportsEvent complet quand la date est publique', () => {
    const evenement = jsonLdEvenement('2027-03-26');
    expect(evenement).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: 'Trail d’Aït Aïssi 2027',
      startDate: '2027-03-26',
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      sport: 'https://en.wikipedia.org/wiki/Trail_running',
      url: 'https://trail-ait-aissi.com/',
      location: {
        '@type': 'Place',
        name: 'Stade Agni Lhoudh',
        address: { addressLocality: 'Aït Aïssi, Yakouren', addressRegion: 'Tizi Ouzou', addressCountry: 'DZ' },
        geo: { '@type': 'GeoCoordinates' },
      },
      organizer: { name: 'Week-end Sportif Aït Aïssi', url: 'https://trail-ait-aissi.com/' },
    });
    expect(evenement?.description).toContain('28 km et 13 km');
    expect(evenement?.image[0]).toBe('https://trail-ait-aissi.com/charte/partage/trail-ait-aissi-1200x630.jpg');
  });

  it('balise script : JSON échappé, aucun « < » brut (pas de sortie du script)', () => {
    const html = renderToStaticMarkup(<JsonLd donnees={{ name: '</script><b>x' }} />);
    expect(html).toMatch(/^<script type="application\/ld\+json">/);
    expect(html).not.toContain('</script><b>');
    expect(html).toContain('\\u003c/script>');
  });
});
