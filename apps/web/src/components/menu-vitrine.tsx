'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import type { Dictionnaire, Langue } from '@azzel/shared';

import { NavVitrine } from '@/components/nav-vitrine';

/**
 * Menu hamburger de l'en-tête, sous 960 px (demande PO du 07/12/2026) : la
 * navigation vitrine n'était visible qu'à partir de 960 px, le pied de page
 * seul portait les liens en dessous — sur mobile, on ne pouvait plus naviguer
 * depuis l'en-tête. Le bouton déplie un panneau avec les mêmes liens
 * (NavVitrine), refermé par Échap (focus rendu au bouton), par un clic hors du
 * menu et à chaque changement de page. Au-delà de 960 px, le CSS masque le
 * bouton et le panneau : la navigation en ligne reprend la main.
 */
export function MenuVitrine({
  langue,
  libelles,
  liens,
  label,
}: {
  langue: Langue;
  libelles: Pick<Dictionnaire['coquille'], 'menuOuvrir' | 'menuFermer'>;
  liens: Dictionnaire['coquille']['liens'];
  label: string;
}) {
  const pathname = usePathname();
  // Le menu retient la page sur laquelle il a été ouvert : un changement de
  // page (navigation client, le layout persiste) le referme de lui-même.
  const [ouvertSur, setOuvertSur] = useState<string | null | undefined>(undefined);
  const ouvert = ouvertSur !== undefined && ouvertSur === pathname;
  const racine = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const idPanneau = useId();

  const fermer = useCallback((rendreFocus: boolean) => {
    setOuvertSur(undefined);
    if (rendreFocus) bouton.current?.focus();
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const touche = (event: KeyboardEvent) => {
      if (event.key === 'Escape') fermer(true);
    };
    const clic = (event: PointerEvent) => {
      if (racine.current && !racine.current.contains(event.target as Node)) fermer(false);
    };
    document.addEventListener('keydown', touche);
    document.addEventListener('pointerdown', clic);
    return () => {
      document.removeEventListener('keydown', touche);
      document.removeEventListener('pointerdown', clic);
    };
  }, [ouvert, fermer]);

  return (
    <div className="menu-vitrine" ref={racine}>
      <button
        ref={bouton}
        type="button"
        className="menu-vitrine__bouton"
        aria-expanded={ouvert}
        aria-controls={idPanneau}
        aria-label={ouvert ? libelles.menuFermer : libelles.menuOuvrir}
        onClick={() => setOuvertSur(ouvert ? undefined : pathname)}
      >
        <svg className="menu-vitrine__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div id={idPanneau} className="menu-vitrine__panneau" hidden={!ouvert}
        // Lien de la page déjà ouverte : le chemin ne change pas, on referme ici.
        onClick={(event) => {
          if ((event.target as Element).closest('a')) setOuvertSur(undefined);
        }}
      >
        <NavVitrine className="menu-vitrine__nav" label={label} langue={langue} libelles={liens} />
      </div>
    </div>
  );
}
