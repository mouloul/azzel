import type { ReactNode } from 'react';

import { LANGUE_PAR_DEFAUT, interpoler, type Langue } from '@azzel/shared';

/**
 * Valeur à lire de gauche à droite dans une phrase arabe : numéro de
 * transaction, numéro de compte, version. En français, rendue telle quelle
 * (le HTML reste celui d'avant) ; ailleurs, isolée par `dir="ltr"`.
 */
export function ValeurLtr({ langue, children }: { langue: Langue; children: ReactNode }) {
  if (langue === LANGUE_PAR_DEFAUT) {
    return <>{children}</>;
  }
  return <span dir="ltr">{children}</span>;
}

/**
 * Modèle de dictionnaire à un jeton (`N° de transaction : {numero}`) dont la
 * valeur est isolée en `dir="ltr"` hors français. En français : une seule chaîne,
 * comme avant.
 */
export function ModeleAvecValeur({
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
      <span dir="ltr">{valeur}</span>
      {apres}
    </>
  );
}
