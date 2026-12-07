'use client';

import {
  LANGUE_PAR_DEFAUT,
  cheminLocalise,
  interpoler,
  libelleErreur,
  type Dictionnaire,
  type Langue,
  type SousEnsembleErreurs,
} from '@azzel/shared';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';

import { AssistanceButton } from '@/components/assistance-button';
import { ValeurLtr } from '@/components/valeur-ltr';
import { attributsContenuBase } from '@/lib/contenu-base';
import { dateHeureDansLaLangue } from '@/lib/date-heure';
import { erreurAffichee } from '@/lib/erreur-affichee';
import { suivreEvenement } from '@/lib/stats-evenement';

import type { AcceptancesState, DocumentSummary } from '@/modules/inscriptions/service';

/** Textes du formulaire, passés par la page serveur (sous-ensemble utile du dictionnaire). */
export interface TextesAcceptations {
  form: Dictionnaire['acceptations']['form'];
  erreurs: SousEnsembleErreurs;
  assistance: { libelle: string; mention?: string };
}

export function AcceptancesForm({
  state,
  assistancePhone,
  children,
  langue = LANGUE_PAR_DEFAUT,
  textes,
  dateCloture,
}: {
  state: AcceptancesState;
  assistancePhone: string;
  children?: ReactNode;
  langue?: Langue;
  textes: TextesAcceptations;
  /** Date de clôture rédigée dans la langue de la page (pour `inscriptions.closed`). */
  dateCloture: string;
}) {
  const router = useRouter();
  const t = textes.form;
  const contenuBase = attributsContenuBase(langue);
  const reseau = () =>
    erreurAffichee(null, { textes: textes.erreurs, langue, reseau: 'acceptances.network_error' });
  const delaiDepasse = () => libelleErreur(textes.erreurs, 'acceptances.timeout');

  /** Versions isolées en `dir="ltr"` : le modèle est découpé sur ses jetons restants. */
  function dejaAcceptesLtr(modele: string, decharge: string, reglement: string): ReactNode {
    const [avant = '', milieu = '', apres = ''] = modele.split(/\{decharge\}|\{reglement\}/);
    return (
      <>
        {avant}
        <ValeurLtr langue={langue}>{decharge}</ValeurLtr>
        {milieu}
        <ValeurLtr langue={langue}>{reglement}</ValeurLtr>
        {apres}
      </>
    );
  }

  /** « J'ai lu et j'accepte « titre » » : le titre est un contenu de base, marqué hors français. */
  function documentNote(document: DocumentSummary | undefined): ReactNode {
    if (!document) {
      return t.noteSans;
    }
    if (langue === LANGUE_PAR_DEFAUT) {
      return interpoler(t.noteAvec, { titre: document.titre });
    }
    if (document.traduction) {
      // Titre traduit : dans la langue de la page, pas de marquage fr.
      return interpoler(t.noteAvec, { titre: document.traduction.titre });
    }
    const [avant = '', apres = ''] = t.noteAvec.split('{titre}');
    return (
      <>
        {avant}
        <span {...contenuBase}>{document.titre}</span>
        {apres}
      </>
    );
  }
  // Retour sur l'écran après acceptation : les cases restent cochées (l'acceptation
  // est déjà enregistrée côté serveur) et les documents comptent comme déroulés.
  const [decharge, setDecharge] = useState(state.acceptances.decharge !== null);
  const [reglement, setReglement] = useState(state.acceptances.reglement !== null);
  // Documents deja deroules. Un document refermé RESTE déroulé : on ne redemande
  // pas de le rouvrir, la condition est de l'avoir ouvert une fois.
  const [deroules, setDeroules] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        (['decharge', 'reglement'] as const).filter(
          (slug) => state.acceptances[slug] !== null,
        ),
      ),
  );
  const [missingError, setMissingError] = useState(false);
  const [serverError, setServerError] = useState<{ message: string; action: string } | null>(
    null,
  );
  const [reconnect, setReconnect] = useState(false);
  const [pending, setPending] = useState(false);

  // Au moins un document est présenté en traduction (à jour) : la mention
  // « seule la version française fait foi » précède alors les cases.
  const traductionPresentee = state.documents.some((document) => document.traduction);
  const documentsBySlug = new Map(state.documents.map((document) => [document.slug, document]));

  /**
   * Ouvrir le document conditionne la case : on ne peut pas accepter un texte
   * qu'on n'a pas affiché. Ce n'est PAS une preuve de lecture — rien ne garantit
   * que le texte a été lu — mais cela supprime le cas où l'on coche sans même
   * avoir vu de quoi il s'agit.
   */
  function marquerDeroule(slug: string): void {
    setDeroules((anciens) => {
      if (anciens.has(slug)) {
        return anciens;
      }
      const suivants = new Set(anciens);
      suivants.add(slug);
      return suivants;
    });
  }

  const aideDeroulerId = (slug: string): string => `acceptations-deroule-${slug}`;

  const both = decharge && reglement;
  const dechargeAccepte = state.acceptances.decharge;
  const reglementAccepte = state.acceptances.reglement;

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (pending) {
      return;
    }
    setServerError(null);
    setReconnect(false);
    if (!decharge || !reglement) {
      setMissingError(true);
      const first = !decharge ? 'acceptations-decharge' : 'acceptations-reglement';
      document.getElementById(first)?.focus();
      return;
    }
    setMissingError(false);
    setPending(true);
    try {
      const response = await fetch('/api/inscriptions/acceptances', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decharge: true, reglement: true, langue }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        if (response.status === 401) {
          setReconnect(true);
        }
        if (response.status === 403 || response.status === 409) {
          router.refresh();
        }
        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }
        if (typeof payload === 'object' && payload !== null && 'error' in payload) {
          const code = (payload as { error?: { code?: unknown } }).error?.code;
          setServerError(
            erreurAffichee(payload, {
              textes: textes.erreurs,
              langue,
              reseau: 'acceptances.network_error',
              valeurs: code === 'inscriptions.closed' ? { date: dateCloture } : undefined,
            }),
          );
        } else {
          setServerError(reseau());
        }
        return;
      }
      // Mesure : avant la navigation, qui démonte la page.
      suivreEvenement('acceptations-signees');
      // Le serveur indique la pièce suivante ; chemin interne uniquement.
      let suite = cheminLocalise(langue, '/espace-coureur');
      try {
        const charge = (await response.json()) as { prochaineEtape?: unknown };
        if (
          typeof charge.prochaineEtape === 'string' &&
          charge.prochaineEtape.startsWith('/') &&
          !charge.prochaineEtape.startsWith('//')
        ) {
          suite = charge.prochaineEtape;
        }
      } catch {
        // Réponse illisible : les acceptations sont enregistrées.
      }
      router.replace(suite);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        setServerError(delaiDepasse());
      } else {
        setServerError(reseau());
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="auth auth-wide dossier-section">
      <article className="card">
        <p className="surtitre">{t.surtitre}</p>
        <h1>{t.titre}</h1>
        <p className="lead">{t.lead}</p>
        <p className="hint">{t.indice}</p>
        {dechargeAccepte !== null && reglementAccepte !== null && (
          <p className="hint">
            {langue === LANGUE_PAR_DEFAUT
              ? interpoler(t.dejaAcceptes, {
                  date: dateHeureDansLaLangue(langue, dechargeAccepte.acceptedAt),
                  decharge: dechargeAccepte.version,
                  reglement: reglementAccepte.version,
                })
              : dejaAcceptesLtr(
                  interpoler(t.dejaAcceptes, {
                    date: dateHeureDansLaLangue(langue, dechargeAccepte.acceptedAt),
                  }),
                  dechargeAccepte.version,
                  reglementAccepte.version,
                )}
          </p>
        )}
        {children}

        {traductionPresentee && (
          <p className="hint document-traduction-mention" role="note">
            {t.versionFrancaiseFaitFoi}
          </p>
        )}

        <div className="documents">
          {state.documents.map((document) => (
            <details
              key={document.slug}
              className="document"
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  marquerDeroule(document.slug);
                }
              }}
            >
              <summary>
                <span {...(document.traduction ? {} : contenuBase)}>
                  {document.traduction ? document.traduction.titre : document.titre}
                </span>
                {/* Le titre du <summary> porte déjà l'action pour un lecteur
                    d'écran ; le chevron est décoratif et son infobulle ne
                    sert qu'au survol. */}
                <span className="document-chevron" title={t.derouler} aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false" role="presentation">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </summary>
              {document.traduction ? (
                <>
                  <div className="document-content">{document.traduction.content}</div>
                  {/* Accès au texte français, seul à faire foi : en dépliant,
                      toujours marqué lang="fr" dir="ltr". */}
                  <details className="document document--francais">
                    <summary>
                      <span>{t.voirFrancais}</span>
                    </summary>
                    <div className="document-content" lang="fr" dir="ltr">
                      {document.content}
                    </div>
                  </details>
                </>
              ) : (
                <div className="document-content" {...contenuBase}>
                  {document.content}
                </div>
              )}
            </details>
          ))}
        </div>

        <form className="dossier-form" onSubmit={onSubmit} noValidate>
          <fieldset className="fieldset">
            <legend>{t.legende}</legend>
            {(
              [
                ['decharge', decharge, setDecharge],
                ['reglement', reglement, setReglement],
              ] as const
            ).map(([slug, coche, setCoche]) => {
              const verrouille = !deroules.has(slug);
              return (
                <div className="acceptation" key={slug}>
                  <label
                    className={
                      verrouille ? 'option option--verrouillee' : 'option'
                    }
                  >
                    <input
                      type="checkbox"
                      id={`acceptations-${slug}`}
                      checked={coche}
                      disabled={verrouille}
                      onChange={(event) => {
                        setCoche(event.target.checked);
                        if (event.target.checked) {
                          setMissingError(false);
                        }
                      }}
                      aria-invalid={missingError && !coche ? true : undefined}
                      aria-describedby={
                        [
                          verrouille ? aideDeroulerId(slug) : null,
                          missingError ? 'acceptations-erreur' : null,
                        ]
                          .filter(Boolean)
                          .join(' ') || undefined
                      }
                    />
                    <span className="option-label">
                      {documentNote(documentsBySlug.get(slug))}
                    </span>
                  </label>
                  {/* Une case désactivée sans explication laisse le coureur
                      bloqué sans savoir pourquoi : le motif est écrit, et il
                      disparaît dès que le document a été ouvert. */}
                  {verrouille && (
                    <p id={aideDeroulerId(slug)} className="socle-champ-aide">
                      {t.aideDerouler}
                    </p>
                  )}
                </div>
              );
            })}
            {missingError && (
              <p id="acceptations-erreur" className="field-error" role="alert">
                {t.erreurCases}
              </p>
            )}
          </fieldset>

          <div className="dossier-envoi">
            <p className="dossier-envoi__suite">{t.suite}</p>
            <button type="submit" className="btn-action" disabled={pending}>
              {pending ? t.enregistrement : both ? t.accepterDeux : t.accepter}
            </button>
          </div>
        </form>

        {serverError !== null && (
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{serverError.message}</p>
            <p className="error-action">
              {serverError.action}
              {reconnect && (
                <>
                  {' '}
                  <a className="btn-lien" href={cheminLocalise(langue, '/connexion')}>
                    {t.reconnecter}
                  </a>
                </>
              )}
            </p>
            <div className="auth-alt">
              <AssistanceButton
                phone={assistancePhone}
                libelle={textes.assistance.libelle}
                mention={textes.assistance.mention}
              />
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
