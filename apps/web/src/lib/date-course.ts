import { dictionnaire, formaterDate, interpoler, type Langue } from '@azzel/shared';

import type { DateCourseAffichee, Saison } from '@/modules/inscriptions/domain';

type ClesDate = keyof ReturnType<typeof dictionnaire>['accueil']['date'];

const CLES_SAISON: Readonly<Record<Saison, { libelle: ClesDate; phrase: ClesDate }>> = {
  printemps: { libelle: 'printemps', phrase: 'phrasePrintemps' },
  été: { libelle: 'ete', phrase: 'phraseEte' },
  automne: { libelle: 'automne', phrase: 'phraseAutomne' },
  hiver: { libelle: 'hiver', phrase: 'phraseHiver' },
};

/**
 * Date de course telle que le public la lit, dans la langue de la page
 * (story 13.3.2). Le service rédige en français ; ici, la forme structurée
 * (`detail`) est remise en phrase par le dictionnaire, la date exacte passant
 * par `formaterDate` (chiffres occidentaux, fuseau d'Alger).
 *
 * - `detail` présent : rédigé depuis le dictionnaire (en `fr`, le résultat est
 *   celui du service, vérifié par test).
 * - `detail` absent en `fr` : `libelle` et `phrase` du service, tels quels.
 * - `detail` absent ailleurs : « bientôt » — jamais du français dans une page
 *   arabe ou anglaise, jamais une date inventée.
 */
export function dateCourseDansLaLangue(
  langue: Langue,
  date: DateCourseAffichee,
): { libelle: string; phrase: string } {
  const textes = dictionnaire(langue).accueil.date;
  const { detail } = date;
  if (detail === undefined) {
    return langue === 'fr'
      ? { libelle: date.libelle, phrase: date.phrase }
      : { libelle: textes.inconnue, phrase: textes.inconnue };
  }
  if (detail.genre === 'date') {
    const libelle = formaterDate(langue, `${detail.iso}T00:00:00Z`);
    return { libelle, phrase: interpoler(textes.jour, { date: libelle }) };
  }
  const cles = CLES_SAISON[detail.saison];
  const valeurs = { annee: detail.annee };
  return {
    libelle: interpoler(textes[cles.libelle], valeurs),
    phrase: interpoler(textes[cles.phrase], valeurs),
  };
}
