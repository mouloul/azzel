import type { Metadata } from 'next';
import Link from 'next/link';

import { cheminLocalise, dictionnaire, type Langue } from '@azzel/shared';

import { Crete, Frise } from '@/components/frise';
import { presentationsEpreuves } from '@/components/presentations-epreuves';
import { RavitaillementsListe } from '@/components/ravitaillements-liste';
import { SectionParcours } from '@/components/section-parcours';
import { lectureBornee } from '@/lib/lecture-bornee';
import { nomSite, partage } from '@/lib/seo';
import { getParcoursDoc } from '@/modules/contenus/parcours/lecture';
import { getSectionParcours, SECTION_PARCOURS_VIDE } from '@/modules/contenus/section-parcours';

import '../../vitrine-textes.css';
import '../../vue-parcours.css';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue): Promise<Metadata> {
  const langue = await langueDePage(params);
  const { title, description } = dictionnaire(langue).parcours.metadata;
  return metadonneesDePage(params, '/parcours', {
    title,
    description,
    ...partage({ titre: `${title} — ${nomSite(langue)}`, description, chemin: '/parcours', langue }),
  });
}

export default async function ParcoursPage({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  const { parcours: libelles } = dictionnaire(langue);
  // Lecture bornée (lib/lecture-bornee) : une base muette rendait la page
  // jusqu'au timeout de 300 s de la fonction Vercel (504) au lieu du repli
  // déjà appliqué sur l'accueil pour cette même lecture.
  const parcours = await lectureBornee(getSectionParcours(), SECTION_PARCOURS_VIDE, 'parcours');

  if (parcours.epreuves.length === 0) {
    return (
      <>
        <Frise />
        <section className="vitrine-bande" aria-labelledby="titre-parcours">
          <div className="aa-section">
            <p className="aa-eyebrow">{libelles.surtitre}</p>
            <h1 className="aa-h2" id="titre-parcours">
              {libelles.titre}
            </h1>
            <Crete />
            <p className="aa-lead">{libelles.chapeau}</p>
            <p className="aa-note">{libelles.sansEpreuves}</p>
            <LiensVitrine langue={langue} />
          </div>
        </section>
        <Frise />
      </>
    );
  }

  return (
    <>
      <Frise />
      {/* Même vue que l'accueil (sélecteur 28 km / 13 km, carte en relief,
          profil) : une seule composition pour les deux pages. */}
      <SectionParcours
        langue={langue}
        entete={{
          id: 'titre-parcours',
          surtitre: libelles.surtitre,
          titre: libelles.titre,
          chapeau: libelles.chapeau,
          h1: true,
        }}
        pied={
          <>
            <RavitaillementsListe langue={langue} />
            <LiensVitrine langue={langue} />
          </>
        }
        presentations={presentationsEpreuves(langue)}
        sansLienDetail
        version={getParcoursDoc()?.version ?? 0}
        view={parcours}
      />
      <Frise />
    </>
  );
}

function LiensVitrine({ langue }: { langue: Langue }) {
  const { parcours, vitrine } = dictionnaire(langue);
  return (
    <p className="aa-liens-vitrine">
      <Link className="aa-lien-texte" href={cheminLocalise(langue, '/region')}>
        {parcours.lienRegion}
      </Link>
      <Link className="aa-lien-texte" href={cheminLocalise(langue, '/')}>
        {vitrine.revenirAccueil}
      </Link>
    </p>
  );
}
