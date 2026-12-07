import { dictionnaire, type Langue } from '@azzel/shared';

import type { PresentationEpreuve } from '@/components/section-parcours';

/**
 * Accroche de chaque épreuve, dans la langue de la page : la même sur l'accueil
 * et sur /parcours. Les titres viennent du dictionnaire : les noms d'épreuves
 * sont traduits hors français (décision PO du 07/12/2026).
 */
export function presentationsEpreuves(langue: Langue): Readonly<Record<string, PresentationEpreuve>> {
  const { epreuves } = dictionnaire(langue).accueil;
  return {
    longue: {
      phare: true,
      titre: epreuves.titreLongue,
      texte: epreuves.texteLongue,
    },
    moyenne: {
      titre: epreuves.titreMoyenne,
      texte: epreuves.texteMoyenne,
    },
  };
}

/** Version française, gardée comme référence de sortie historique (tests). */
export const PRESENTATIONS_EPREUVES: Readonly<Record<string, PresentationEpreuve>> =
  presentationsEpreuves('fr');
