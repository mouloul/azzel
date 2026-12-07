import { dictionnaire, type Langue } from '@azzel/shared';

/**
 * Noms d'épreuves traduits hors français (décision PO du 07/12/2026). Le nom
 * en base (« Le 28 km », migration 0053) reste la référence en `fr` ; sous
 * /ar et /en, le nom vient du dictionnaire, par slug d'épreuve.
 */
export function nomEpreuveTraduit(langue: Langue, slug: string | undefined): string | null {
  if (langue === 'fr' || slug === undefined) {
    return null;
  }
  const { nomLongue, nomMoyenne } = dictionnaire(langue).accueil.epreuves;
  if (slug === 'longue') return nomLongue;
  if (slug === 'moyenne') return nomMoyenne;
  return null;
}

/**
 * Nom d'épreuve dans la langue de la page : `nomBase` tel quel en `fr` et pour
 * un slug inconnu (l'appelant le marque alors `lang="fr" dir="ltr"` comme avant).
 */
export function nomEpreuveDansLaLangue(langue: Langue, slug: string | undefined, nomBase: string): string {
  return nomEpreuveTraduit(langue, slug) ?? nomBase;
}

/** Le nom porte déjà sa distance (« سباق 28 كم », « 28 km race ») : ne pas la répéter. */
export function nomPorteLaDistance(nom: string, distanceKm: number): boolean {
  const distance = String(distanceKm).replace('.', '[.,]');
  return new RegExp(`(?<![\\d.,])${distance}\\s*(km|كم)`, 'i').test(nom.replace(/\u00a0/g, ' '));
}
