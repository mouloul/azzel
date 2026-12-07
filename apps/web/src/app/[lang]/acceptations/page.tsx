import {
  cheminLocalise,
  dictionnaire,
  formaterDateUtc,
  interpoler,
  libelleErreur,
  type Langue,
} from '@azzel/shared';

import { DbUnavailableError, toApiError } from '@/modules/iam/errors';
import { requireRolePage } from '@/modules/iam/session';

import { AssistanceButton } from '@/components/assistance-button';
import { EncartEcheance } from '@/components/encart-echeance';
import { FilEtapes, etapesAcceptations } from '@/components/fil-etapes';
import { lireTelephoneAssistance, readAssistancePhone } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';
import { dateHeureDansLaLangue } from '@/lib/date-heure';
import { lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';

import {
  COUREUR_STATUS_EN_VALIDATION,
  COUREUR_STATUS_EXPIREE,
  COUREUR_STATUS_LISTE_ATTENTE,
  COUREUR_STATUS_REFUSE,
  DOCUMENT_SLUGS,
  formatDateFrUtc,
  peutAccepterDocuments,
} from '@/modules/inscriptions/domain';
import { toApiError as toInscriptionsApiError } from '@/modules/inscriptions/errors';
import { getAcceptancesState, type AcceptancesState } from '@/modules/inscriptions/service';

import { AcceptancesForm } from './acceptances-form';
import '../../dossier.css';
import { metadonneesDePage, type PropsLangue, langueDePage } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, '/acceptations', {
    title: dictionnaire(langue).acceptations.metadata.title,
  });
}

export default async function AcceptancesPage({ params }: Partial<PropsLangue> = {}) {
  const langue = await langueDePage(params);
  const d = dictionnaire(langue);
  const t = d.acceptations.page;
  const assistance = textesAssistance(langue);
  const espace = cheminLocalise(langue, '/espace-coureur');
  const inscription = cheminLocalise(langue, '/inscription');
  // Garde de RÔLE, pas seulement de session : un organisateur ou un
  // volontaire est renvoyé vers son espace au lieu de rester ici.
  const result = await requireRolePage('coureur', langue);
  if (result.status === 'db-unavailable') {
    const { envelope } = toApiError(new DbUnavailableError());
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.connexionIndisponible}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{messageErreur(envelope.error, d, langue).message}</p>
            <p className="error-action">{messageErreur(envelope.error, d, langue).action}</p>
          </div>
          <div className="auth-alt">
            <AssistanceButton
              phone={readAssistancePhone()}
              libelle={assistance.libelle}
              mention={assistance.mention}
            />
          </div>
        </article>
      </section>
    );
  }
  const session = result.session;
  const assistancePhone = await lireTelephoneAssistance(session.organisationId);

  let state: AcceptancesState;
  try {
    state = await lectureBorneeOuIndisponible(
      getAcceptancesState(session, {}, langue),
      'acceptations',
    );
  } catch (error) {
    const { envelope } = toInscriptionsApiError(error);
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.documentsIndisponibles}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{messageErreur(envelope.error, d, langue).message}</p>
            <p className="error-action">{messageErreur(envelope.error, d, langue).action}</p>
          </div>
          <div className="auth-alt">
            <AssistanceButton
              phone={assistancePhone}
              libelle={assistance.libelle}
              mention={assistance.mention}
            />
            <a className="btn-contour" href={espace}>
              {t.retourEspace}
            </a>
          </div>
        </article>
      </section>
    );
  }

  if (!state.edition) {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.aucuneEdition.titre}</h1>
          <p className="hint">{t.aucuneEdition.texte}</p>
        </article>
      </section>
    );
  }

  if (state.coureurStatus === null) {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.sansInscription.titre}</h1>
          <p className="lead">{t.sansInscription.lead}</p>
          <div className="auth-alt">
            <a className="btn-action" href={inscription}>
              {interpoler(t.sansInscription.inscrire, { slug: state.edition.slug })}
            </a>
          </div>
        </article>
      </section>
    );
  }

  if (!state.edition.registrationOpen) {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.fermees.titre}</h1>
          <p className="lead">
            {interpoler(t.fermees.lead, {
              date: dateHeureDansLaLangue(langue, state.edition.registrationClosesAt),
            })}
          </p>
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.retourEspace}
            </a>
          </div>
        </article>
      </section>
    );
  }

  if (state.coureurStatus === null || !peutAccepterDocuments(state.coureurStatus)) {
    const fige = pageFigee(state.coureurStatus, d, langue);
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{fige.titre}</h1>
          <p className="lead">{fige.texte}</p>
          <div className="auth-alt">
            <a className="btn-contour" href={fige.href}>
              {fige.lien}
            </a>
          </div>
        </article>
      </section>
    );
  }

  if (!state.documents.length || !DOCUMENT_SLUGS.every((slug) => state.documents.some((document) => document.slug === slug))) {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.documentsIndisponibles}</h1>
          <p className="hint">{t.nonPublies}</p>
        </article>
      </section>
    );
  }

  return (
    <AcceptancesForm
      state={state}
      assistancePhone={assistancePhone}
      langue={langue}
      textes={{
        form: d.acceptations.form,
        erreurs: {
          iam: d.erreurs.iam,
          inscriptions: d.erreurs.inscriptions,
          acceptances: d.erreurs.acceptances,
        },
        assistance,
      }}
      dateCloture={
        langue === 'fr'
          ? formatDateFrUtc(state.edition.registrationClosesAt)
          : formaterDateUtc(langue, state.edition.registrationClosesAt)
      }
    >
      <FilEtapes etapes={etapesAcceptations(state.coureurStatus, langue)} langue={langue} />
      <EncartEcheance preuveDueAt={state.preuveDueAt} status={state.coureurStatus} langue={langue} />
    </AcceptancesForm>
  );
}

/** Libellé d'une erreur de domaine dans la langue de la page : le serveur en `fr`, le dictionnaire ailleurs. */
function messageErreur(
  error: { code: string; message: string; action: string },
  d: ReturnType<typeof dictionnaire>,
  langue: Langue,
): { message: string; action: string } {
  return langue === 'fr' ? error : libelleErreur(d.erreurs, error.code);
}

/**
 * Page affichée quand les acceptations ne sont pas ouvertes : le titre dit
 * POURQUOI, statut par statut. « Dossier déjà validé » est réservé au validé.
 */
function pageFigee(
  statut: string | null,
  d: ReturnType<typeof dictionnaire>,
  langue: Langue,
): {
  titre: string;
  texte: string;
  href: string;
  lien: string;
} {
  const f = d.acceptations.page.figee;
  const inscription = cheminLocalise(langue, '/inscription');
  const espace = cheminLocalise(langue, '/espace-coureur');
  if (statut === null) {
    return { ...f.sansInscription, href: inscription };
  }
  if (statut === COUREUR_STATUS_EN_VALIDATION) {
    return { ...f.enValidation, href: espace };
  }
  if (statut === COUREUR_STATUS_REFUSE || statut === COUREUR_STATUS_EXPIREE) {
    return {
      titre: statut === COUREUR_STATUS_REFUSE ? f.refuse.titre : f.expiree.titre,
      texte: f.reprise.texte,
      href: inscription,
      lien: f.reprise.lien,
    };
  }
  if (statut === COUREUR_STATUS_LISTE_ATTENTE) {
    return { ...f.listeAttente, href: espace };
  }
  return { ...f.valide, href: espace };
}
