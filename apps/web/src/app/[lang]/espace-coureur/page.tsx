import type { ReactNode } from 'react';

import {
  cheminLocalise,
  dictionnaire,
  interpoler,
  type Langue,
} from '@azzel/shared';

import { AssistanceButton } from '@/components/assistance-button';
import { LogoutButton } from '@/components/logout-button';
import { ModeleContenuBase } from '@/components/modele-contenu-base';
import { ModeleAvecValeur, ValeurLtr } from '@/components/valeur-ltr';
import { lireTelephoneAssistance } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';
import { attributsContenuBase } from '@/lib/contenu-base';
import { nomEpreuveTraduit, nomPorteLaDistance } from '@/lib/nom-epreuve';
import { dateCourseDansLaLangue } from '@/lib/date-course';
import { dateHeureDansLaLangue } from '@/lib/date-heure';
import { lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';
import { messageErreurPage } from '@/lib/message-erreur-page';
import { CONNEXION_PATH } from '@/modules/iam/constants';
import { requireRolePage } from '@/modules/iam/session';

import { libelleEpreuve } from '@/modules/inscriptions/domain';
import { toApiError as toInscriptionsApiError } from '@/modules/inscriptions/errors';
import {
  getChecklistState,
  type ChecklistPiece,
  type ChecklistRecap,
  type EditionSummary,
} from '@/modules/inscriptions/service';

import {
  categorieDansLaLangue,
  compteurPieces,
  estComplet,
  etatPiece,
  libelleAction,
  libellePiece,
  statutDansLaLangue,
} from './checklist-view';
import { LangueEmailsForm } from './langue-emails-form';
import '../../dossier.css';
import { metadonneesDePage, type PropsLangue, langueDePage } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, '/espace-coureur', {
    title: dictionnaire(langue).espaceCoureur.metadata.title,
  });
}

export default async function EspaceCoureurPage({ params }: Partial<PropsLangue> = {}) {
  const langue = await langueDePage(params);
  const d = dictionnaire(langue);
  const t = d.espaceCoureur;
  const assistance = textesAssistance(langue);
  // Garde de RÔLE, pas seulement de session : un organisateur ou un
  // volontaire est renvoyé vers son espace au lieu de rester ici.
  const result = await requireRolePage('coureur', langue);
  if (result.status === 'db-unavailable') {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.connexionIndisponible.titre}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{t.connexionIndisponible.message}</p>
            <p className="error-action">{t.connexionIndisponible.action}</p>
          </div>
        </article>
      </section>
    );
  }
  const session = result.session;
  const assistancePhone = await lireTelephoneAssistance(session.organisationId);
  const assistanceBouton = (
    <AssistanceButton phone={assistancePhone} libelle={assistance.libelle} mention={assistance.mention} />
  );

  let state: Awaited<ReturnType<typeof getChecklistState>> | null = null;
  let failure: ReturnType<typeof toInscriptionsApiError> | null = null;
  try {
    state = await lectureBorneeOuIndisponible(getChecklistState(session), 'checklist coureur');
  } catch (error) {
    failure = toInscriptionsApiError(error);
  }
  const erreurDossier =
    failure === null ? null : messageErreurPage(failure.envelope.error, d, langue);

  return (
    <section className="auth auth-wide dossier-section espace">
      <article className="card espace-compte">
        <p className="surtitre">{t.surtitre}</p>
        <h1>{t.compte.titre}</h1>
        <p className="lead">
          {t.compte.leadAvant}{' '}
          <strong>
            <ValeurLtr langue={langue}>{session.email}</ValeurLtr>
          </strong>
          {t.compte.leadApres}
        </p>
        <p className="meta">
          {interpoler(t.compte.session, {
            date: dateHeureDansLaLangue(langue, session.createdAt.toISOString()),
          })}
        </p>
        <p className="hint">{t.compte.unique}</p>
        <div className="auth-alt espace-compte__action">
          <LogoutButton
            libelle={t.compte.deconnexion}
            libelleEnCours={t.compte.deconnexionEnCours}
            destination={cheminLocalise(langue, CONNEXION_PATH)}
          />
        </div>
      </article>

      {failure !== null && erreurDossier !== null && (
        <article className="card">
          <p className="surtitre">{t.dossier.surtitre}</p>
          <h2>{t.dossier.indisponible}</h2>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{erreurDossier.message}</p>
            <p className="error-action">{erreurDossier.action}</p>
          </div>
          <div className="auth-alt">{assistanceBouton}</div>
        </article>
      )}

      {state !== null && state.edition === null && (
        <article className="card">
          <p className="surtitre">{t.dossier.surtitre}</p>
          <h2>{t.dossier.aucuneEdition.titre}</h2>
          <p className="hint">{t.dossier.aucuneEdition.texte}</p>
          <div className="auth-alt">{assistanceBouton}</div>
        </article>
      )}

      {state !== null && state.edition !== null && (
        <ChecklistCard
          edition={state.edition}
          pieces={state.pieces}
          recap={state.recap}
          statut={state.statut ?? null}
          assistanceBouton={assistanceBouton}
          langue={langue}
        />
      )}

      <article className="card">
        <LangueEmailsForm
          langueActuelle={session.locale ?? 'fr'}
          langue={langue}
          textes={t.langueEmails}
          erreurs={{ iam: d.erreurs.iam, inscriptions: d.erreurs.inscriptions }}
        />
      </article>
    </section>
  );
}

function ChecklistCard({
  edition,
  pieces,
  recap,
  statut,
  assistanceBouton,
  langue,
}: {
  edition: EditionSummary;
  pieces: ChecklistPiece[];
  recap: ChecklistRecap | null;
  statut: string | null;
  assistanceBouton: ReactNode;
  langue: Langue;
}) {
  const d = dictionnaire(langue);
  const t = d.espaceCoureur;
  const tc = d.checklist;
  const complet = estComplet(pieces);
  const statutLu = statut === null ? null : statutDansLaLangue(statut, langue);
  const attributsBase = attributsContenuBase(langue);

  return (
    <article className="card espace-dossier">
      <p className="surtitre">{t.dossier.surtitre}</p>
      <h2>
        <ModeleContenuBase
          modele={t.dossier.titre}
          jeton="edition"
          valeur={edition.nom}
          langue={langue}
        />
      </h2>
      {statutLu !== null && (
        <p className="espace-statut">
          {t.dossier.statut}{' '}
          <span className={`socle-pastille ${statutLu.pastille}`}>
            <span className="socle-pastille-point" aria-hidden="true" />
            {statutLu.libelle}
          </span>
        </p>
      )}
      <p className="checklist-compteur" aria-live="polite">
        {compteurPieces(pieces, langue)}
      </p>
      {/* Jauge décorative : le compteur écrit ci-dessus porte déjà
          l'information, la barre ne fait que la rendre lisible d'un coup
          d'œil. */}
      <div className="checklist-jauge" aria-hidden="true">
        <span
          className="checklist-jauge__remplie"
          style={{
            width: `${pieces.length === 0 ? 0 : Math.round((pieces.filter((piece) => piece.fait).length / pieces.length) * 100)}%`,
          }}
        />
      </div>
      {complet && (
        <div role="status" className="checklist-bandeau">
          <p className="checklist-bandeau-texte">{tc.bandeauValide}</p>
        </div>
      )}
      {complet && (
        <a className="checklist-action" href={cheminLocalise(langue, '/espace-coureur/e-dossard')}>
          {t.dossier.lienEdossard}
        </a>
      )}
      <div className="espace-dossier__corps">
      <ol role="list" className="checklist">
        {pieces.map((piece) => {
          const etat = etatPiece(piece, langue);
          const actionLabel = libelleAction(piece, langue, edition.slug);
          return (
            <li
              key={piece.id}
              className={
                piece.fait ? 'checklist-item checklist-item--fait' : 'checklist-item'
              }
            >
              <p className="checklist-entete">
                <span className="checklist-puce" aria-hidden="true" />
                <span className="checklist-libelle">{libellePiece(piece, langue)}</span>
                <span className={etat.classe}>{etat.texte}</span>
              </p>
              {etat.note != null && <p className="checklist-note">{etat.note}</p>}
              {piece.motifRefus != null && (
                <div role="alert" aria-live="assertive" className="error-box">
                  <p className="error-message">{tc.refus.titre}</p>
                  <p className="error-action">
                    <ModeleContenuBase
                      modele={tc.refus.motif}
                      jeton="motif"
                      valeur={piece.motifRefus}
                      langue={langue}
                    />
                  </p>
                </div>
              )}
              {actionLabel != null && piece.actionHref != null && (
                <a className="checklist-action" href={cheminLocalise(langue, piece.actionHref)}>
                  {actionLabel}
                </a>
              )}
              {actionLabel != null && piece.actionHref == null && (
                <span className="checklist-action-inactive">{actionLabel}</span>
              )}
            </li>
          );
        })}
      </ol>
      {recap !== null && (
        <aside className="recap espace-recap" aria-label={t.recap.aria}>
          <p className="recap-titre">{t.recap.titre}</p>
          {statutLu !== null && (
            <p>
              {t.dossier.statut}{' '}
              <span className={`socle-pastille ${statutLu.pastille}`}>
                <span className="socle-pastille-point" aria-hidden="true" />
                {statutLu.libelle}
              </span>
            </p>
          )}
          <p>
            {t.recap.epreuve} <EpreuveRecap recap={recap} langue={langue} />
          </p>
          <p>
            {t.recap.categorie} <CategorieRecap recap={recap} langue={langue} />
          </p>
          <p>
            {t.recap.tshirt} <ValeurLtr langue={langue}>{recap.tshirt}</ValeurLtr>
          </p>
          <p>
            {t.recap.urgence}{' '}
            {langue === 'fr' ? (
              recap.contactUrgenceNom
            ) : (
              <span {...attributsBase}>{recap.contactUrgenceNom}</span>
            )}{' '}
            ·{' '}
            <ValeurLtr langue={langue}>{recap.contactUrgenceTelephone}</ValeurLtr>
          </p>
          <p>
            {t.recap.course}{' '}
            {
              dateCourseDansLaLangue(langue, {
                libelle: recap.dateCourseLibelle,
                phrase: edition.dateCoursePhrase,
                detail: edition.dateCourseDetail,
              }).libelle
            }
          </p>
        </aside>
      )}
      </div>
      {edition.messageCloture && (
        <p className="meta" {...attributsBase}>
          {edition.messageCloture}
        </p>
      )}
      {!edition.registrationOpen && <p className="hint">{t.dossier.fermees}</p>}
      <div className="auth-alt">{assistanceBouton}</div>
    </article>
  );
}

/** Épreuve du récapitulatif : en `fr`, `libelleEpreuve` d'origine ; ailleurs, seul le nom (base) est marqué `lang="fr"`, la distance suit le dictionnaire. */
function EpreuveRecap({ recap, langue }: { recap: ChecklistRecap; langue: Langue }) {
  const libelle = libelleEpreuve(recap.epreuve, recap.distanceKm);
  if (langue === 'fr') {
    return <strong>{libelle}</strong>;
  }
  const traduit = nomEpreuveTraduit(langue, recap.epreuveSlug);
  return (
    <strong>
      {traduit !== null ? traduit : <span {...attributsContenuBase(langue)}>{recap.epreuve}</span>}
      {(traduit !== null ? !nomPorteLaDistance(traduit, recap.distanceKm) : libelle !== recap.epreuve) && (
        <>
          {' ('}
          <ModeleAvecValeur
            modele={dictionnaire(langue).inscription.form.epreuve.distance}
            jeton="valeur"
            valeur={String(recap.distanceKm)}
            langue={langue}
          />
          {')'}
        </>
      )}
    </strong>
  );
}

/** Catégorie d'âge : la plage de chiffres (« 18–39 ») est isolée de gauche à droite hors français. */
function CategorieRecap({ recap, langue }: { recap: ChecklistRecap; langue: Langue }) {
  if (langue === 'fr') {
    return <>{recap.categorieAge}</>;
  }
  const libelle = categorieDansLaLangue(recap.categorieAge, langue) ?? recap.categorieAge;
  const decoupe = libelle.match(/^([\d–-]+)(.*)$/);
  if (decoupe === null) {
    return <>{libelle}</>;
  }
  return (
    <>
      <ValeurLtr langue={langue}>{decoupe[1]}</ValeurLtr>
      {decoupe[2]}
    </>
  );
}
