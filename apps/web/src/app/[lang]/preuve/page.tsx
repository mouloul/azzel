import {
  cheminLocalise,
  dictionnaire,
  formaterDateUtc,
  interpoler,
  libelleErreur,
  type Langue,
} from '@azzel/shared';

import { AssistanceButton } from '@/components/assistance-button';
import { ContenuBase } from '@/components/contenu-base';
import { EncartEcheance } from '@/components/encart-echeance';
import { FilEtapes, etapesPreuve } from '@/components/fil-etapes';
import { ModeleAvecValeur } from '@/components/valeur-ltr';
import { lireTelephoneAssistance } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';
import { attributsContenuBase } from '@/lib/contenu-base';
import { dateHeureDansLaLangue } from '@/lib/date-heure';
import { lectureBornee, lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';
import { DbUnavailableError, toApiError } from '@/modules/iam/errors';
import { requireRolePage } from '@/modules/iam/session';

import {
  COUREUR_STATUS_EN_VALIDATION,
  COUREUR_STATUS_EXPIREE,
  COUREUR_STATUS_LISTE_ATTENTE,
  COUREUR_STATUS_REFUSE,
  canDepositPreuve,
  formatDateFrUtc,
} from '@/modules/inscriptions/domain';
import { toApiError as toInscriptionsApiError } from '@/modules/inscriptions/errors';
import { getPreuveState, type PreuveState } from '@/modules/inscriptions/proof-service';
import { getComptesPaiement, getMontantDu } from '@/modules/inscriptions/service';

import { PreuveForm } from './preuve-form';
import { TutoPaiement } from './tuto-paiement';
import '../../dossier.css';
import { metadonneesDePage, type PropsLangue, langueDePage } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, '/preuve', {
    title: dictionnaire(langue).preuve.metadata.title,
  });
}

export default async function PreuvePage({ params }: Partial<PropsLangue> = {}) {
  const langue = await langueDePage(params);
  const d = dictionnaire(langue);
  const t = d.preuve.page;
  const tc = d.preuve.comptes;
  const assistance = textesAssistance(langue);
  const espace = cheminLocalise(langue, '/espace-coureur');
  const inscription = cheminLocalise(langue, '/inscription');
  const dirLatin = langue === 'fr' ? undefined : 'ltr';
  const assistanceBouton = (phone: string) => (
    <AssistanceButton phone={phone} libelle={assistance.libelle} mention={assistance.mention} />
  );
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
        </article>
      </section>
    );
  }
  const session = result.session;
  const assistancePhone = await lireTelephoneAssistance(session.organisationId);

  // Le montant ne fait jamais tomber la page : getMontantDu rend null plutôt
  // que de lever, et l'encart disparaît.
  const montant = await lectureBornee(getMontantDu(session), null, 'montant dû');

  let state: PreuveState;
  try {
    state = await lectureBorneeOuIndisponible(getPreuveState(session), 'preuve');
  } catch (error) {
    const { envelope } = toInscriptionsApiError(error);
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.depotIndisponible}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{messageErreur(envelope.error, d, langue).message}</p>
            <p className="error-action">{messageErreur(envelope.error, d, langue).action}</p>
          </div>
          <div className="auth-alt">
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
          <div className="auth-alt">{assistanceBouton(assistancePhone)}</div>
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

  if (state.coureurStatus === COUREUR_STATUS_EN_VALIDATION) {
    // Dossier en validation : lecture seule, avant même la clôture des
    // inscriptions (le dépôt est fait, la clôture ne le concerne plus). Aucun
    // remplacement (PO, 11/11/2026) : l'organisateur ne doit jamais valider
    // une preuve qu'il n'a pas vue. Une erreur se corrige par l'organisation,
    // qui refuse le dossier ; le coureur le reprend ensuite.
    const preuve = state.preuve;
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <FilEtapes
            etapes={etapesPreuve(state.coureurStatus, state.documentsAcceptes, langue)}
            langue={langue}
          />
          <h1>{t.recue.titre}</h1>
          <p className="encart-attente" role="status">
            {`${t.recue.avant} `}
            <strong>{t.recue.gras}</strong>
            {t.recue.apres}
          </p>
          {preuve !== null ? (
            <div className="recap">
              <p className="recap-titre">{t.recue.deposee}</p>
              <p>
                {interpoler(t.recue.deposeeLe, {
                  date: dateHeureDansLaLangue(langue, preuve.depositedAt),
                  format: preuve.format,
                })}
              </p>
              {preuve.numeroTransaction !== null ? (
                <p>
                  <ModeleAvecValeur
                    modele={d.preuve.numeroTransaction}
                    jeton="numero"
                    valeur={preuve.numeroTransaction}
                    langue={langue}
                  />
                </p>
              ) : null}
            </div>
          ) : (
            <p className="hint">{t.recue.detailIndisponible}</p>
          )}
          <p className="hint">{d.preuve.doute}</p>
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.recue.retour}
            </a>
            {assistanceBouton(assistancePhone)}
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

  if (!canDepositPreuve(state.coureurStatus)) {
    const refuse = state.coureurStatus === COUREUR_STATUS_REFUSE;
    const aReprendre = refuse || state.coureurStatus === COUREUR_STATUS_EXPIREE;
    const enAttente = state.coureurStatus === COUREUR_STATUS_LISTE_ATTENTE;
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>
            {aReprendre
              ? refuse
                ? t.figee.refuse
                : t.figee.expiree
              : enAttente
                ? t.figee.listeAttente
                : t.figee.valide}
          </h1>
          {refuse && state.refusalReason !== null ? (
            <div role="alert" aria-live="assertive" className="error-box">
              <p className="error-message">{t.figee.refusee}</p>
              <p className="error-action">
                {`${t.figee.motif} `}
                <ContenuBase langue={langue}>{state.refusalReason}</ContenuBase>
              </p>
            </div>
          ) : null}
          <p className="lead">
            {aReprendre ? t.figee.reprise : enAttente ? t.figee.attente : t.figee.valideLead}
          </p>
          <div className="auth-alt">
            {aReprendre ? (
              <a className="btn-action" href={inscription}>
                {t.figee.modifier}
              </a>
            ) : (
              <a className="btn-contour" href={espace}>
                {t.figee.voir}
              </a>
            )}
            {aReprendre ? assistanceBouton(assistancePhone) : null}
          </div>
        </article>
      </section>
    );
  }

  if (!state.documentsAcceptes) {
    // Acceptations AVANT la preuve (PO, 11/11/2026) : le dépôt serait refusé.
    // On renvoie vers les documents plutôt que d'ouvrir un formulaire inutile.
    return (
      <section className="auth">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <FilEtapes
            etapes={etapesPreuve(state.coureurStatus, state.documentsAcceptes, langue)}
            langue={langue}
          />
          <EncartEcheance preuveDueAt={state.preuveDueAt} status={state.coureurStatus} langue={langue} />
          <h1>{t.documentsManquants.titre}</h1>
          <p className="lead">{t.documentsManquants.lead}</p>
          <div className="auth-alt">
            <a className="btn-action" href={cheminLocalise(langue, '/acceptations')}>
              {t.documentsManquants.lien}
            </a>
          </div>
        </article>
      </section>
    );
  }

  const comptes = await lectureBornee(getComptesPaiement(session), null, 'comptes CCP');
  return (
    <>
      <PreuveForm
        state={state}
        assistancePhone={assistancePhone}
        langue={langue}
        textes={{
          form: d.preuve.form,
          envoyee: d.preuve.envoyee,
          doute: d.preuve.doute,
          numeroTransaction: d.preuve.numeroTransaction,
          erreurs: {
            iam: d.erreurs.iam,
            inscriptions: d.erreurs.inscriptions,
            preuve: d.erreurs.preuve,
          },
          assistance,
        }}
        dateCloture={
          langue === 'fr'
            ? formatDateFrUtc(state.edition.registrationClosesAt)
            : formaterDateUtc(langue, state.edition.registrationClosesAt)
        }
      >
        <FilEtapes
          etapes={etapesPreuve(state.coureurStatus, state.documentsAcceptes, langue)}
          langue={langue}
        />
        <EncartEcheance preuveDueAt={state.preuveDueAt} status={state.coureurStatus} langue={langue} />
        {montant !== null ? (
          <p className="encart-montant" role="status">
            {`${t.montant.avant} `}
            <strong>{interpoler(t.montant.total, { montant: montant.totalDa })}</strong>
            {montant.avecHebergement
              ? interpoler(t.montant.avecHebergement, {
                  dossard: montant.prixDossardDa,
                  hebergement: montant.prixHebergementDa,
                })
              : t.montant.dossardSeul}
          </p>
        ) : null}
        {comptes !== null ? (
          <section className="encart-comptes" aria-labelledby="titre-comptes">
            <p className="encart-comptes__surtitre">{tc.surtitre}</p>
            <h2 id="titre-comptes" className="encart-comptes__titre">
              {tc.titre}
            </h2>
            <p className="encart-comptes__intro">
              {comptes.ccp !== null && comptes.baridimob !== null ? tc.introDeux : tc.introUn}
            </p>
            <div className="encart-comptes__liste">
              {comptes.ccp !== null ? (
                <dl className="encart-comptes__compte">
                  <dt>{tc.ccp}</dt>
                  <dd className="encart-comptes__numero" dir={dirLatin}>
                    {comptes.ccp}
                  </dd>
                  {comptes.titulaireCcp !== null ? (
                    <>
                      <dt>{tc.titulaire}</dt>
                      <dd {...attributsContenuBase(langue)}>{comptes.titulaireCcp}</dd>
                    </>
                  ) : null}
                </dl>
              ) : null}
              {comptes.ccp !== null && comptes.baridimob !== null ? (
                <p className="encart-comptes__ou" aria-hidden="true">
                  {tc.ou}
                </p>
              ) : null}
              {comptes.baridimob !== null ? (
                <dl className="encart-comptes__compte">
                  <dt>{tc.baridimob}</dt>
                  <dd className="encart-comptes__numero" dir={dirLatin}>
                    {comptes.baridimob}
                  </dd>
                  {comptes.titulaireBaridimob !== null ? (
                    <>
                      <dt>{tc.titulaire}</dt>
                      <dd {...attributsContenuBase(langue)}>{comptes.titulaireBaridimob}</dd>
                    </>
                  ) : null}
                </dl>
              ) : null}
            </div>
            <ul className="encart-comptes__regles">
              <li>
                <strong>{tc.regles.unVersement.titre}</strong>
                {` ${tc.regles.unVersement.texte}`}
              </li>
              <li>
                <strong>{tc.regles.recu.titre}</strong>
                {` ${tc.regles.recu.texte}`}
              </li>
              <li>
                <strong>{tc.regles.unique.titre}</strong>
                {` ${tc.regles.unique.texte}`}
              </li>
            </ul>
          </section>
        ) : null}
        <TutoPaiement comptes={comptes} montantDa={montant?.totalDa ?? null} langue={langue} />
      </PreuveForm>
    </>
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
