import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AaPhoto } from '@/components/aa-photo';
import { assistancePhoneHref } from '@/components/assistance-button';
import { Crete } from '@/components/frise';
import { ReseauxSociaux } from '@/components/reseaux-sociaux';
import { lireTelephoneAssistancePublic } from '@/lib/assistance-phone';
import { libelleJourOuverture, libelleOuverture } from '@/lib/delai-ouverture';
import { lectureBornee } from '@/lib/lecture-bornee';
import { lireOuverture, OUVERTURE_ENV } from '@/lib/portail-ouverture';
import { DATE_COURSE_INCONNUE, getDateCourseVitrine } from '@/modules/inscriptions/service';

import './bientot.css';
import { CompteARebours } from './compte-a-rebours';

export const dynamic = 'force-dynamic';

const PHOTOS = '/charte/photos-2026';

/** « au printemps 2027 » devient « Printemps 2027 » en surtitre. */
function premiereMajuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** Nom affiché par la page de garde : le trail, pas le Week-end Sportif (le logo, lui, reste). */
const NOM_PAGE_GARDE = 'Trail d’Aït Aïssi';

/** `noindex` sur cette page seule : le site réel reste indexable après l'ouverture. */
export const metadata: Metadata = {
  // `absolute` : échappe au gabarit « %s — Week-end Sportif Aït Aïssi » du layout.
  title: { absolute: `${NOM_PAGE_GARDE} — Ouverture prochaine` },
  robots: { index: false, follow: false },
};

/**
 * Page de garde, servie par le portail d'ouverture (`proxy.ts`) pour toute
 * page tant que `AZZEL_OUVERTURE` est dans le futur — l'URL du visiteur ne
 * change pas. Rendu serveur complet : la date reste lisible sans JavaScript.
 *
 * Même ADN que le hero de l'accueil (photo de la ligne de départ voilée, titre
 * condensé, crête, faits clés), sans aucun lien interne : avant l'ouverture,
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

  const contenuOuverture =
    ouverture.etat === 'valide'
      ? `Le ${libelleJourOuverture(ouverture.date)} : inscriptions, parcours, e‑dossard`
      : 'À l’ouverture : inscriptions, parcours, e‑dossard';

  return (
    <section className="aa-hero page-garde" aria-labelledby="titre-garde">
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
        <p className="page-garde__accroche">
          <span>Les sentiers de la forêt de Yakouren reviennent.</span>
          <span>Le village vous attend.</span>
        </p>
        <dl className="page-garde__faits">
          <div className="page-garde__fait">
            <dt>Épreuves</dt>
            <dd>Deux trails</dd>
          </div>
          <div className="page-garde__fait">
            <dt>Départ</dt>
            <dd>Stade Agni Lhoudh</dd>
          </div>
          <div className="page-garde__fait">
            <dt>Cadre</dt>
            <dd>Forêt de Yakouren</dd>
          </div>
        </dl>
        {ouverture.etat === 'valide' ? (
          <>
            <CompteARebours
              cibleIso={ouverture.date.toISOString()}
              serveurIso={maintenant.toISOString()}
            />
            <p className="page-garde__date">
              Inscriptions le{' '}
              <time dateTime={ouverture.date.toISOString()}>{libelleOuverture(ouverture.date)}</time>
            </p>
          </>
        ) : (
          <p className="page-garde__date">Ouverture prochainement.</p>
        )}
        <p className="page-garde__apres">{contenuOuverture}</p>
        <div className="aa-hero__actions">
          <a className="socle-action socle-action--contour" href={assistancePhoneHref(telephone)}>
            Appeler l’équipe
          </a>
        </div>
        <div className="page-garde__suivre">
          <p className="page-garde__suivre-titre" id="suivre-garde">
            Suivez-nous
          </p>
          <ReseauxSociaux labelledBy="suivre-garde" />
        </div>
      </div>
    </section>
  );
}
