import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AaPhoto } from '@/components/aa-photo';
import { assistancePhoneHref } from '@/components/assistance-button';
import { Crete } from '@/components/frise';
import { ReseauxSociaux } from '@/components/reseaux-sociaux';
import { lireTelephoneAssistancePublic } from '@/lib/assistance-phone';
import { libelleOuverture } from '@/lib/delai-ouverture';
import { lectureBornee } from '@/lib/lecture-bornee';
import { lireOuverture, OUVERTURE_ENV } from '@/lib/portail-ouverture';
import { JsonLd, jsonLdEvenement } from '@/lib/json-ld';
import { partage } from '@/lib/seo';
import { DATE_COURSE_INCONNUE, getDateCourseVitrine } from '@/modules/inscriptions/service';

import './bientot.css';
import { CompteARebours } from './compte-a-rebours';

export const dynamic = 'force-dynamic';

const PHOTOS = '/charte/photos-2026';

/**
 * Distances des tracés publiés (parcours.json : 28,0 km et 13,0 km). À
 * reprendre ici si un tracé change : la page de garde ne lit pas le GPX.
 */
const PROGRAMME = [
  {
    chiffre: '28 km',
    nom: 'La Grande Boucle',
    texte: 'La grande traversée : crêtes, sous-bois de la forêt de Yakouren et ruelles du village.',
  },
  {
    chiffre: '13 km',
    nom: 'La Boucle Moyenne',
    texte: 'Le même départ, les mêmes sentiers, sur une distance plus accessible.',
  },
  {
    chiffre: '2 jours',
    nom: 'Sports à découvrir',
    texte: 'Tout le week-end au stade, initiations et découvertes d’autres sports, pour petits et grands.',
  },
] as const;

/** « au printemps 2027 » devient « Printemps 2027 » en surtitre. */
function premiereMajuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** Nom affiché par la page de garde : le trail, pas le Week-end Sportif (le logo, lui, reste). */
const NOM_PAGE_GARDE = 'Trail d’Aït Aïssi';

const TITRE_GARDE = `${NOM_PAGE_GARDE} — Inscriptions bientôt ouvertes`;
const DESCRIPTION_GARDE =
  'Le Trail d’Aït Aïssi revient pour sa 2ᵉ édition : 28 km et 13 km sur les sentiers d’Aït Aïssi et dans la forêt de Yakouren, deux jours de sport et de fête. Ouverture des inscriptions très bientôt.';

/**
 * Indexable : le portail sert cette page sous TOUTES les URL de la vitrine
 * jusqu'à l'ouverture. Un `noindex` sortirait le domaine des moteurs pendant
 * ce temps ; la canonique `/` évite les doublons, et la page de chaque URL
 * reprend sa propre canonique à l'ouverture.
 */
export const metadata: Metadata = {
  // `absolute` : échappe au gabarit « %s — Week-end Sportif Aït Aïssi » du layout.
  title: { absolute: TITRE_GARDE },
  description: DESCRIPTION_GARDE,
  ...partage({ titre: TITRE_GARDE, description: DESCRIPTION_GARDE, chemin: '/' }),
};

/**
 * Page de garde, servie par le portail d'ouverture (`proxy.ts`) pour toute
 * page tant que `AZZEL_OUVERTURE` est dans le futur — l'URL du visiteur ne
 * change pas. Rendu serveur complet : la date reste lisible sans JavaScript.
 *
 * Même ADN que le hero de l'accueil (photo de la ligne de départ voilée, titre
 * condensé, crête, programme), sans aucun lien interne : avant l'ouverture,
 * tout mène ici. Le seul lien est `tel:` (« Appeler l'équipe »).
 */
export default async function BientotPage() {
  const maintenant = new Date();
  const ouverture = lireOuverture(process.env[OUVERTURE_ENV]);

  // Sans portail (variable absente) ou après l'heure dite : rien à garder.
  if (ouverture.etat === 'absente' || (ouverture.etat === 'valide' && maintenant >= ouverture.date)) {
    redirect('/');
  }

  // Lectures bornées (lib/lecture-bornee) : une base muette ne retient jamais
  // la page de garde. La date exacte de la course n'est publique que si
  // l'organisation l'a décidé : on n'affiche que le libellé de la vitrine,
  // comme l'accueil. Le téléphone est déjà borné, avec repli.
  const [telephone, dateCourse] = await Promise.all([
    lireTelephoneAssistancePublic(),
    lectureBornee(getDateCourseVitrine(), DATE_COURSE_INCONNUE, 'date de course'),
  ]);

  const evenement = jsonLdEvenement(dateCourse.iso);

  return (
    <section className="aa-hero page-garde" aria-labelledby="titre-garde">
      {/* L'événement (schema.org) : Google le lit dès maintenant, sous toutes les URL. */}
      {evenement && <JsonLd donnees={evenement} />}
      <AaPhoto
        variant="couverture"
        priority
        src={`${PHOTOS}/aitaissi-2026-ligne-depart-640.webp`}
        srcLarge={`${PHOTOS}/aitaissi-2026-ligne-depart-1280.webp`}
        alt="Coureurs rassemblés au départ du trail, au stade Agni Lhoudh, édition 2026"
        width={640}
        height={360}
      />
      <div className="aa-hero__veil" aria-hidden="true" />
      <div className="page-garde__corps">
        <span className="page-garde__logo" aria-hidden="true" />
        <p className="page-garde__surtitre">
          2ᵉ édition · {premiereMajuscule(dateCourse.libelle)}
        </p>
        <h1 className="page-garde__titre" id="titre-garde">
          {NOM_PAGE_GARDE}
        </h1>
        <Crete />
        <p className="page-garde__accroche">Les sentiers d’Aït Aïssi vous ont manqué ? Nous aussi.</p>
        {/* Chiffres du bilan officiel 2026, les mêmes que l'accueil : le teasing
            ne promet rien que l'édition passée n'ait montré. */}
        <div className="page-garde__recit">
          <p>
            En 2026, pour sa toute première édition, le trail a réuni 279 inscrits.
            214 coureurs, dont 36 femmes, ont franchi l’arrivée sous les chants et le
            bendir de tout un village, et 116 enfants ont pris le départ de la Course
            Kids.
          </p>
          <p>
            Cette fois, on vous donne rendez-vous {dateCourse.phrase} : deux jours de sport
            et de fête au départ du stade Agni Lhoudh, et un village entier prêt à vous
            accueillir.
          </p>
        </div>
        <div className="page-garde__programme">
          <p className="page-garde__etiquette" id="programme-garde">
            Au programme
          </p>
          <ul className="page-garde__epreuves" aria-labelledby="programme-garde">
            {PROGRAMME.map(({ chiffre, nom, texte }) => (
              <li className="page-garde__epreuve" key={nom}>
                <p className="page-garde__epreuve-chiffre">{chiffre}</p>
                <h2 className="page-garde__epreuve-nom">{nom}</h2>
                <p className="page-garde__epreuve-texte">{texte}</p>
              </li>
            ))}
          </ul>
        </div>
        {ouverture.etat === 'valide' ? (
          <>
            <p className="page-garde__etiquette">Le compte à rebours est lancé</p>
            <CompteARebours
              cibleIso={ouverture.date.toISOString()}
              serveurIso={maintenant.toISOString()}
            />
            <p className="page-garde__date">
              Ouverture des inscriptions le{' '}
              <time dateTime={ouverture.date.toISOString()}>{libelleOuverture(ouverture.date)}</time>
            </p>
          </>
        ) : (
          <p className="page-garde__date">Ouverture prochainement.</p>
        )}
        <div className="aa-hero__actions">
          <a className="socle-action socle-action--contour" href={assistancePhoneHref(telephone)}>
            Appeler l’équipe
          </a>
        </div>
        <div className="page-garde__suivre">
          <p className="page-garde__suivre-titre" id="suivre-garde">
            Suivez l’aventure en attendant
          </p>
          <p className="page-garde__suivre-texte">
            Photos de la première édition, coulisses de la préparation, dernières
            nouvelles : tout se passe sur nos réseaux.
          </p>
          <ReseauxSociaux labelledBy="suivre-garde" />
        </div>
      </div>
    </section>
  );
}
