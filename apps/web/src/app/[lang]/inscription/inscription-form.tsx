'use client';

import {
  LANGUE_PAR_DEFAUT,
  cheminLocalise,
  interpoler,
  libelleRegle,
  type Dictionnaire,
  type Langue,
  type SousEnsembleErreurs,
} from '@azzel/shared';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';

import { AssistanceButton } from '@/components/assistance-button';
import { attributsContenuBase } from '@/lib/contenu-base';
import { erreurAffichee, messagesChampsServeur } from '@/lib/erreur-affichee';
import { nomEpreuveDansLaLangue, nomEpreuveTraduit, nomPorteLaDistance } from '@/lib/nom-epreuve';
import { suivreEvenement } from '@/lib/stats-evenement';

import {
  FIELD_ORDER,
  TSHIRT_SIZES,
  deriveAgeAndCategory,
  libelleEpreuve,
  checkInscriptionInput,
  hasFieldRules,
  GENRES,
  choisirWilaya,
  hebergementOuvertA,
  type FieldErrors,
  type FieldRules,
  type InscriptionFormInput,
  type TshirtSize,
} from '@/modules/inscriptions/domain';
import {
  type Pays,
  type Wilaya,
  WILAYAS,
  WILAYA_ETRANGER,
  libelleProvenance,
} from '@/modules/inscriptions/provenance';

import type { HebergementState, InscriptionState } from '@/modules/inscriptions/service';

const EMPTY_INPUT: InscriptionFormInput = {
  epreuve: '',
  prenom: '',
  nom: '',
  telephone: '',
  contactUrgenceNom: '',
  contactUrgenceTelephone: '',
  dateNaissance: '',
  tailleTshirt: '',
  genre: '',
  wilaya: '',
  pays: '',
  hebergement: '',
};

/** Textes du formulaire, passés par la page serveur (sous-ensemble utile du dictionnaire). */
export interface TextesInscription {
  form: Dictionnaire['inscription']['form'];
  erreurs: SousEnsembleErreurs;
  assistance: { libelle: string; mention?: string };
}

function fieldId(key: keyof InscriptionFormInput): string {
  return `inscription-${key}`;
}

function errorId(key: keyof InscriptionFormInput): string {
  return `inscription-erreur-${key}`;
}

function aideId(key: keyof InscriptionFormInput): string {
  return `inscription-aide-${key}`;
}

function prefill(state: InscriptionState): InscriptionFormInput {
  const coureur = state.coureur;
  if (!coureur) {
    return { ...EMPTY_INPUT };
  }
  return {
    epreuve: coureur.epreuve,
    prenom: coureur.prenom,
    nom: coureur.nom,
    telephone: coureur.telephone,
    contactUrgenceNom: coureur.contactUrgenceNom,
    contactUrgenceTelephone: coureur.contactUrgenceTelephone,
    dateNaissance: coureur.dateNaissance,
    tailleTshirt: coureur.tailleTshirt,
    genre: coureur.genre ?? '',
    // Dossier antérieur à la question : vide, le coureur devra choisir avant
    // de pouvoir enregistrer sa modification.
    wilaya: coureur.wilaya ?? '',
    pays: coureur.pays ?? '',
    hebergement: coureur.hebergement ? 'oui' : '',
  };
}

export function InscriptionForm({
  state,
  assistancePhone,
  hebergement,
  children,
  langue = LANGUE_PAR_DEFAUT,
  textes,
  phraseDateCourse,
  dateCloture,
  paysLocalises,
  wilayasLocalisees,
}: {
  state: InscriptionState;
  assistancePhone: string;
  hebergement: HebergementState;
  children?: ReactNode;
  /** Langue de la page : enregistrée sur le compte à l'envoi (13.4.1). */
  langue?: Langue;
  textes: TextesInscription;
  /** Date de course rédigée dans la langue de la page (« au printemps 2027 »). */
  phraseDateCourse: string;
  /** Date de clôture rédigée dans la langue de la page (pour `inscriptions.closed`). */
  dateCloture: string;
  /** Pays dans la langue de la page, calculés côté serveur (absent en `fr` : liste d'origine). */
  paysLocalises?: readonly Pays[];
  /** Wilayas dans la langue de la page, calculées côté serveur (absent en `fr` : liste d'origine). */
  wilayasLocalisees?: readonly Wilaya[];
}) {
  const t = textes.form;
  const champs = (textes.erreurs.champs ?? {}) as Readonly<Record<string, unknown>>;
  const dirLatin = langue === 'fr' ? undefined : 'ltr';
  const obligatoire = <span className="champ-obligatoire">{` ${t.obligatoire}`}</span>;
  const messagesDeRegles = (regles: FieldRules): FieldErrors => {
    const messages: FieldErrors = {};
    for (const key of Object.keys(regles) as (keyof InscriptionFormInput)[]) {
      const regle = regles[key];
      if (regle !== undefined) {
        messages[key] = libelleRegle(champs, key, regle.regle, regle.params, langue);
      }
    }
    return messages;
  };
  const router = useRouter();
  const edition = state.edition;
  const [values, setValues] = useState<InscriptionFormInput>(() => prefill(state));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors | null>(null);
  const [serverError, setServerError] = useState<{ message: string; action: string } | null>(null);
  const networkError = () =>
    erreurAffichee(null, { textes: textes.erreurs, langue, reseau: 'inscriptions.network_error' });
  const [reconnect, setReconnect] = useState(false);
  const [pending, setPending] = useState(false);
  // Mesure : « inscription démarrée » ne part qu'une fois par montage. Un
  // ref (pas un useEffect : le mode Strict le doublerait) posé AVANT le
  // retour anticipé ci-dessous, sinon l'ordre des hooks changerait.
  const demarreeSignalee = useRef(false);

  if (!edition) {
    return null;
  }

  const epreuveSlugs = state.epreuves.map((epreuve) => epreuve.slug);
  const liveRules = checkInscriptionInput(values, epreuveSlugs, edition.dateCourse);
  const complete = !hasFieldRules(liveRules);
  const derived = complete ? deriveAgeAndCategory(values.dateNaissance, edition.dateCourse) : null;
  const chosenEpreuve = state.epreuves.find((epreuve) => epreuve.slug === values.epreuve);

  function update(key: keyof InscriptionFormInput, value: string): void {
    if (!demarreeSignalee.current) {
      demarreeSignalee.current = true;
      suivreEvenement('inscription-demarree');
    }
    setValues((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((previous) => {
      if (previous && typeof previous[key] === 'string') {
        return { ...previous, [key]: undefined };
      }
      return previous;
    });
  }

  // Choisir une wilaya touche trois champs (pays, hébergement) : leurs
  // erreurs affichées deviennent caduques en même temps.
  function updateWilaya(wilaya: string): void {
    if (!demarreeSignalee.current) {
      demarreeSignalee.current = true;
      suivreEvenement('inscription-demarree');
    }
    setValues((previous) => choisirWilaya(previous, wilaya));
    setFieldErrors((previous) =>
      previous
        ? { ...previous, wilaya: undefined, pays: undefined, hebergement: undefined }
        : previous,
    );
  }

  const hebergementFerme = !hebergementOuvertA(values.wilaya);

  const errorFor = (key: keyof InscriptionFormInput): string | null => {
    const message = fieldErrors?.[key];
    return typeof message === 'string' ? message : null;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (pending) {
      return;
    }
    setServerError(null);
    setReconnect(false);
    const rules = checkInscriptionInput(values, epreuveSlugs, edition.dateCourse);
    if (hasFieldRules(rules)) {
      const errors = messagesDeRegles(rules);
      setFieldErrors(errors);
      const first = FIELD_ORDER.find((key) => typeof errors[key] === 'string');
      if (first) {
        document.getElementById(fieldId(first))?.focus();
      }
      return;
    }
    setFieldErrors(null);
    setPending(true);
    try {
      const response = await fetch('/api/inscriptions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...values, langue }),
      });
      if (!response.ok) {
        if (response.status === 401) {
          setReconnect(true);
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
              reseau: 'inscriptions.network_error',
              valeurs: code === 'inscriptions.closed' ? { date: dateCloture } : undefined,
            }),
          );
          const fields = (payload as { fields?: unknown }).fields;
          if (typeof fields === 'object' && fields !== null) {
            const messages = messagesChampsServeur(fields, champs, langue, FIELD_ORDER);
            setFieldErrors(messages as FieldErrors);
            const first = FIELD_ORDER.find((key) => typeof messages[key] === 'string');
            if (first) {
              document.getElementById(fieldId(first))?.focus();
            }
          }
        } else {
          setServerError(networkError());
        }
        return;
      }
      // Mesure : avant la navigation, qui démonte la page. Aucune donnée
      // personnelle : épreuve, distance, mise à jour d'un dossier existant ou
      // création.
      suivreEvenement('inscription-envoyee', {
        epreuve: values.epreuve,
        distanceKm: chosenEpreuve?.distanceKm ?? 0,
        modification: state.coureur !== null,
      });
      // Le serveur dit où aller : la première pièce non faite du dossier.
      // Chemin interne uniquement — une valeur inattendue ne doit pas servir
      // de redirection.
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
        // Réponse illisible : le dossier est enregistré, on retombe sur l'espace.
      }
      router.replace(suite);
    } catch {
      setServerError(networkError());
    } finally {
      setPending(false);
    }
  };

  // Provenance du récapitulatif : en `fr`, le libellé d'origine ; ailleurs, « Étranger — pays »
  // avec le pays dans la langue de la page.
  // Épreuve du récapitulatif : en `fr`, `libelleEpreuve` d'origine ; ailleurs, la distance
  // ajoutée (si le nom ne la porte pas déjà) passe par le gabarit du dictionnaire.
  const libelleRecap = (epreuve: { slug?: string; nom: string; distanceKm: number }): string => {
    const libelle = libelleEpreuve(epreuve.nom, epreuve.distanceKm);
    const nom = nomEpreuveDansLaLangue(langue, epreuve.slug, epreuve.nom);
    const porteLaDistance = nomEpreuveTraduit(langue, epreuve.slug) !== null
      ? nomPorteLaDistance(nom, epreuve.distanceKm)
      : libelle === epreuve.nom;
    return langue === 'fr' || porteLaDistance
      ? langue === 'fr' ? libelle : nom
      : `${nom} (${interpoler(t.epreuve.distance, { valeur: epreuve.distanceKm })})`;
  };

  const provenance = (): string => {
    if (langue === 'fr') {
      return libelleProvenance(values.wilaya, values.pays);
    }
    if (values.wilaya !== WILAYA_ETRANGER) {
      const nom = wilayasLocalisees?.find((wilaya) => wilaya.code === values.wilaya)?.nom;
      return nom === undefined ? libelleProvenance(values.wilaya, values.pays) : `${nom} (${values.wilaya})`;
    }
    const nomPays = paysLocalises?.find((pays) => pays.code === values.pays)?.nom;
    return nomPays ? `${t.identite.etranger} — ${nomPays}` : t.identite.etranger;
  };

  return (
    <section className="auth auth-wide dossier-section">
      <article className="card">
        <p className="surtitre">{t.surtitre}</p>
        <h1>{state.coureur ? t.titreModifier : t.titreNouveau}</h1>
        <p className="lead">
          {interpoler(t.lead, { edition: edition.nom, date: phraseDateCourse })}
        </p>
        {edition.messageCloture && (
          <p className="hint" {...attributsContenuBase(langue)}>
            {edition.messageCloture}
          </p>
        )}
        {state.coureur && (
          <p className="hint">{t.dejaInscrit}</p>
        )}
        {children}
        <div className="dossier-edition">
          <form className="dossier-form" onSubmit={onSubmit} noValidate>
            <fieldset className="fieldset">
              <legend>{t.identite.legende}</legend>
              <div className="dossier-duo">
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('prenom')}>
                  {t.identite.prenom}{obligatoire}
                </label>
                <input
                  id={fieldId('prenom')}
                  name="prenom"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={values.prenom}
                  onChange={(event) => update('prenom', event.target.value)}
                  aria-invalid={errorFor('prenom') !== null || undefined}
                  aria-describedby={
                    errorFor('prenom') !== null
                      ? errorId('prenom')
                      : undefined
                  }
                />
                {errorFor('prenom') !== null && (
                  <p id={errorId('prenom')} className="field-error">
                    {errorFor('prenom')}
                  </p>
                )}
              </div>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('nom')}>
                  {t.identite.nom}{obligatoire}
                </label>
                <input
                  id={fieldId('nom')}
                  name="nom"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={values.nom}
                  onChange={(event) => update('nom', event.target.value)}
                  aria-invalid={errorFor('nom') !== null || undefined}
                  aria-describedby={errorFor('nom') !== null ? errorId('nom') : undefined}
                />
                {errorFor('nom') !== null && (
                  <p id={errorId('nom')} className="field-error">
                    {errorFor('nom')}
                  </p>
                )}
              </div>
              </div>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('dateNaissance')}>
                  {t.identite.dateNaissance}{obligatoire}
                </label>
                <input
                  id={fieldId('dateNaissance')}
                  name="dateNaissance"
                  type="date"
                  autoComplete="bday"
                  required
                  value={values.dateNaissance}
                  onChange={(event) => update('dateNaissance', event.target.value)}
                  aria-invalid={errorFor('dateNaissance') !== null || undefined}
                  aria-describedby={
                    [aideId('dateNaissance'), errorFor('dateNaissance') !== null ? errorId('dateNaissance') : null]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <p id={aideId('dateNaissance')} className="socle-champ-aide">
                  {t.identite.aideDateNaissance}
                </p>
                {errorFor('dateNaissance') !== null && (
                  <p id={errorId('dateNaissance')} className="field-error">
                    {errorFor('dateNaissance')}
                  </p>
                )}
              </div>
              <div className="socle-champ">
                <span className="socle-etiquette" id={aideId('genre')}>
                  {t.identite.genre}{obligatoire}
                </span>
                <div
                  className="option-group option-group--duo"
                  role="radiogroup"
                  aria-labelledby={aideId('genre')}
                  aria-describedby={errorFor('genre') !== null ? errorId('genre') : undefined}
                >
                  {GENRES.map((genre, index) => (
                    <label key={genre} className="option">
                      <input
                        type="radio"
                        name="genre"
                        id={index === 0 ? fieldId('genre') : `${fieldId('genre')}-${genre}`}
                        value={genre}
                        checked={values.genre === genre}
                        onChange={() => update('genre', genre)}
                        aria-invalid={errorFor('genre') !== null || undefined}
                      />
                      <span className="option-label">{genre === 'F' ? t.identite.femme : t.identite.homme}</span>
                    </label>
                  ))}
                </div>
                {errorFor('genre') !== null && (
                  <p id={errorId('genre')} className="field-error" role="alert">
                    {errorFor('genre')}
                  </p>
                )}
              </div>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('telephone')}>
                  {t.identite.telephone}{obligatoire}
                </label>
                <input
                  id={fieldId('telephone')}
                  name="telephone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir={dirLatin}
                  required
                  value={values.telephone}
                  onChange={(event) => update('telephone', event.target.value)}
                  aria-invalid={errorFor('telephone') !== null || undefined}
                  aria-describedby={
                    [aideId('telephone'), errorFor('telephone') !== null ? errorId('telephone') : null]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <p id={aideId('telephone')} className="socle-champ-aide">
                  {t.identite.aideTelephone}
                </p>
                {errorFor('telephone') !== null && (
                  <p id={errorId('telephone')} className="field-error">
                    {errorFor('telephone')}
                  </p>
                )}
              </div>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('wilaya')}>
                  {t.identite.wilaya}{obligatoire}
                </label>
                <select
                  id={fieldId('wilaya')}
                  name="wilaya"
                  required
                  value={values.wilaya}
                  onChange={(event) => updateWilaya(event.target.value)}
                  aria-invalid={errorFor('wilaya') !== null || undefined}
                  aria-describedby={errorFor('wilaya') !== null ? errorId('wilaya') : undefined}
                >
                  <option value="">{t.identite.choisirWilaya}</option>
                  {(wilayasLocalisees ?? WILAYAS).map((wilaya) => (
                    <option key={wilaya.code} value={wilaya.code}>
                      {`${wilaya.code} — ${wilaya.nom}`}
                    </option>
                  ))}
                </select>
                {errorFor('wilaya') !== null && (
                  <p id={errorId('wilaya')} className="field-error">
                    {errorFor('wilaya')}
                  </p>
                )}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>{t.epreuve.legende}</legend>
              <div
                className="option-group option-group--duo"
                role="radiogroup"
                aria-label={t.epreuve.aria}
              >
                {state.epreuves.map((epreuve, index) => (
                  <label key={epreuve.slug} className="option">
                    <input
                      type="radio"
                      name="epreuve"
                      id={index === 0 ? fieldId('epreuve') : fieldId('epreuve') + '-' + epreuve.slug}
                      value={epreuve.slug}
                      checked={values.epreuve === epreuve.slug}
                      onChange={() => update('epreuve', epreuve.slug)}
                      aria-invalid={errorFor('epreuve') !== null || undefined}
                      aria-describedby={
                        [aideId('epreuve'), errorFor('epreuve') !== null ? errorId('epreuve') : null]
                          .filter(Boolean)
                          .join(' ') || undefined
                      }
                    />
                    <span className="option-label">{nomEpreuveDansLaLangue(langue, epreuve.slug, epreuve.nom)}</span>
                    {/* Les noms seedés portent déjà la distance : la répéter en
                        dessous donnait « La Longue — 35 km » puis « 35 km ». */}
                    {(nomEpreuveTraduit(langue, epreuve.slug) !== null
                      ? !nomPorteLaDistance(nomEpreuveDansLaLangue(langue, epreuve.slug, epreuve.nom), epreuve.distanceKm)
                      : libelleEpreuve(epreuve.nom, epreuve.distanceKm) !== epreuve.nom) && (
                      <span className="meta">
                        {interpoler(t.epreuve.distance, { valeur: epreuve.distanceKm })}
                      </span>
                    )}
                  </label>
                ))}
              </div>
              <p id={aideId('epreuve')} className="socle-champ-aide">
                {t.epreuve.aide}
                {obligatoire}.
              </p>
              {errorFor('epreuve') !== null && (
                <p id={errorId('epreuve')} className="field-error" role="alert">
                  {errorFor('epreuve')}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend>{t.urgence.legende}</legend>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('contactUrgenceNom')}>
                  {t.urgence.nom}{obligatoire}
                </label>
                <input
                  id={fieldId('contactUrgenceNom')}
                  name="contactUrgenceNom"
                  type="text"
                  required
                  value={values.contactUrgenceNom}
                  onChange={(event) => update('contactUrgenceNom', event.target.value)}
                  aria-invalid={errorFor('contactUrgenceNom') !== null || undefined}
                  aria-describedby={
                    [aideId('contactUrgenceNom'), errorFor('contactUrgenceNom') !== null ? errorId('contactUrgenceNom') : null]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <p id={aideId('contactUrgenceNom')} className="socle-champ-aide">
                  {t.urgence.aideNom}
                </p>
                {errorFor('contactUrgenceNom') !== null && (
                  <p id={errorId('contactUrgenceNom')} className="field-error">
                    {errorFor('contactUrgenceNom')}
                  </p>
                )}
              </div>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('contactUrgenceTelephone')}>
                  {t.urgence.telephone}{obligatoire}
                </label>
                <input
                  id={fieldId('contactUrgenceTelephone')}
                  name="contactUrgenceTelephone"
                  type="tel"
                  inputMode="tel"
                  dir={dirLatin}
                  required
                  value={values.contactUrgenceTelephone}
                  onChange={(event) => update('contactUrgenceTelephone', event.target.value)}
                  aria-invalid={errorFor('contactUrgenceTelephone') !== null || undefined}
                  aria-describedby={
                    errorFor('contactUrgenceTelephone') !== null
                      ? errorId('contactUrgenceTelephone')
                      : undefined
                  }
                />
                {errorFor('contactUrgenceTelephone') !== null && (
                  <p id={errorId('contactUrgenceTelephone')} className="field-error">
                    {errorFor('contactUrgenceTelephone')}
                  </p>
                )}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>{t.tshirt.legende}</legend>
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor={fieldId('tailleTshirt')}>
                  {t.tshirt.taille}{obligatoire}
                </label>
                <select
                  id={fieldId('tailleTshirt')}
                  name="tailleTshirt"
                  required
                  value={values.tailleTshirt}
                  onChange={(event) => update('tailleTshirt', event.target.value)}
                  aria-invalid={errorFor('tailleTshirt') !== null || undefined}
                  aria-describedby={
                    errorFor('tailleTshirt') !== null ? errorId('tailleTshirt') : undefined
                  }
                >
                  <option value="">{t.tshirt.choisir}</option>
                  {TSHIRT_SIZES.map((size: TshirtSize) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                {errorFor('tailleTshirt') !== null && (
                  <p id={errorId('tailleTshirt')} className="field-error">
                    {errorFor('tailleTshirt')}
                  </p>
                )}
              </div>
            </fieldset>

            <fieldset className="fieldset">
              <legend>{t.hebergement.legende}</legend>
              {/* Option contingentée : la case est désactivée quand il n'y a
                  plus de lits, jamais masquée — un coureur venu pour
                  l'hébergement doit comprendre pourquoi il ne le trouve pas. */}
              <label className="option option--case">
                <input
                  type="checkbox"
                  id={fieldId('hebergement')}
                  name="hebergement"
                  value="oui"
                  checked={values.hebergement === 'oui'}
                  disabled={
                    hebergementFerme ||
                    // « Complet » ne ferme pas la case à qui détient déjà un lit :
                    // le serveur exclut son dossier du décompte, et un aller-retour
                    // par Tizi Ouzou ne doit pas lui coûter ce lit.
                    (hebergement.complet &&
                      values.hebergement !== 'oui' &&
                      state.coureur?.hebergement !== true)
                  }
                  onChange={(event) =>
                    update('hebergement', event.target.checked ? 'oui' : '')
                  }
                  aria-invalid={errorFor('hebergement') !== null || undefined}
                  aria-describedby={
                    [
                      aideId('hebergement'),
                      errorFor('hebergement') !== null ? errorId('hebergement') : null,
                    ]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <span className="option-label">
                  {interpoler(t.hebergement.souhait, { prix: hebergement.prixDa })}
                </span>
              </label>
              <div id={aideId('hebergement')} className="socle-champ-aide hebergement-aide">
                {hebergementFerme ? (
                  <p className="hebergement-aide__texte">{libelleRegle(champs, 'hebergement', 'tizi_ouzou')}</p>
                ) : hebergement.complet ? (
                  <p className="hebergement-aide__texte">
                    {t.hebergement.complet}
                  </p>
                ) : (
                  <>
                    <p className="hebergement-aide__texte">
                      {t.hebergement.intro}
                    </p>
                    <ul className="hebergement-aide__liste">
                      <li>{t.hebergement.nuit}</li>
                      <li>{t.hebergement.diner}</li>
                      <li>{t.hebergement.petitDejeuner}</li>
                    </ul>
                    <p className="hebergement-aide__texte">
                      {t.hebergement.reserve}{' '}
                      <strong>
                        {interpoler(
                          hebergement.restantes > 1
                            ? t.hebergement.restePlusieurs
                            : t.hebergement.resteUne,
                          { n: hebergement.restantes, capacite: hebergement.capacite },
                        )}
                      </strong>
                    </p>
                    <p className="hebergement-aide__texte hebergement-aide__paiement">
                      {t.hebergement.paiement}
                    </p>
                  </>
                )}
              </div>
              {errorFor('hebergement') !== null && (
                <p id={errorId('hebergement')} className="field-error" role="alert">
                  {errorFor('hebergement')}
                </p>
              )}
            </fieldset>

            {/* Barre d'envoi collante : le formulaire fait plus d'un écran,
                et le bouton ne doit pas obliger à redescendre tout en bas. */}
            <div className="dossier-envoi">
              <p className="dossier-envoi__suite">
                {state.coureur ? t.envoi.suiteModification : t.envoi.suiteNouveau}
              </p>
              <button type="submit" className="btn-action" disabled={pending}>
                {pending
                  ? t.envoi.enCours
                  : state.coureur
                    ? t.envoi.enregistrer
                    : t.envoi.valider}
              </button>
            </div>
          </form>

          <aside className="dossier-recap" aria-label={t.recap.aria}>
            {complete && derived !== null ? (
              <div className="recap" role="status" aria-live="polite">
                <p className="recap-titre">{t.recap.titre}</p>
                <p>
                  <strong>
                    {values.prenom} {values.nom}
                  </strong>{' '}
                  — {chosenEpreuve ? libelleRecap(chosenEpreuve) : values.epreuve}
                </p>
                <p>
                  {interpoler(t.recap.categorie, {
                    categorie: t.categories[derived.category],
                    age: derived.age,
                  })}
                </p>
                <p>
                  {interpoler(t.recap.urgence, {
                    nom: values.contactUrgenceNom,
                    telephone: values.contactUrgenceTelephone,
                  })}
                </p>
                <p>{interpoler(t.recap.provenance, { provenance: provenance() })}</p>
                <p>{interpoler(t.recap.tshirt, { taille: values.tailleTshirt })}</p>
              </div>
            ) : (
              <p className="dossier-recap-vide hint">
                {t.recap.vide}
              </p>
            )}
          </aside>
        </div>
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
