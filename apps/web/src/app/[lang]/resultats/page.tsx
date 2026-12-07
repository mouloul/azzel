import type { Metadata } from 'next';
import Link from 'next/link';

import { cheminLocalise, dictionnaire } from '@azzel/shared';

import { Crete, Frise } from '@/components/frise';
import { assistancePhoneHref } from '@/components/assistance-button';
import { DEFAULT_ASSISTANCE_PHONE, lireTelephoneAssistancePublic } from '@/lib/assistance-phone';
import { lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';
import { partage } from '@/lib/seo';
import { compterVisitePartage, getResultatsPublic } from '@/modules/chrono/service';

import { CarteCourse } from './carte-course';
import { ResultatsLive } from './resultats-live';

import './resultats.css';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

// Story 7.2 — page publique /resultats (FR-16, SM-5, AD-7) : SSR COMPLET à
// chaque requête (lisible < 5 s sur 3G lent — le client n'est qu'un
// rafraîchisseur), organisation par défaut, AUCUNE session. Anonymat strict :
// la page ne rend que des dossards qualifiés par épreuve/édition — jamais nom,
// contact ni photo. Comptage : chaque chargement de l'URL PARTAGEABLE
// documentée (?partage=1, valeur exacte) incrémente l'agrégat anonyme du jour
// (best effort, en parallèle — un échec n'affecte JAMAIS le rendu) ; le
// polling ne compte jamais.

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue): Promise<Metadata> {
  const langue = await langueDePage(params);
  const { metadata, partage: apercu } = dictionnaire(langue).resultats;
  return metadonneesDePage(params, '/resultats', {
    title: metadata.title,
    description: metadata.description,
    // SEO sobre : la page n'expose que des numéros de dossard — jamais indexée.
    robots: { index: false },
    // Aperçus de partage (URL ?partage=1 collée partout le jour J).
    ...partage({ titre: apercu.titre, description: apercu.description, chemin: '/resultats', langue }),
  });
}

export default async function ResultatsPage({
  params: paramsLangue,
  searchParams,
}: PropsLangue & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const langue = await langueDePage(paramsLangue);
  const d = dictionnaire(langue);
  const libelles = d.resultats;
  const params = await searchParams;

  // Lecture publique, comptage (URL documentée ?partage=1 UNIQUEMENT) et
  // assistance en PARALLÈLE (allSettled) : le comptage best effort
  // n'ajoute JAMAIS de latence au premier octet, et un échec de l'une des
  // voix n'affecte jamais les autres — le rendu reste entier.
  // allSettled attendrait indéfiniment une promesse qui ne se règle jamais :
  // chaque lecture est bornée, un délai dépassé compte comme un échec.
  const [resultatsIssue, , telephoneIssue] = await Promise.allSettled([
    lectureBorneeOuIndisponible(getResultatsPublic(), 'résultats'),
    params.partage === '1'
      ? lectureBorneeOuIndisponible(compterVisitePartage(), 'comptage partage')
      : Promise.resolve(null),
    lireTelephoneAssistancePublic(),
  ]);
  const resultats = resultatsIssue.status === 'fulfilled' ? resultatsIssue.value : null;
  const telephone =
    telephoneIssue.status === 'fulfilled' ? telephoneIssue.value : DEFAULT_ASSISTANCE_PHONE;

  return (
    <>
      <Frise />
      <section className="vitrine-bande" aria-labelledby="titre-resultats">
        <div className="aa-section">
          <p className="aa-eyebrow">{libelles.surtitre}</p>
          <h1 className="aa-h2" id="titre-resultats">
            {libelles.titre}
          </h1>
          <Crete />
          <p className="aa-lead">{libelles.chapeau}</p>

          {resultats === null ? (
            <div role="status" className="socle-carte resultats-indisponible">
              <p className="resultats-indisponible-message">
                {libelles.indisponible.message}
              </p>
              <p className="resultats-indisponible-action">
                {libelles.indisponible.action}{' '}
                <a href={assistancePhoneHref(telephone)}>{libelles.indisponible.appeler}</a>.
              </p>
            </div>
          ) : null}

          {/* Le rafraîchisseur vit AUSSI sur la page dégradée : sans état
              initial, il affiche les squelettes puis remplit au premier
              polling réussi — jamais un écran d'échec figé. */}
          <ResultatsLive initial={resultats} langue={langue} libelles={libelles.live} />

          {/* Story 7.3 — carte publique anonyme, APRÈS les classements :
              FERMÉE par défaut, hors du chemin critique (aucun script/tuile
              avant le clic — le bouton seul vit dans le HTML initial). */}
          <CarteCourse langue={langue} libelles={libelles.carte} />

          <p className="aa-liens-vitrine">
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              {libelles.voirParcours}
            </Link>
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/')}>
              {d.vitrine.revenirAccueil}
            </Link>
          </p>
        </div>
      </section>
      <Frise />
    </>
  );
}
