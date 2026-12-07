'use client';

import { usePathname } from 'next/navigation';

import { NOMS_LANGUES, cheminLocalise, separerLangue, type Langue } from '@azzel/shared';

/**
 * Sélecteur de langue de l'en-tête (story 13.1, UX-DR-42) : un ensemble de
 * liens, sans JavaScript d'interaction. Chaque lien porte le nom de sa langue
 * dans cette langue (« Français », « العربية », « English ») et son attribut
 * `lang`, mène à la MÊME page dans la langue choisie, et offre une cible
 * tactile d'au moins 48 px (cf. `.selecteur-langue__lien`). La langue courante
 * porte `aria-current="true"`.
 *
 * `usePathname` ne contient ni requête ni ancre : le lien mène à la page, pas à
 * son filtrage. `<a>` plutôt que `Link` : pas de préchargement des autres
 * langues, et un vrai chargement de document pour poser `lang` et `dir`.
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
    <nav className="selecteur-langue" aria-label={libelle}>
      {langues.map((cible) => (
        <a
          key={cible}
          className="selecteur-langue__lien"
          href={cheminLocalise(cible, chemin)}
          lang={cible}
          hrefLang={cible}
          aria-current={cible === langue ? 'true' : undefined}
        >
          {NOMS_LANGUES[cible]}
        </a>
      ))}
    </nav>
  );
}
