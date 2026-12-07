import type { Metadata } from 'next';
import Link from 'next/link';

import { cheminLocalise, dictionnaire, interpoler } from '@azzel/shared';

import { AaPhoto } from '@/components/aa-photo';
import { assistancePhoneHref } from '@/components/assistance-button';
import { Crete, Frise } from '@/components/frise';
import {
  GlypheIngel,
  GlypheTabzimt,
  GlypheTala,
  GlypheYaz,
} from '@/components/glyphes-piliers';
import { CompteurPlaces } from '@/components/compteur-places';
import { SectionPartenaires } from '@/components/section-partenaires';
import { presentationsEpreuves } from '@/components/presentations-epreuves';
import { SectionParcours } from '@/components/section-parcours';
import { TrailerBloc } from '@/components/trailer-bloc';
import { lireTelephoneAssistancePublic } from '@/lib/assistance-phone';
import { dateCourseDansLaLangue } from '@/lib/date-course';
import { lectureBornee } from '@/lib/lecture-bornee';
import { JsonLd, jsonLdEvenement } from '@/lib/json-ld';
import { partage } from '@/lib/seo';
import { getParcoursDoc } from '@/modules/contenus/parcours/lecture';
import { getSectionParcours } from '@/modules/contenus/section-parcours';
import { RETOUR_IMAGES_PAGE_VIDE, resolveTrailerPlayer } from '@/modules/retour-images/domain';
import {
  DATE_COURSE_INCONNUE,
  getDateCourseVitrine,
  getPlacesVitrine,
  PLACES_MUETTES,
} from '@/modules/inscriptions/service';
import { getRetourImagesPage } from '@/modules/retour-images/service';
import { getPartenairesSection } from '@/modules/sponsors/service';


const PHOTOS = '/charte/photos-2026';

/** « au printemps 2027 » devient « Au printemps 2027 » en tête de phrase. */
function premiereMajuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/**
 * Teaser de l'accueil : lien PROVISOIRE, posé en recette du 04/11/2026 en
 * attendant le montage définitif. Dès qu'une adresse est enregistrée dans
 * /admin/retour-images, c'est elle qui l'emporte — ce lien n'est qu'un repli.
 */
const TEASER_PROVISOIRE = 'https://www.youtube.com/watch?v=jpvFJ2vTPZA';

// Valeurs du dossier de partenariat 2027 (« Notre vision ») ; chiffres du
// bilan officiel de l'édition 2026 (réunion du 4 avril 2026).
const PILIERS = [
  { cle: 'sport', Glyphe: GlypheYaz },
  { cle: 'jeunesse', Glyphe: GlypheTala },
  { cle: 'generations', Glyphe: GlypheTabzimt },
  { cle: 'nature', Glyphe: GlypheIngel },
] as const;

import '../vue-parcours.css';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

export async function generateMetadata({ params }: PropsLangue): Promise<Metadata> {
  const langue = await langueDePage(params);
  const { title, description } = dictionnaire(langue).accueil.metadata;
  return metadonneesDePage(params, '/', {
    // `absolute` : le gabarit du layout doublerait « Week-end Sportif Aït Aïssi ».
    title: { absolute: title },
    description,
    ...partage({ titre: title, description, chemin: '/', langue }),
  });
}

// Section partenaires lue en base (bascule A/B « sans dev », FR-22). La page
// est mise en cache 60 s au lieu d'être rendue à chaque requête : le hero, les
// chiffres 2026 et le CTA ne dépendent plus de Postgres pour s'afficher
// (budget : premier rendu lisible < 5 s en 3G lent). Les écritures de
// /admin/sponsors invalident la page immédiatement (revalidatePath).
export const revalidate = 60;

export default async function HomePage({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  const { accueil, coquille, vitrine } = dictionnaire(langue);
  // Titre du hero : « {lieu} » porte l'emphase (<em>), le reste de la phrase l'entoure.
  const [titreAvant = '', titreApres = ''] = accueil.hero.titreModele.split('{lieu}');
  // Chaque lecture en base est bornée (lib/lecture-bornee) : une base muette
  // ne doit ni bloquer le build, ni figer l'accueil.
  const [telephone, partenaires, parcours, retourImages, places, dateCourseBrute] = await Promise.all([
    // Déjà bornée, avec repli, dans lireTelephoneAssistancePublic.
    lireTelephoneAssistancePublic(),
    lectureBornee(getPartenairesSection(), null, 'partenaires'),
    lectureBornee(getSectionParcours(), { epreuves: [] }, 'parcours'),
    lectureBornee(getRetourImagesPage(), RETOUR_IMAGES_PAGE_VIDE, 'retour en images'),
    lectureBornee(getPlacesVitrine(), PLACES_MUETTES, 'places'),
    lectureBornee(getDateCourseVitrine(), DATE_COURSE_INCONNUE, 'date de course'),
  ]);
  // La vidéo de l'admin prime ; sans elle, le teaser provisoire. Le bloc ne
  // charge rien avant le clic : le budget de premier chargement est intact.
  const teaser = retourImages.trailer ?? resolveTrailerPlayer(TEASER_PROVISOIRE);
  const dateCourse = dateCourseDansLaLangue(langue, dateCourseBrute);
  const evenement = jsonLdEvenement(dateCourseBrute.iso, langue);

  return (
    <>
      {evenement && <JsonLd donnees={evenement} />}
      <Frise />
      {/* Hero plein écran (story 9.2) : photo de la ligne de départ 2026
          conservée (LCP), en-tête du site posé dessus (body:has(.aa-hero--plein),
          sans JS), titre condensé à très grande échelle à gauche, rail de
          chiffres clés cloisonné à droite (sous le titre en mobile). Le bandeau
          de date et le badge des épreuves se fondent dans le rail. Les chiffres
          du rail sont les seuls officiels : date, épreuves, départ, cadre —
          D+ et tracés 2027 attendent la confirmation du comité (page /parcours).
          Revue visuelle du 04/11/2026 (B1) : la clé « Épreuves » annonçait
          « 35 km · 12 km » alors que la section parcours, plus bas sur la même
          page, publie les 28 km du relevé d'essai. Aucune distance n'est plus
          figée ici : elles viennent toutes de parcours.json, avec leur mention
          « tracé provisoire ».
          Recette du 04/11/2026 : la date exacte n'est publique que si
          l'organisation l'a décidé (réglage d'administration). Tant que non, la
          vitrine ne dit que la saison, ici comme dans l'accroche et la section
          des épreuves — une seule source, getDateCourseVitrine. */}
      <section className="aa-hero aa-hero--plein" aria-labelledby="titre-accueil">
        <AaPhoto
          variant="couverture"
          priority
          src={`${PHOTOS}/aitaissi-2026-ligne-depart-640.webp`}
          srcLarge={`${PHOTOS}/aitaissi-2026-ligne-depart-1280.webp`}
          alt={accueil.hero.photoAlt}
          width={640}
          height={360}
        />
        <div className="aa-hero__veil" aria-hidden="true" />
        <div className="aa-hero__body">
          <h1 className="aa-hero__title" id="titre-accueil">
            {titreAvant}
            <em>{coquille.nomLieu}</em>
            {titreApres === '' ? null : titreApres}
          </h1>
          <Crete />
          {/* Recette du 04/11/2026 : les quatre clés formaient un tableau cloisonné
              sans hiérarchie. La date passe en vedette (crête ocre dessous), les trois
              autres clés suivent sur une rangée — mêmes faits, même ordre. */}
          <dl className="aa-hero__rail">
            <div className="aa-hero__rail-vedette">
              <dt>{accueil.hero.date}</dt>
              <dd>
                <span className="aa-hero__rang">{accueil.hero.edition}</span>
                {premiereMajuscule(dateCourse.libelle)}
              </dd>
            </div>
            <div className="aa-hero__rail-cles">
              <div className="aa-hero__cle">
                <dt>{accueil.hero.epreuves}</dt>
                <dd>{accueil.hero.epreuvesValeur}</dd>
              </div>
              <div className="aa-hero__cle">
                <dt>{accueil.hero.depart}</dt>
                <dd>{accueil.hero.departValeur}</dd>
              </div>
              <div className="aa-hero__cle">
                <dt>{accueil.hero.cadre}</dt>
                <dd>{accueil.hero.cadreValeur}</dd>
              </div>
            </div>
          </dl>
          {/* Accroche (recette 04/11/2026) : la phrase descriptive ne disait rien
              que le rail ne dise déjà. Elle s’appuie désormais sur la première
              édition — sans chiffre ici, le bilan 2026 plus bas porte les chiffres
              officiels. */}
          <p className="aa-hero__meta">
            {interpoler(accueil.hero.meta, { date: dateCourse.phrase })}
          </p>
          <CompteurPlaces places={places} langue={langue} />
          <div className="aa-hero__actions">
            {/* Recette du 04/11/2026 : « Participer » plutôt que « S'inscrire » —
                le parcours derrière (connexion puis inscription) est inchangé. */}
            <Link className="socle-action" href={cheminLocalise(langue, '/connexion?parcours=inscription')}>
              {accueil.hero.participer}
            </Link>
            <a
              className="socle-action socle-action--contour"
              href={assistancePhoneHref(telephone)}
            >
              {vitrine.appelerEquipe}
            </a>
          </div>
        </div>
      </section>

      {/* Bilan 2026 — recette du 04/11/2026 : le teaser porte la section. Gros
          encart vidéo pleine largeur, les quatre chiffres officiels en rangée
          juste dessous. Rien n'est chargé avant le clic sur le poster. */}
      {/* Recette du 04/11/2026 : plus de surtitre ni d'intertitre au-dessus de la
          vidéo — elle ouvre la section seule. Le titre revient juste avant les
          chiffres, qu'il introduit littéralement. */}
      <section
        className="vitrine-bande vitrine-bande--foret aa-bilan"
        aria-labelledby="titre-bilan-2026"
      >
        <div className="aa-section">
          {teaser !== null ? (
            <div className="aa-bilan__teaser">
              <TrailerBloc player={teaser} libelles={vitrine.trailer} auto />
            </div>
          ) : null}

          <h2 className="aa-h2 aa-bilan__titre" id="titre-bilan-2026">
            {accueil.bilan.titre}
          </h2>
          <dl className="aa-bilan__rail">
            <div className="aa-bilan__stat">
              <dt>{accueil.bilan.inscrits}</dt>
              <dd>279</dd>
            </div>
            <div className="aa-bilan__stat">
              <dt>{accueil.bilan.dossards}</dt>
              <dd>222</dd>
            </div>
            <div className="aa-bilan__stat">
              <dt>{accueil.bilan.finishers}</dt>
              <dd>214</dd>
              <dd>{accueil.bilan.dontFemmes}</dd>
            </div>
            <div className="aa-bilan__stat">
              <dt>{accueil.bilan.enfants}</dt>
              <dd>116</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Section « épreuves » et section « parcours » FUSIONNÉES (recette du
          05/11/2026) : l'accueil montrait d'abord deux cartes d'accroche, puis,
          plus bas, un sélecteur et une fiche. Un seul bloc désormais — on choisit
          28 km ou 13 km, et le détail de l'épreuve (chiffres, carte en relief,
          profil) s'affiche juste en dessous. Reprise de la vue du POC 3D. */}
      <SectionParcours
        langue={langue}
        entete={{
          id: 'titre-epreuves-2027',
          surtitre: accueil.epreuves.surtitre,
          titre: accueil.epreuves.titre,
          chapeau: interpoler(accueil.epreuves.chapeau, {
            date: premiereMajuscule(dateCourse.phrase),
          }),
        }}
        presentations={presentationsEpreuves(langue)}
        sansLienDetail
        pied={
          <>
            {/* Retour comité 2027 : le lien texte « Parcours, horaires et
                consignes » passait inaperçu et promettait des horaires que la
                page ne publie pas. Un vrai bouton, qui dit ce qu'on y trouve. */}
            <p className="aa-liens-vitrine">
              <Link className="socle-action socle-action--contour" href={cheminLocalise(langue, '/parcours')}>
                {accueil.epreuves.voirParcours}
              </Link>
            </p>
            <div className="aa-galerie">
              <article className="aa-galerie__carte">
                <AaPhoto
                  src={`${PHOTOS}/aitaissi-2026-celebration-montagne-640.webp`}
                  srcLarge={`${PHOTOS}/aitaissi-2026-celebration-montagne-1280.webp`}
                  alt={vitrine.photos.celebrationMontagne}
                  width={640}
                  height={360}
                />
                <div className="aa-galerie__corps">
                  <p className="aa-galerie__surtitre">{accueil.epreuves.ambiance.surtitre}</p>
                  <h3 className="aa-galerie__titre">{accueil.epreuves.ambiance.titre}</h3>
                  <p className="aa-galerie__texte">{accueil.epreuves.ambiance.texte}</p>
                  <Link className="aa-lien-texte" href={cheminLocalise(langue, '/retour-en-images')}>
                    {accueil.epreuves.ambiance.lien}
                  </Link>
                </div>
              </article>
              <article className="aa-galerie__carte">
                <AaPhoto
                  src={`${PHOTOS}/aitaissi-2026-arrivee-groupe-medailles-640.webp`}
                  srcLarge={`${PHOTOS}/aitaissi-2026-arrivee-groupe-medailles-1280.webp`}
                  alt={vitrine.photos.arriveeGroupeMedailles}
                  width={640}
                  height={360}
                />
                <div className="aa-galerie__corps">
                  <p className="aa-galerie__surtitre">{accueil.epreuves.region.surtitre}</p>
                  <h3 className="aa-galerie__titre">{accueil.epreuves.region.titre}</h3>
                  <p className="aa-galerie__texte">{accueil.epreuves.region.texte}</p>
                  <Link className="aa-lien-texte" href={cheminLocalise(langue, '/region')}>
                    {accueil.epreuves.region.lien}
                  </Link>
                </div>
              </article>
            </div>
          </>
        }
        version={getParcoursDoc()?.version ?? 0}
        view={parcours}
      />

      <section
        className="vitrine-bande"
        aria-labelledby="titre-piliers"
      >
        <div className="aa-section">
          <p className="aa-eyebrow">{accueil.valeurs.surtitre}</p>
          <h2 className="aa-h2" id="titre-piliers">
            {accueil.valeurs.titre}
          </h2>
          <p className="aa-lead">{accueil.valeurs.chapeau}</p>
          <ol className="aa-piliers">
            {PILIERS.map(({ cle, Glyphe }) => {
              const { titre, accroche, texte, chiffre, legende } = accueil.valeurs[cle];
              return (
                <li className="aa-piliers__item" key={cle}>
                  <article className="aa-card aa-pilier">
                    <Glyphe />
                    <h3 className="aa-pilier__titre">{titre}</h3>
                    <p className="aa-pilier__accroche">{accroche}</p>
                    <p className="aa-pilier__texte">{texte}</p>
                    <p className="aa-pilier__fait">
                      <span className="aa-pilier__chiffre">{chiffre}</span>
                      <span className="aa-pilier__legende">{legende}</span>
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <SectionPartenaires view={partenaires} langue={langue} />

      <section
        className="vitrine-bande vitrine-bande--foret"
        aria-labelledby="titre-contact"
      >
        <div className="aa-section">
          <p className="aa-eyebrow">{accueil.contact.surtitre}</p>
          <h2 className="aa-h2" id="titre-contact">
            {accueil.contact.titre}
          </h2>
          <p className="aa-lead">{accueil.contact.chapeau}</p>
          <div className="aa-section__actions">
            <a
              className="socle-action socle-action--contour"
              href={assistancePhoneHref(telephone)}
            >
              {vitrine.appelerEquipe}
            </a>
            <p className="aa-contact-numero">
              {langue === 'fr' ? telephone : <bdi dir="ltr">{telephone}</bdi>}
            </p>
          </div>
        </div>
      </section>
      <Frise />
    </>
  );
}
