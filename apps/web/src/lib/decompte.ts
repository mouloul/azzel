/**
 * Décompte de la page de garde — logique pure, sans React, partagée avec le
 * composant client (aucun import Node ici).
 *
 * L'horloge du visiteur peut dériver de plusieurs minutes : le décompte ne
 * s'y fie pas. Il part de l'heure du SERVEUR, rendue dans la page, et mesure le
 * décalage une fois pour toutes au montage (`serveurMs - Date.now()`).
 */

export interface ParametresDecompte {
  /** Instant d'ouverture (ms epoch). */
  cibleMs: number;
  /** Heure du serveur au moment du rendu (ms epoch). */
  serveurMs: number;
  /** Appelé à chaque changement d'affichage, avec le délai restant en ms (≥ 0). */
  surTic: (restantMs: number) => void;
  /** Appelé UNE seule fois, quand le délai tombe à zéro. */
  surZero: () => void;
}

/** Démarre le décompte ; renvoie la fonction d'arrêt. */
export function demarrerDecompte({ cibleMs, serveurMs, surTic, surZero }: ParametresDecompte): () => void {
  const decalage = serveurMs - Date.now();
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let arrete = false;

  const tic = () => {
    if (arrete) {
      return;
    }
    const restant = cibleMs - (Date.now() + decalage);
    if (restant <= 0) {
      arrete = true;
      surTic(0);
      surZero();
      return;
    }
    surTic(restant);
    // Prochain changement visible : quand la seconde affichée bascule.
    const avantBascule = restant % 1000 || 1000;
    minuteur = setTimeout(tic, avantBascule + 5);
  };

  tic();
  return () => {
    arrete = true;
    if (minuteur !== undefined) {
      clearTimeout(minuteur);
    }
  };
}

export const CLE_RECHARGEMENT = 'azzel-bientot-rechargement';
/** Étalement du rechargement à zéro : des milliers de visiteurs ne frappent pas la même milliseconde. */
export const ETALEMENT_MAX_MS = 2_000;
/** Si on a déjà rechargé il y a moins que ça, le serveur n'est pas encore ouvert : on patiente. */
export const GARDE_BOUCLE_MS = 15_000;

export interface EnvironnementRechargement {
  stockage: Pick<Storage, 'getItem' | 'setItem'> | null;
  maintenant: () => number;
  aleatoire: () => number;
  planifier: (action: () => void, delaiMs: number) => void;
  recharger: () => void;
}

/**
 * Recharge la page à zéro. Une garde en `sessionStorage` évite la boucle si le
 * serveur répond encore « fermé » (client en avance de quelques ms) : le
 * rechargement suivant n'a lieu qu'après `GARDE_BOUCLE_MS`.
 */
export function rechargerALOuverture(env: EnvironnementRechargement): void {
  let delai = Math.floor(env.aleatoire() * ETALEMENT_MAX_MS);
  try {
    const dernier = Number(env.stockage?.getItem(CLE_RECHARGEMENT) ?? 0);
    if (dernier > 0 && env.maintenant() - dernier < GARDE_BOUCLE_MS) {
      delai = GARDE_BOUCLE_MS;
    }
    env.stockage?.setItem(CLE_RECHARGEMENT, String(env.maintenant()));
  } catch {
    // Stockage indisponible (navigation privée stricte) : rechargement simple.
  }
  env.planifier(env.recharger, delai);
}
