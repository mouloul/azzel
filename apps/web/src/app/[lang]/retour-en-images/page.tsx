import Link from 'next/link';

import { cheminLocalise } from '@azzel/shared';

import { AaPhoto } from '@/components/aa-photo';
import { Crete, Frise } from '@/components/frise';
import { lectureBornee } from '@/lib/lecture-bornee';
import {
  RETOUR_IMAGES_PAGE_VIDE,
  type RetourImagesPageView,
} from '@/modules/retour-images/domain';
import { getRetourImagesPage } from '@/modules/retour-images/service';

import { TrailerBloc } from '@/components/trailer-bloc';

import '../../vitrine-textes.css';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

const PHOTOS = '/charte/photos-2026';

/**
 * Galerie de l'édition 2026. Les photos où des enfants ou des adolescents sont
 * le sujet principal sont écartées : la page est publique et aucune
 * autorisation parentale n'a été recueillie.
 */
const GALERIE_2026: readonly { nom: string; alt: string }[] = [
  { nom: 'ligne-depart', alt: 'Coureurs rassemblés sur la ligne de départ du trail, édition 2026' },
  { nom: 'depart-peloton', alt: 'Le peloton s’élance sur le terrain du village, édition 2026' },
  { nom: 'coureur-847', alt: 'Coureur en maillot rayé, dossard 847, sur le parcours, édition 2026' },
  { nom: 'celebration-montagne', alt: 'Coureurs en célébration sur le sentier, en montagne, édition 2026' },
  { nom: 'accueil-public', alt: 'Un coureur salue, bras ouverts, le public massé le long du parcours, édition 2026' },
  { nom: 'accueil-village', alt: 'Femmes du village en tenue traditionnelle offrant un plat aux coureurs, édition 2026' },
  { nom: 'fete-medaille', alt: 'Coureur médaillé fêté par les femmes du village, édition 2026' },
  { nom: 'arrivee-groupe-medailles', alt: 'Coureurs à l’arrivée, médailles au cou, édition 2026' },
  { nom: 'pouces-leves', alt: 'Trois coureurs souriants, pouces levés, dossards au torse, édition 2026' },
  { nom: 'coureurs-dossards', alt: 'Cinq coureurs posent ensemble après la course, édition 2026' },
  { nom: 'arche-village', alt: 'L’arche du trail et la foule dans le village-départ, édition 2026' },
  { nom: 'public-arche', alt: 'Le public rassemblé sous l’arche d’arrivée, édition 2026' },
  { nom: 'groupe-benevoles', alt: 'Grande photo de groupe des bénévoles et des participants, édition 2026' },
  { nom: 'groupe-participants', alt: 'Participants réunis pour une photo de groupe devant les tentes, édition 2026' },
  { nom: 'tennis-de-table', alt: 'Partie de tennis de table dans le village du week-end sportif, édition 2026' },
];

// Page dédiée (arborescence charte) — la matière 1ʳᵉ édition reste une question
// ouverte : trailer et témoignages se dégradent proprement (blocs absents),
// la page reste digne (intro + galerie) sans section vide ni « bientôt ».
export const dynamic = 'force-dynamic';

const metadata = {
  title: 'Retour en images',
  description:
    'Vidéo de la première édition, témoignages des coureurs et photos du Week-end Sportif Aït Aïssi 2026.',
};

export function generateMetadata({ params }: PropsLangue) {
  return metadonneesDePage(params, '/retour-en-images', metadata);
}

export default async function RetourEnImagesPage({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  // Page publique : aucune erreur ne doit casser la coquille (intro + galerie).
  // La panne de base est déjà dégradée en vue vide par le service (warning) ;
  // ici, toute erreur résiduelle (organisation absente, bug de code) rend
  // elle aussi la page sans matière — le bug reste tracé en console.error.
  let vue: RetourImagesPageView = RETOUR_IMAGES_PAGE_VIDE;
  try {
    vue = await lectureBornee(getRetourImagesPage(), RETOUR_IMAGES_PAGE_VIDE, 'retour en images');
  } catch (error) {
    console.error(
      '[vitrine] page retour en images : lecture impossible, page rendue sans matière —',
      error instanceof Error ? error.message : error,
    );
  }
  const { trailer, temoignages } = vue;

  return (
    <>
      <Frise />
      <section className="vitrine-bande" aria-labelledby="titre-retour-images">
        <div className="aa-section">
          <p className="aa-eyebrow">Édition 2026</p>
          <h1 className="aa-h2" id="titre-retour-images">
            Retour en images
          </h1>
          <Crete />
          <p className="aa-lead">
            En 2026, la première édition a réuni coureurs, familles et bénévoles
            au village d’Aït Aïssi. Retrouvez ici la vidéo de l’édition, les mots
            des coureurs et quelques images du week-end.
          </p>

          {trailer !== null ? (
            <section className="aa-retour-section" aria-labelledby="titre-trailer">
              <h2 className="aa-h3" id="titre-trailer">
                Le film de la première édition
              </h2>
              <TrailerBloc player={trailer} />
            </section>
          ) : null}

          {temoignages.length > 0 ? (
            <section className="aa-retour-section" aria-labelledby="titre-temoignages">
              <h2 className="aa-h3" id="titre-temoignages">
                Ils ont couru en 2026
              </h2>
              <div className="aa-temoignages">
                {temoignages.map((temoignage) => (
                  <article className="aa-card aa-temoignage" key={temoignage.id}>
                    <div className="aa-temoignage__entete">
                      <span className="aa-temoignage__avatar" aria-hidden="true">
                        {temoignage.initiales}
                      </span>
                      <div>
                        <p className="aa-temoignage__prenom">{temoignage.prenom}</p>
                        <p className="aa-temoignage__edition">
                          {temoignage.editionReference}
                        </p>
                      </div>
                    </div>
                    <blockquote className="aa-temoignage__citation">
                      <p>« {temoignage.citation} »</p>
                    </blockquote>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <section className="aa-retour-section" aria-labelledby="titre-galerie">
            <h2 className="aa-h3" id="titre-galerie">
              La galerie 2026
            </h2>
            <div className="aa-galerie aa-galerie--photos">
              {GALERIE_2026.map((photo) => (
                <AaPhoto
                  key={photo.nom}
                  src={`${PHOTOS}/aitaissi-2026-${photo.nom}-640.webp`}
                  srcLarge={`${PHOTOS}/aitaissi-2026-${photo.nom}-1280.webp`}
                  alt={photo.alt}
                  width={640}
                  height={360}
                />
              ))}
            </div>
            <p className="aa-note">Photos officielles de l’édition 2026 — @rabahhouali.</p>
          </section>

          <p className="aa-liens-vitrine">
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              Découvrir les parcours 2027
            </Link>
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/')}>
              Revenir à l’accueil
            </Link>
          </p>
        </div>
      </section>
      <Frise />
    </>
  );
}
