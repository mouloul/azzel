import { LANGUE_PAR_DEFAUT, type Langue } from '@azzel/shared';

/**
 * Attributs à poser sur le conteneur d'un contenu saisi en base (région,
 * témoignages, noms de partenaires…) : ces textes restent en français jusqu'à
 * la story 13.7. Servis sous une autre langue, ils sont marqués `lang="fr"
 * dir="ltr"` pour que le lecteur d'écran, la coupure des mots et le sens de
 * lecture suivent le texte et non la page. En français, rien n'est ajouté :
 * le HTML reste celui d'avant.
 */
export function attributsContenuBase(
  langue: Langue,
): { lang: Langue; dir: 'ltr' } | Record<string, never> {
  return langue === LANGUE_PAR_DEFAUT ? {} : { lang: LANGUE_PAR_DEFAUT, dir: 'ltr' };
}
