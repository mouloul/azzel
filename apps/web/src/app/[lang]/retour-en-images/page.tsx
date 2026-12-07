import type { Metadata } from 'next';
import Link from 'next/link';

import { cheminLocalise, dictionnaire, type Dictionnaire } from '@azzel/shared';

import { AaPhoto } from '@/components/aa-photo';
import { Crete, Frise } from '@/components/frise';
import { attributsContenuBase } from '@/lib/contenu-base';
import { lectureBornee } from '@/lib/lecture-bornee';
import { nomSite, partage } from '@/lib/seo';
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
const GALERIE_2026: readonly { nom: string; alt: keyof Dictionnaire['vitrine']['photos'] }[] = [
  { nom: 'ligne-depart', alt: 'ligneDepart' },
  { nom: 'depart-peloton', alt: 'departPeloton' },
  { nom: 'coureur-847', alt: 'coureur847' },
  { nom: 'celebration-montagne', alt: 'celebrationMontagne' },
  { nom: 'accueil-public', alt: 'accueilPublic' },
  { nom: 'accueil-village', alt: 'accueilVillage' },
  { nom: 'fete-medaille', alt: 'feteMedaille' },
  { nom: 'arrivee-groupe-medailles', alt: 'arriveeGroupeMedailles' },
  { nom: 'pouces-leves', alt: 'poucesLeves' },
  { nom: 'coureurs-dossards', alt: 'coureursDossards' },
  { nom: 'arche-village', alt: 'archeVillage' },
  { nom: 'public-arche', alt: 'publicArche' },
  { nom: 'groupe-benevoles', alt: 'groupeBenevoles' },
  { nom: 'groupe-participants', alt: 'groupeParticipants' },
  { nom: 'tennis-de-table', alt: 'tennisDeTable' },
];

// Page dédiée (arborescence charte) — la matière 1ʳᵉ édition reste une question
// ouverte : trailer et témoignages se dégradent proprement (blocs absents),
// la page reste digne (intro + galerie) sans section vide ni « bientôt ».
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue): Promise<Metadata> {
  const langue = await langueDePage(params);
  const { title, description } = dictionnaire(langue).retourEnImages.metadata;
  return metadonneesDePage(params, '/retour-en-images', {
    title,
    description,
    ...partage({ titre: `${title} — ${nomSite(langue)}`, description, chemin: '/retour-en-images', langue }),
  });
}

export default async function RetourEnImagesPage({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  const { retourEnImages, vitrine } = dictionnaire(langue);
  // Témoignages saisis en base : en français jusqu'à la 13.7, marqués comme
  // tels quand la page est servie dans une autre langue.
  const marqueBase = attributsContenuBase(langue);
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
          <p className="aa-eyebrow">{retourEnImages.surtitre}</p>
          <h1 className="aa-h2" id="titre-retour-images">
            {retourEnImages.titre}
          </h1>
          <Crete />
          <p className="aa-lead">{retourEnImages.chapeau}</p>

          {trailer !== null ? (
            <section className="aa-retour-section" aria-labelledby="titre-trailer">
              <h2 className="aa-h3" id="titre-trailer">
                {retourEnImages.titreFilm}
              </h2>
              <TrailerBloc player={trailer} libelles={vitrine.trailer} />
            </section>
          ) : null}

          {temoignages.length > 0 ? (
            <section className="aa-retour-section" aria-labelledby="titre-temoignages">
              <h2 className="aa-h3" id="titre-temoignages">
                {retourEnImages.titreTemoignages}
              </h2>
              <div className="aa-temoignages" {...marqueBase}>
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
              {retourEnImages.titreGalerie}
            </h2>
            <div className="aa-galerie aa-galerie--photos">
              {GALERIE_2026.map((photo) => (
                <AaPhoto
                  key={photo.nom}
                  src={`${PHOTOS}/aitaissi-2026-${photo.nom}-640.webp`}
                  srcLarge={`${PHOTOS}/aitaissi-2026-${photo.nom}-1280.webp`}
                  alt={vitrine.photos[photo.alt]}
                  width={640}
                  height={360}
                />
              ))}
            </div>
            <p className="aa-note">{retourEnImages.credit}</p>
          </section>

          <p className="aa-liens-vitrine">
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              {retourEnImages.lienParcours}
            </Link>
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/')}>
              {vitrine.revenirAccueil}
            </Link>
          </p>
        </div>
      </section>
      <Frise />
    </>
  );
}
