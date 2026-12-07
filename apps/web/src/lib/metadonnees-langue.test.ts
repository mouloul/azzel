import { describe, expect, it, vi } from 'vitest';

import { metadataRacine, metadataRacineLangue } from '@/components/coquille-site';

import { jsonLdEvenement, jsonLdSite } from './json-ld';
import { partage } from './seo';

vi.mock('next/navigation', () => ({ notFound: () => undefined }));

const FRANCAIS = ['Week-end Sportif', 'Trail d’Aït Aïssi', 'Inscriptions, e-dossard', 'Trail en Kabylie', 'Stade', 'au départ'];

function sansFrancais(valeur: unknown): void {
  const texte = JSON.stringify(valeur);
  for (const fragment of FRANCAIS) expect(texte, fragment).not.toContain(fragment);
}

describe('métadonnées racine par langue (décision PO du 07/12/2026)', () => {
  it('fr : strictement identique à l’existant', () => {
    expect(metadataRacineLangue('fr')).toEqual(metadataRacine);
    expect(metadataRacine.title).toEqual({
      default: 'Trail d’Aït Aïssi — Week-end Sportif Aït Aïssi',
      template: '%s — Week-end Sportif Aït Aïssi',
    });
    expect(metadataRacine.description).toBe(
      'Inscriptions, e-dossard et gestion de course pour le Trail d’Aït Aïssi et le Week-end Sportif Aït Aïssi — Sport, Santé et Citoyenneté, au village d’Aït Aïssi (Yakouren).',
    );
    expect(metadataRacine.openGraph).toMatchObject({ siteName: 'Trail d’Aït Aïssi', locale: 'fr_FR' });
  });

  it('ar : titre d’onglet, gabarit, description et og:site_name sans français', () => {
    const meta = metadataRacineLangue('ar');
    expect(meta.title).toEqual({
      default: 'ترايل آيت عيسي — تظاهرة آيت عيسي الرياضية',
      template: '%s — تظاهرة آيت عيسي الرياضية',
    });
    expect(meta.openGraph).toMatchObject({ siteName: 'ترايل آيت عيسي', locale: 'ar_DZ' });
    sansFrancais(meta);
  });

  it('en : gabarit, og:site_name et alt de l’image en anglais', () => {
    const meta = metadataRacineLangue('en');
    expect(meta.title).toEqual({
      default: 'Aït Aïssi Trail — Aït Aïssi Sports Weekend',
      template: '%s — Aït Aïssi Sports Weekend',
    });
    expect(meta.openGraph).toMatchObject({ siteName: 'Aït Aïssi Trail', locale: 'en_GB' });
    sansFrancais(meta);
  });

  it('partage : siteName de la langue, fr inchangé', () => {
    expect(partage({ titre: 'x', description: 'y', chemin: '/parcours', langue: 'ar' }).openGraph).toMatchObject({ siteName: 'ترايل آيت عيسي' });
    expect(partage({ titre: 'x', description: 'y', chemin: '/parcours' }).openGraph).toMatchObject({ siteName: 'Trail d’Aït Aïssi' });
  });

  it('layout [lang] : generateMetadata suit la langue de l’URL', async () => {
    const { generateMetadata } = await import('@/app/[lang]/layout');
    expect(await generateMetadata({ params: Promise.resolve({ lang: 'ar' }) })).toEqual(metadataRacineLangue('ar'));
    expect(await generateMetadata({ params: Promise.resolve({ lang: 'fr' }) })).toEqual(metadataRacine);
  });
});

describe('JSON-LD par langue', () => {
  it('ar et en : noms et description dans la langue, adresse postale inchangée', () => {
    const ar = jsonLdEvenement('2027-03-26', 'ar') as Record<string, unknown>;
    expect(ar.name).toBe('ترايل آيت عيسي 2027');
    expect((ar.location as { name: string; address: unknown }).name).toBe('ملعب أقني لحوض');
    expect((ar.location as { address: { addressLocality: string } }).address.addressLocality).toBe('Aït Aïssi, Yakouren');
    sansFrancais({ ...ar, location: undefined });
    const en = jsonLdEvenement('2027-03-26', 'en') as Record<string, unknown>;
    expect(en.name).toBe('Aït Aïssi Trail 2027');
    sansFrancais({ ...en, location: undefined });
    const site = jsonLdSite('ar')['@graph'];
    expect(site[0]?.name).toBe('تظاهرة آيت عيسي الرياضية');
    expect(site[1]).toMatchObject({ name: 'ترايل آيت عيسي', inLanguage: 'ar' });
  });
});
