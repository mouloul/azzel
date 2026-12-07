import { cheminLocalise, dictionnaire, encoderPayloadEdossard, interpoler } from '@azzel/shared';
import QRCode from 'qrcode';

import { AssistanceButton } from '@/components/assistance-button';
import { etapesEdossard, FilEtapes } from '@/components/fil-etapes';
import { LogoutButton } from '@/components/logout-button';
import { ModeleContenuBase } from '@/components/modele-contenu-base';
import { ValeurLtr } from '@/components/valeur-ltr';
import { lireTelephoneAssistance } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';
import { attributsContenuBase } from '@/lib/contenu-base';
import { nomEpreuveDansLaLangue, nomEpreuveTraduit } from '@/lib/nom-epreuve';
import { lectureBorneeOuIndisponible } from '@/lib/lecture-bornee';
import { messageErreurPage } from '@/lib/message-erreur-page';
import { CONNEXION_PATH } from '@/modules/iam/constants';
import { requireRolePage } from '@/modules/iam/session';
import { NoEditionError } from '@/modules/inscriptions/errors';
import { toApiError as toInscriptionsApiError } from '@/modules/inscriptions/errors';
import { obtenirEdossard, type EdossardState } from '@/modules/inscriptions/service';

import '../../../dossier.css';
import './e-dossard.css';
import { metadonneesDePage, type PropsLangue, langueDePage } from '@/lib/alternates';

// Story 4.1 — e-dossard QR hors-ligne (NFR-6) : la carte à présenter au
// guichet. Le QR est généré CÔTÉ SERVEUR (lib qrcode, SVG haute définition,
// zéro bundle client — le « 30 jours » repose sur le cache du service worker,
// pas sur du runtime). Il encode `azzel-e1:<jeton>` (contrat shared) — JAMAIS
// le dossard nu. Dossier non validé : message d'attente renvoyant vers la
// checklist, AUCUN QR. Tutoiement (surface coureur).

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  return metadonneesDePage(params, '/espace-coureur/e-dossard', {
    title: dictionnaire(langue).eDossard.metadata.title,
  });
}

/** Couleurs du QR : modules encre sur blanc — fixes, lisibles dans les deux modes. */
const QR_ENCRE = '#16281C'; // operationsTokens.texte
const QR_BLANC = '#FFFFFF';

export default async function EdossardPage({ params }: Partial<PropsLangue> = {}) {
  const langue = await langueDePage(params);
  const d = dictionnaire(langue);
  const t = d.eDossard;
  const assistance = textesAssistance(langue);
  const espace = cheminLocalise(langue, '/espace-coureur');
  const attributsBase = attributsContenuBase(langue);
  const guard = await requireRolePage('coureur', langue);
  if (guard.status === 'db-unavailable') {
    return (
      <section className="auth auth-wide dossier-section">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{d.espaceCoureur.connexionIndisponible.titre}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{d.espaceCoureur.connexionIndisponible.message}</p>
            <p className="error-action">{d.espaceCoureur.connexionIndisponible.action}</p>
          </div>
        </article>
      </section>
    );
  }
  const session = guard.session;
  const assistancePhone = await lireTelephoneAssistance(session.organisationId);
  const assistanceBouton = (
    <AssistanceButton phone={assistancePhone} libelle={assistance.libelle} mention={assistance.mention} />
  );
  const boutonDeconnexion = (
    <LogoutButton
      libelle={d.espaceCoureur.compte.deconnexion}
      libelleEnCours={d.espaceCoureur.compte.deconnexionEnCours}
      destination={cheminLocalise(langue, CONNEXION_PATH)}
    />
  );

  let edossard: EdossardState | null = null;
  let qrSvg: string | null = null;
  let failure: ReturnType<typeof toInscriptionsApiError> | null = null;
  let sansEdition = false;
  try {
    edossard = await lectureBorneeOuIndisponible(obtenirEdossard(session), 'e-dossard');
    if (edossard !== null) {
      // Jeton corrompu en base (CHECK contourné) ou lib QR en échec : la
      // même enveloppe d'échec que le service — jamais un 500 brut.
      const payload = encoderPayloadEdossard(edossard.jeton);
      qrSvg = await QRCode.toString(payload, {
        type: 'svg',
        errorCorrectionLevel: 'H',
        margin: 1,
        color: { dark: QR_ENCRE, light: QR_BLANC },
      });
    }
  } catch (error) {
    if (error instanceof NoEditionError) {
      sansEdition = true;
    } else {
      failure = toInscriptionsApiError(error);
    }
  }

  if (sansEdition) {
    return (
      <section className="auth auth-wide dossier-section">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.aucuneEdition.titre}</h1>
          <p className="hint">{t.aucuneEdition.texte}</p>
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.revenirEspace}
            </a>
            {assistanceBouton}
          </div>
        </article>
      </section>
    );
  }

  if (failure !== null) {
    const erreur = messageErreurPage(failure.envelope.error, d, langue);
    return (
      <section className="auth auth-wide dossier-section">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.indisponible.titre}</h1>
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{erreur.message}</p>
            <p className="error-action">{erreur.action}</p>
          </div>
          <p className="hint">{t.indisponible.hint}</p>
          <div className="auth-alt">
            {boutonDeconnexion}
            {assistanceBouton}
          </div>
        </article>
      </section>
    );
  }

  if (edossard === null) {
    // Dossier non validé : message d'attente vers la checklist, AUCUN QR.
    return (
      <section className="auth auth-wide dossier-section">
        <article className="card">
          <p className="surtitre">{t.surtitre}</p>
          <h1>{t.arrive.titre}</h1>
          <p className="lead">{t.arrive.lead}</p>
          <p className="hint">{t.arrive.hint}</p>
          <div className="auth-alt">
            <a className="btn-contour" href={espace}>
              {t.arrive.revoirChecklist}
            </a>
            {assistanceBouton}
          </div>
        </article>
      </section>
    );
  }

  // Le jeton existe dès la première consultation (création paresseuse) : le
  // coureur non numéroté voit quand même son QR — le guichet résoudra le
  // dossard dès l'attribution (story 3.4).
  return (
    <section className="auth auth-wide dossier-section edossard">
      {/* Marker lu par le service worker (sw-coureur.js) : SEULE la page
          « QR prêt » a le droit de survivre hors-ligne — la page d'attente
          (dossier non validé) n'est jamais cachée ni servie au guichet. */}
      <article className="card" data-edossard="pret">
        <p className="surtitre">
          <ModeleContenuBase
            modele={t.pret.surtitre}
            jeton="edition"
            valeur={edossard.editionNom}
            langue={langue}
          />
        </p>
        <h1>{t.pret.titre}</h1>
        <p className="lead">{t.pret.lead}</p>
        <FilEtapes etapes={etapesEdossard(langue)} langue={langue} />

        <div className="edossard-grille">
          <section className="edossard-panneau" aria-label={t.pret.panneauAria}>
            <p className="edossard-identite" {...attributsBase}>
              {edossard.prenom} {edossard.nom}
            </p>
            <p
              className="edossard-epreuve"
              {...(nomEpreuveTraduit(langue, edossard.epreuveSlug) === null ? attributsBase : {})}
            >
              {nomEpreuveDansLaLangue(langue, edossard.epreuveSlug, edossard.epreuveNom)}
            </p>
            {edossard.dossard !== null ? (
              <p className="edossard-numero">
                <ValeurLtr langue={langue}>{String(edossard.dossard)}</ValeurLtr>
              </p>
            ) : (
              <p className="edossard-numero edossard-numero--attente">{t.pret.numeroAvenir}</p>
            )}
            {edossard.dossard === null && (
              <p className="edossard-numero-note">{t.pret.numeroNote}</p>
            )}
            <p className="edossard-badge" role="status">
              <span aria-hidden="true" className="edossard-badge-point" />
              {t.pret.badge}
            </p>
          </section>

          <section className="edossard-panneau edossard-carte-qr">
            <div
              className="edossard-qr"
              role="img"
              aria-label={interpoler(t.pret.qrAria, { nom: `${edossard.prenom} ${edossard.nom}` })}
              dangerouslySetInnerHTML={{ __html: qrSvg ?? '' }}
            />
            <p className="edossard-qr-legende">{t.pret.qrLegende}</p>
          </section>
        </div>

        <section className="edossard-panneau">
          <h2 className="edossard-conseil-titre">{t.pret.conseilTitre}</h2>
          <p className="edossard-conseil">{t.pret.conseil}</p>
        </section>

        <div className="auth-alt">
          <a className="btn-contour" href={espace}>
            {t.retourEspace}
          </a>
          {boutonDeconnexion}
          {assistanceBouton}
        </div>
      </article>
    </section>
  );
}
