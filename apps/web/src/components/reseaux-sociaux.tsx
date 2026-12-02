import type { ReactElement } from 'react';

export type ReseauSocial = {
  id: 'facebook' | 'instagram' | 'tiktok';
  nom: string;
  url: string;
  /** Nom accessible du lien : annonce le réseau et l'ouverture dans un nouvel onglet. */
  libelle: string;
};

const MARQUE = 'Weekend Sportif Aït Aïssi';

/** Comptes officiels du Week-end Sportif Aït Aïssi (URLs nettoyées : ne pas y ajouter de paramètres de suivi). */
export const RESEAUX_SOCIAUX: readonly ReseauSocial[] = [
  {
    id: 'facebook',
    nom: 'Facebook',
    url: 'https://www.facebook.com/people/Weekend-Sportif-Ait-Aissi/61578660363827/',
    libelle: `${MARQUE} sur Facebook (nouvel onglet)`,
  },
  {
    id: 'instagram',
    nom: 'Instagram',
    url: 'https://www.instagram.com/weekendsportifait/',
    libelle: `${MARQUE} sur Instagram (nouvel onglet)`,
  },
  {
    id: 'tiktok',
    nom: 'TikTok',
    url: 'https://www.tiktok.com/@weekend.sportif.a',
    libelle: `${MARQUE} sur TikTok (nouvel onglet)`,
  },
];

/* Icônes monochromes, tracé simple dessiné à la main (grille 24 × 24, trait
   currentColor) : aucune dépendance, aucune couleur de marque. */
const ICONES: Record<ReseauSocial['id'], ReactElement> = {
  facebook: <path d="M14.5 4H13a3.5 3.5 0 0 0-3.5 3.5V10H7v3.5h2.5V20H13v-6.5h2.5l.5-3.5H13V7.8c0-.5.3-.8.8-.8h1.7z" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.6" fill="currentColor" />
    </>
  ),
  tiktok: <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.6 2.1 4.1 4.5 4.3" />,
};

/**
 * Liens vers les réseaux sociaux : icône puis nom, en ligne (retour à la ligne
 * propre sur petit écran). Les liens s'ouvrent dans un nouvel onglet — le
 * visiteur ne perd pas la page. `labelledBy` rattache la liste à un libellé
 * visible de la page ; sans lui, la liste s'annonce « Réseaux sociaux ».
 */
export function ReseauxSociaux({ labelledBy }: { labelledBy?: string }) {
  return (
    <ul
      className="reseaux-sociaux"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : 'Réseaux sociaux'}
    >
      {RESEAUX_SOCIAUX.map((reseau) => (
        <li key={reseau.id}>
          <a
            className="reseaux-sociaux__lien"
            href={reseau.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={reseau.libelle}
          >
            <svg
              className="reseaux-sociaux__icone"
              aria-hidden="true"
              focusable="false"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICONES[reseau.id]}
            </svg>
            {reseau.nom}
          </a>
        </li>
      ))}
    </ul>
  );
}
