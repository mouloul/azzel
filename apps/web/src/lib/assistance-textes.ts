import { dictionnaire, type Langue } from '@azzel/shared';

/**
 * Libellé et mention du bouton d'assistance dans la langue de la page
 * (story 13.4.2). En français, aucune mention : le rendu reste celui d'avant.
 */
export function textesAssistance(langue: Langue): { libelle: string; mention?: string } {
  const { appelerEquipe, mentionLangues } = dictionnaire(langue).assistance;
  return langue === 'fr' ? { libelle: appelerEquipe } : { libelle: appelerEquipe, mention: mentionLangues };
}
