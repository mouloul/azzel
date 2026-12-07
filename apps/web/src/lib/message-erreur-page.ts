import { libelleErreur, type Dictionnaire, type Langue } from '@azzel/shared';

/**
 * Message et action d'une enveloppe d'erreur affichés par une page serveur : en
 * français, ceux du serveur (comme avant) ; ailleurs, le libellé du code dans le
 * dictionnaire (story 13.4.4).
 */
export function messageErreurPage(
  error: { code: string; message: string; action: string },
  d: Dictionnaire,
  langue: Langue,
): { message: string; action: string } {
  return langue === 'fr' ? error : libelleErreur(d.erreurs, error.code);
}
