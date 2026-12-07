'use client';

import { usePathname } from 'next/navigation';

import {
  NOMS_LANGUES,
  baliseLang,
  cheminLocalise, separerLangue,
  type Langue,
} from '@azzel/shared';

/**
 * Sélecteur de langue de l'en-tête (story 13.1, UX-DR-42 ; liste déroulante
 * depuis la demande du PO du 07/12/2026, 4 liens ne tenaient plus dans l'en-tête).
 *
 * Un `<select>` natif : accessible au clavier et aux lecteurs d'écran, avec le
 * sélecteur du système sur mobile. Son nom accessible est `libelle`
 * (`aria-label`). Chaque option porte le nom de sa langue dans cette langue
 * (« Français », « العربية », « English », « Tamaziɣt ») et son attribut `lang`
 * (`baliseLang` : `kab` pour l'amazigh) ; la langue courante est sélectionnée.
 *
 * Au changement, `window.location.assign` charge la MÊME page dans la langue
 * choisie (`usePathname` ne contient ni requête ni ancre : on change de langue,
 * pas de filtrage). Chargement complet de document, comme les anciens liens
 * `<a>` : pas de `Link`, donc pas de préchargement des autres langues, et un
 * vrai rendu serveur pour poser `lang` et `dir`.
 *
 * Sans JavaScript, un `<select>` ne peut rien faire (la cible est un chemin,
 * pas un paramètre de requête : un formulaire GET ne convient pas). Repli :
 * les liens d'avant dans un `<noscript>` (jamais rendus ni hydratés quand le
 * JavaScript tourne), et le CSS (`@media (scripting: none)`) masque alors le
 * `<select>` inerte au profit de ces liens.
 */
export function SelecteurLangue({
  langue,
  langues,
  libelle,
}: {
  langue: Langue;
  langues: readonly Langue[];
  libelle: string;
}) {
  const { chemin } = separerLangue(usePathname());
  return (
    <div className="selecteur-langue">
      <select
        className="selecteur-langue__select"
        aria-label={libelle}
        value={langue}
        onChange={(evenement) => {
          const cible = evenement.target.value as Langue;
          if (cible !== langue) window.location.assign(cheminLocalise(cible, chemin));
        }}
      >
        {langues.map((cible) => (
          <option key={cible} value={cible} lang={baliseLang(cible)}>
            {NOMS_LANGUES[cible]}
          </option>
        ))}
      </select>
      <noscript>
        <nav className="selecteur-langue__repli" aria-label={libelle}>
          {langues.map((cible) => (
            <a
              key={cible}
              className="selecteur-langue__lien"
              href={cheminLocalise(cible, chemin)}
              lang={baliseLang(cible)}
              hrefLang={baliseLang(cible)}
              aria-current={cible === langue ? 'true' : undefined}
            >
              {NOMS_LANGUES[cible]}
            </a>
          ))}
        </nav>
      </noscript>
    </div>
  );
}
