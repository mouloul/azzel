import type { Langue } from '../langues';
import { ar } from './ar';
import { en } from './en';
import { ta } from './ta';
import { fr, type Dictionnaire } from './fr';

export type { Dictionnaire } from './fr';
export { interpoler } from './interpoler';
export { libelleErreur, libelleRegle } from './erreurs';
export type {
  LibelleErreur,
  ReglePayload,
  SousEnsembleErreurs,
  TextesErreurs,
  ValeursErreur,
} from './erreurs';

const DICTIONNAIRES: Readonly<Record<Langue, Dictionnaire>> = { fr, ar, en, ta };

/** Dictionnaire d'une langue (lu côté serveur ; les composants client le reçoivent en props). */
export function dictionnaire(langue: Langue): Dictionnaire {
  return DICTIONNAIRES[langue];
}
