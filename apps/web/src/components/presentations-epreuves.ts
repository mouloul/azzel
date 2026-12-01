import { dictionnaire, type Langue } from '@azzel/shared';

import type { PresentationEpreuve } from '@/components/section-parcours';

/**
 * Accroche de chaque épreuve, dans la langue de la page : la même sur l'accueil
 * et sur /parcours. Les noms d'épreuves (« Le Grand Trail d'Aït Aïssi », « La
 * Boucle Moyenne ») sont des noms propres et ne se traduisent pas.
 */
export function presentationsEpreuves(langue: Langue): Readonly<Record<string, PresentationEpreuve>> {
  const { epreuves } = dictionnaire(langue).accueil;
  return {
    longue: {
      phare: true,
      titre: 'Le Grand Trail d’Aït Aïssi',
      texte: epreuves.texteLongue,
    },
    moyenne: {
      titre: 'La Boucle Moyenne',
      texte: epreuves.texteMoyenne,
    },
  };
}

/** Version française, pour /parcours tant que la 13.3.3 ne l'a pas traduite. */
export const PRESENTATIONS_EPREUVES: Readonly<Record<string, PresentationEpreuve>> =
  presentationsEpreuves('fr');
