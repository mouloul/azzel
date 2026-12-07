'use client';

import { usePathname } from 'next/navigation';

import {
  NOMS_COURTS_LANGUES,
  NOMS_LANGUES,
  cheminLocalise, separerLangue,
  type Langue,
} from '@azzel/shared';

/**
 * Sélecteur de langue de l'en-tête (story 13.1, UX-DR-42) : un ensemble de
 * liens, sans JavaScript d'interaction. Chaque lien porte le nom de sa langue
 * dans cette langue (« Français », « العربية », « English ») et son attribut
 * `lang`, mène à la MÊME page dans la langue choisie, et offre une cible
 * tactile d'au moins 44 px (cf. `.selecteur-langue__lien`). La langue courante
 * porte `aria-current="true"`.
 *
 * Sous 640 px, le CSS bascule du nom complet vers un code court (« FR », « ع »,
 * « EN ») pour alléger l'en-tête mobile : les deux formes sont rendues, seule
 * l'une est affichée, et `aria-label` garde le nom complet comme nom accessible
 * quelle que soit la forme visible.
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
          aria-label={NOMS_LANGUES[cible]}
          aria-current={cible === langue ? 'true' : undefined}
        >
          <span className="selecteur-langue__nom">{NOMS_LANGUES[cible]}</span>
          <span className="selecteur-langue__code" aria-hidden="true">
            {NOMS_COURTS_LANGUES[cible]}
          </span>
        </a>
      ))}
    </nav>
  );
}
