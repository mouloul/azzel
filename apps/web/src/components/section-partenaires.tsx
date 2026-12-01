import { dictionnaire, interpoler, type Langue } from '@azzel/shared';

import { attributsContenuBase } from '@/lib/contenu-base';
import type { SponsorView } from '@/modules/sponsors/domain';

import { SponsorLogo } from './sponsor-logo';

/**
 * Nom du sponsor : saisi en base, donc marqué `lang="fr" dir="ltr"` quand la
 * page n'est pas en français (story 13.3.2). Le libellé d'accessibilité du
 * lien, lui, est traduit.
 */
function LienOuNom({
  sponsor,
  className,
  langue,
}: {
  sponsor: SponsorView;
  className: string;
  langue: Langue;
}) {
  const marque = attributsContenuBase(langue);
  if (sponsor.url !== null) {
    return (
      <a
        className={className}
        href={sponsor.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={interpoler(dictionnaire(langue).vitrine.partenaires.visiter, {
          nom: sponsor.nom,
        })}
      >
        {langue === 'fr' ? sponsor.nom : <span {...marque}>{sponsor.nom}</span>}
      </a>
    );
  }
  return (
    <p className={className} {...marque}>
      {sponsor.nom}
    </p>
  );
}

function Logo({ sponsor }: { sponsor: SponsorView }) {
  if (sponsor.logoUrl === null) {
    return null;
  }
  return <SponsorLogo src={sponsor.logoUrl} />;
}

function Emplacement({ sponsor, langue }: { sponsor: SponsorView; langue: Langue }) {
  return (
    <li className="aa-partenaire">
      <Logo sponsor={sponsor} />
      <LienOuNom sponsor={sponsor} className="aa-partenaire__nom" langue={langue} />
    </li>
  );
}

/**
 * Section partenaires de l’accueil (story 2.3), rendue dynamiquement à chaque
 * requête — la bascule A/B et les créations sont visibles au rechargement.
 * Option A : un emplacement signature sur bande forêt, nom en Barlow capitales,
 * mention « Partenaire signature ». Option B : grille sobre d’emplacements
 * équivalents. Vue null (aucun sponsor) : section absente, jamais de vide.
 */
export function SectionPartenaires({
  view,
  langue = 'fr',
}: {
  view: { mode: 'A' | 'B'; signature: SponsorView | null; sponsors: SponsorView[] } | null;
  langue?: Langue;
}) {
  if (view === null || view.sponsors.length === 0) {
    return null;
  }
  const textes = dictionnaire(langue).vitrine.partenaires;
  if (view.mode === 'A' && view.signature !== null) {
    const signature = view.signature;
    return (
      <section
        className="vitrine-bande vitrine-bande--foret"
        aria-labelledby="titre-partenaires"
      >
        <div className="aa-section">
          <p className="aa-eyebrow">{textes.surtitre}</p>
          <h2 className="aa-h2" id="titre-partenaires">
            {textes.titre}
          </h2>
          <div className="aa-signature">
            <p className="aa-signature__mention">{textes.signature}</p>
            <Logo sponsor={signature} />
            <LienOuNom sponsor={signature} className="aa-signature__nom" langue={langue} />
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="vitrine-bande" aria-labelledby="titre-partenaires">
      <div className="aa-section">
        <p className="aa-eyebrow">{textes.surtitre}</p>
        <h2 className="aa-h2" id="titre-partenaires">
          {textes.titre}
        </h2>
        <ul className="aa-partenaires">
          {view.sponsors.map((sponsor) => (
            <Emplacement key={sponsor.id} sponsor={sponsor} langue={langue} />
          ))}
        </ul>
      </div>
    </section>
  );
}
