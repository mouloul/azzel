import {
  cheminLocalise,
  dictionnaire,
  interpoler,
  libelleErreur,
  formaterDateUtc,
  type Langue,
} from '@azzel/shared';

import { DbUnavailableError, toApiError } from '@/modules/iam/errors';
import { requireRolePage } from '@/modules/iam/session';

import { AssistanceButton } from '@/components/assistance-button';
import { EncartEcheance } from '@/components/encart-echeance';
import { FilEtapes, etapesInscription } from '@/components/fil-etapes';
import { lireTelephoneAssistance, readAssistancePhone } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';
import { ContenuBase } from '@/components/contenu-base';
import { dateCourseDansLaLangue } from '@/lib/date-course';
import { lectureBornee, lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';
import { paysDansLaLangue, wilayasDansLaLangue } from '@/modules/inscriptions/provenance';

import {
  COUREUR_STATUS_EN_VALIDATION,
  COUREUR_STATUS_EXPIREE,
  COUREUR_STATUS_LISTE_ATTENTE,
  COUREUR_STATUS_REFUSE,
  estModifiable,
  formatDateFrUtc,
} from '@/modules/inscriptions/domain';
import { toApiError as toInscriptionsApiError } from '@/modules/inscriptions/errors';
import {
  getHebergementState,
  getInscriptionState,
  getPlacesState,
  HEBERGEMENT_INDISPONIBLE,
  PLACES_MUETTES,
  type InscriptionState,
} from '@/modules/inscriptions/service';
import { CompteurPlaces } from '@/components/compteur-places';

import { InscriptionForm } from './inscription-form';
import '../../dossier.css';
import { metadonneesDePage, type PropsLangue, langueDePage } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, '/inscription', {
    title: dictionnaire(langue).inscription.metadata.title,
  });
}

export default async function InscriptionPage({ params }: Partial<PropsLangue> = {}) {
  const langue = await langueDePage(params);
  const d = dictionnaire(langue);
  const t = d.inscription.page;
  const assistance = textesAssistance(langue);
  const espace = cheminLocalise(langue, '/espace-coureur');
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

  let state: InscriptionState;
  try {
    state = await lectureBorneeOuIndisponible(getInscriptionState(session), 'inscription');
  } catch (error) {
    const { envelope } = toInscriptionsApiError(error);
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.inscriptionIndisponible}</h1>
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

  const dateCloture =
    langue === 'fr'
      ? formatDateFrUtc(state.edition.registrationClosesAt)
      : formaterDateUtc(langue, state.edition.registrationClosesAt);

  if (!state.edition.registrationOpen) {
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.fermees.titre}</h1>
          <p className="lead">{interpoler(t.fermees.lead, { date: dateCloture })}</p>
          <p className="hint">{t.fermees.indice}</p>
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.retourEspace}
            </a>
          </div>
        </article>
      </section>
    );
  }

  if (state.coureur && !estModifiable(state.coureur.status)) {
    // Deux dossiers figés, deux raisons : « déjà validé » adressé à un coureur
    // qui attend la décision lui ferait croire que c'est fait.
    const enValidation = state.coureur.status === COUREUR_STATUS_EN_VALIDATION;
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{enValidation ? t.enValidation.titre : t.valide.titre}</h1>
          <p className="lead">{enValidation ? t.enValidation.lead : t.valide.lead}</p>
          {enValidation ? (
            // Aucun dépôt en validation (PO, 11/11/2026) : une erreur se
            // corrige par l'organisation, qui refuse le dossier.
            <p className="hint">{t.enValidation.indice}</p>
          ) : null}
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.voirInscription}
            </a>
            {enValidation ? (
              <AssistanceButton
                phone={assistancePhone}
                libelle={assistance.libelle}
                mention={assistance.mention}
              />
            ) : null}
          </div>
        </article>
      </section>
    );
  }

  const [places, hebergement] = await Promise.all([
    lectureBornee(getPlacesState(result.session.organisationId), PLACES_MUETTES, 'places'),
    lectureBornee(
      getHebergementState(result.session.organisationId),
      HEBERGEMENT_INDISPONIBLE,
      'hébergement',
    ),
  ]);
  const enAttente = state.coureur?.status === COUREUR_STATUS_LISTE_ATTENTE;
  const refuse = state.coureur?.status === COUREUR_STATUS_REFUSE;
  const expiree = state.coureur?.status === COUREUR_STATUS_EXPIREE;
  const dateCourse = dateCourseDansLaLangue(langue, {
    libelle: state.edition.dateCourseLibelle,
    phrase: state.edition.dateCoursePhrase,
    detail: state.edition.dateCourseDetail,
  });

  return (
    <InscriptionForm
      state={state}
      assistancePhone={assistancePhone}
      hebergement={hebergement}
      langue={langue}
      textes={{
        form: d.inscription.form,
        erreurs: {
          iam: d.erreurs.iam,
          inscriptions: d.erreurs.inscriptions,
          champs: d.erreurs.champs,
        },
        assistance,
      }}
      phraseDateCourse={dateCourse.phrase}
      dateCloture={dateCloture}
      paysLocalises={langue === 'fr' ? undefined : paysDansLaLangue(langue)}
      wilayasLocalisees={langue === 'fr' ? undefined : wilayasDansLaLangue(langue)}
    >
      <FilEtapes etapes={etapesInscription(state.coureur, langue)} langue={langue} />
      <CompteurPlaces places={places} langue={langue} />
      <EncartEcheance
        preuveDueAt={state.coureur?.preuveDueAt}
        status={state.coureur?.status}
        langue={langue}
      />
      {refuse ? (
        <div role="alert" aria-live="assertive" className="error-box">
          <p className="error-message">{t.refuse.titre}</p>
          {state.coureur?.refusalReason != null ? (
            <p className="error-action">
              {`${t.refuse.motif} `}
              <ContenuBase langue={langue}>{state.coureur.refusalReason}</ContenuBase>
            </p>
          ) : null}
          <p className="error-action">
            {`${t.refuse.avant} `}
            <strong>{t.refuse.nouvelle}</strong>
            {` ${t.refuse.apres}`}
          </p>
        </div>
      ) : null}
      {expiree ? (
        <p className="encart-attente" role="status">
          {`${t.expiree.avant} `}
          <strong>{t.expiree.expire}</strong>
          {` ${t.expiree.apres}`}
        </p>
      ) : null}
      {enAttente ? (
        <p className="encart-attente" role="status">
          {t.attente.avant}
          <strong>{` ${t.attente.liste}`}</strong>
          {t.attente.apres}
        </p>
      ) : null}
    </InscriptionForm>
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
