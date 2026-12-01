/**
 * Remplit les jetons `{nom}` d'un modèle de dictionnaire (story 13.3.2). Un
 * jeton sans valeur reste tel quel : l'oubli se voit à l'écran plutôt que de
 * produire « undefined ». Les modèles restent des chaînes simples (pas de
 * fonction dans les dictionnaires) pour rester sérialisables en props.
 */
export function interpoler(
  modele: string,
  valeurs: Readonly<Record<string, string | number>>,
): string {
  return modele.replace(/\{(\w+)\}/g, (jeton, cle: string) =>
    Object.prototype.hasOwnProperty.call(valeurs, cle) ? String(valeurs[cle]) : jeton,
  );
}
