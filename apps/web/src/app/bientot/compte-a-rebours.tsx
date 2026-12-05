'use client';

import { useEffect, useState } from 'react';

import { decomposerDelai, resumeALaMinute } from '@/lib/delai-ouverture';
import { demarrerDecompte, rechargerALOuverture } from '@/lib/decompte';

/** Le simple accès à `window.sessionStorage` peut lever (stockage bloqué) : repli sans garde. */
function lireStockageSession(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Compte à rebours de la page de garde. Le rendu serveur est COMPLET (valeurs
 * calculées depuis l'heure du serveur) : sans JavaScript, les chiffres restent
 * figés mais la date d'ouverture, rendue à part dans la page, reste lisible.
 * Le JavaScript ne fait qu'animer, corriger l'horloge du visiteur et recharger
 * la page à zéro.
 *
 * Accessibilité : les chiffres qui défilent sont masqués aux lecteurs d'écran ;
 * un résumé `aria-live="polite"` n'est réécrit qu'à la minute.
 */
export function CompteARebours({
  cibleIso,
  serveurIso,
}: {
  cibleIso: string;
  serveurIso: string;
}) {
  const cibleMs = Date.parse(cibleIso);
  const serveurMs = Date.parse(serveurIso);
  const [restantMs, setRestantMs] = useState(() => Math.max(0, cibleMs - serveurMs));

  useEffect(() => {
    return demarrerDecompte({
      cibleMs,
      serveurMs,
      surTic: setRestantMs,
      surZero: () =>
        rechargerALOuverture({
          stockage: lireStockageSession(),
          maintenant: Date.now,
          aleatoire: Math.random,
          planifier: (action, delaiMs) => {
            window.setTimeout(action, delaiMs);
          },
          recharger: () => window.location.reload(),
        }),
    });
  }, [cibleMs, serveurMs]);

  const { jours, heures, minutes, secondes } = decomposerDelai(restantMs);
  const unites: ReadonlyArray<readonly [string, number]> = [
    ['jours', jours],
    ['heures', heures],
    ['minutes', minutes],
    ['secondes', secondes],
  ];

  return (
    <div className="page-garde__decompte">
      <p className="visually-hidden" aria-live="polite" role="status">
        {resumeALaMinute(restantMs)}
      </p>
      <ul className="page-garde__unites" aria-hidden="true">
        {unites.map(([libelle, valeur]) => (
          <li className="page-garde__unite" key={libelle}>
            <span className="page-garde__valeur">{String(valeur).padStart(2, '0')}</span>
            <span className="page-garde__libelle">{libelle}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
