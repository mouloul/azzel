import { LANGUE_PAR_DEFAUT, interpoler, type Langue } from '@azzel/shared';

import { attributsContenuBase } from '@/lib/contenu-base';

/**
 * Modèle de dictionnaire à un jeton dont la valeur vient de la base (nom
 * d'édition, motif de refus saisi par l'organisation) : hors français, la valeur
 * est isolée et marquée `lang="fr" dir="ltr"` (contenu non traduit avant la 13.7).
 * En français : une seule chaîne, comme avant.
 */
export function ModeleContenuBase({
  modele,
  jeton,
  valeur,
  langue,
}: {
  modele: string;
  jeton: string;
  valeur: string;
  langue: Langue;
}) {
  if (langue === LANGUE_PAR_DEFAUT) {
    return <>{interpoler(modele, { [jeton]: valeur })}</>;
  }
  const [avant = '', apres = ''] = modele.split(`{${jeton}}`);
  return (
    <>
      {avant}
      <span {...attributsContenuBase(langue)}>{valeur}</span>
      {apres}
    </>
  );
}
