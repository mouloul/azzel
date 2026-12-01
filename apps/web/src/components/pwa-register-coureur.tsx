'use client';

import { LANGUE_PAR_DEFAUT, cheminLocalise, type Langue } from '@azzel/shared';
import { useEffect } from 'react';

// Story 4.1 — enregistrement du service worker e-dossard. Scope réduit à
// /espace-coureur : la vitrine, l'admin et le portail volontaires ne passent
// jamais par lui. Le numéro d'assistance voyage dans l'URL du SW
// (?assistance=…) : la page d'explication hors-ligne peut ainsi proposer
// « Appeler l'équipe » sans accès à l'environnement serveur. L'enregistrement
// attend la fin du chargement pour ne pas concurrencer le premier rendu ; un
// échec (navigateur sans SW, premier lancement hors-ligne) est silencieux —
// la page serveur reste le plan A.

// Story 13.4.1 — un enregistrement PAR LANGUE : scope `/espace-coureur` (fr),
// `/ar/espace-coureur`, `/en/espace-coureur`. Le SW connaît sa langue par le
// paramètre `lang` de son URL (absent en français : URL inchangée).

export function PwaRegisterCoureur({
  assistancePhone,
  langue = LANGUE_PAR_DEFAUT,
}: {
  assistancePhone: string;
  langue?: Langue;
}) {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }
    const enregistrer = () => {
      navigator.serviceWorker
        .register(
          `/sw-coureur.js?assistance=${encodeURIComponent(assistancePhone)}${
            langue === LANGUE_PAR_DEFAUT ? '' : `&lang=${langue}`
          }`,
          { scope: cheminLocalise(langue, '/espace-coureur') },
        )
        .catch(() => {
          // Réessaiera à la prochaine ouverture de la page.
        });
    };
    if (document.readyState === 'complete') {
      enregistrer();
      return;
    }
    window.addEventListener('load', enregistrer, { once: true });
    return () => window.removeEventListener('load', enregistrer);
  }, [assistancePhone, langue]);

  return null;
}
