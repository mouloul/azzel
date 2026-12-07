'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { Dictionnaire } from '@azzel/shared';

import {
  readStoredTheme,
  resolveInitialTheme,
  REQUETE_SOMBRE,
  systemePrefereSombre,
  THEME_CHANGE_EVENT,
  writeStoredTheme,
  type Theme,
} from '@/lib/theme';

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

/** Libellés de la bascule, résolus côté serveur (dictionnaire de la langue de la page). */
export type LibellesTheme = Dictionnaire['chrome']['theme'];

/** Soleil (thème clair) — trait en currentColor, suit la couleur de l'en-tête. */
function IconeClair() {
  return (
    <svg
      className="theme-switch__icone"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2.4M12 19.1v2.4M4.22 4.22l1.7 1.7M18.08 18.08l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.22 19.78l1.7-1.7M18.08 5.92l1.7-1.7" />
    </svg>
  );
}

/** Croissant (thème sombre). */
function IconeSombre() {
  return (
    <svg
      className="theme-switch__icone"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />
    </svg>
  );
}

/**
 * Revue visuelle du 04/11/2026 (B3 + M4) — la bascule occupait jusqu'à 60 % de
 * l'en-tête en 390 px et débordait sur /admin/dossiers. Deux boutons radio
 * icôniques à la place : largeur fixe, libellés lus par les lecteurs d'écran,
 * état courant visible sans dépendre de la seule couleur (fond plein + contour).
 */
export function ThemeToggle({ libelles }: { libelles: LibellesTheme }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const entrees = useRef<Partial<Record<Theme, HTMLInputElement | null>>>({});
  const focusARendre = useRef(false);

  useEffect(() => {
    setTheme(resolveInitialTheme(readStoredTheme(), systemePrefereSombre()));
    const suivre = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (detail === 'light' || detail === 'dark') {
        setTheme(detail);
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, suivre);

    // UX-DR-2 : tant qu'AUCUN choix n'est mémorisé, la bascule suit le système
    // en direct — l'utilisateur qui change son réglage à la tombée de la nuit
    // voit la page suivre. Dès qu'il a choisi, son choix prime et cet
    // écouteur ne fait plus rien.
    let media: MediaQueryList | null = null;
    const suivreSysteme = (event: MediaQueryListEvent) => {
      if (readStoredTheme() !== null) {
        return;
      }
      const resolu: Theme = event.matches ? 'dark' : 'light';
      applyTheme(resolu);
      setTheme(resolu);
    };
    try {
      media = window.matchMedia(REQUETE_SOMBRE);
      media.addEventListener('change', suivreSysteme);
    } catch {
      media = null;
    }

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, suivre);
      media?.removeEventListener('change', suivreSysteme);
    };
  }, []);

  const choisir = useCallback((valeur: Theme) => {
    applyTheme(valeur);
    writeStoredTheme(valeur);
    setTheme(valeur);
    focusARendre.current = true;
  }, []);

  // Sous 640 px, le CSS masque l'option cochée : le radio qui vient d'être
  // activé disparaît avec le focus. On le rend alors à l'autre option, la seule
  // visible, pour que le clavier et les lecteurs d'écran ne perdent pas leur
  // place. Au-delà, l'option activée reste visible et garde le focus.
  useEffect(() => {
    if (!focusARendre.current || theme === null) {
      return;
    }
    focusARendre.current = false;
    const courante = entrees.current[theme];
    if (courante && courante.getClientRects().length === 0) {
      entrees.current[theme === 'light' ? 'dark' : 'light']?.focus();
    }
  }, [theme]);

  const choix: readonly { valeur: Theme; libelle: string }[] = [
    { valeur: 'light', libelle: libelles.clair },
    { valeur: 'dark', libelle: libelles.sombre },
  ];

  return (
    <div className="theme-switch" role="radiogroup" aria-label={libelles.groupe}>
      {choix.map(({ valeur, libelle }) => (
        <label className="theme-switch__option" key={valeur}>
          <input
            ref={(el) => {
              entrees.current[valeur] = el;
            }}
            type="radio"
            name="theme"
            value={valeur}
            checked={theme === valeur}
            onChange={() => choisir(valeur)}
          />
          {valeur === 'light' ? <IconeClair /> : <IconeSombre />}
          <span className="visually-hidden">{libelle}</span>
        </label>
      ))}
    </div>
  );
}
