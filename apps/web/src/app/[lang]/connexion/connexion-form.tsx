'use client';

import {
  LANGUE_PAR_DEFAUT,
  cheminLocalise,
  interpoler,
  type Dictionnaire,
  type Langue,
  type LibelleErreur,
  type SousEnsembleErreurs,
} from '@azzel/shared';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';

import { AssistanceButton } from '@/components/assistance-button';
import { erreurAffichee } from '@/lib/erreur-affichee';
import { suivreEvenement } from '@/lib/stats-evenement';
import {
  CODE_TTL_MINUTES,
  COUREUR_HOME_PATH,
  RESEND_COOLDOWN_SEC,
} from '@/modules/iam/constants';

import { GuideInscription } from './guide-inscription';
import type { Parcours } from './parcours';

/** Destination renvoyée par /api/auth/verify — jamais une URL absolue. */
function destinationApresConnexion(payload: unknown, langue: Langue): string {
  const brut = (payload as { redirectTo?: unknown } | null)?.redirectTo;
  return typeof brut === 'string' && brut.startsWith('/') && !brut.startsWith('//')
    ? brut
    : cheminLocalise(langue, COUREUR_HOME_PATH);
}

type ErrorPayload = LibelleErreur;

/** Textes de la page, passés par la page serveur (sous-ensemble utile du dictionnaire). */
export interface TextesConnexion {
  connexion: Dictionnaire['connexion'];
  erreurs: SousEnsembleErreurs;
  assistance: { libelle: string; mention?: string };
}

interface PostResult {
  ok: boolean;
  status: number;
  payload: unknown;
  retryAfterSec: number | null;
}

async function postJson(url: string, body: unknown): Promise<PostResult> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const retryAfter = response.headers.get('retry-after');
  return {
    ok: response.ok,
    status: response.status,
    payload,
    retryAfterSec:
      retryAfter !== null && /^\d+$/.test(retryAfter) ? Number(retryAfter) : null,
  };
}

/** « 10 minutes » : durée de validité du code, dans la langue de la page. */
export function dureeCode(textes: Dictionnaire['connexion']): string {
  return interpoler(CODE_TTL_MINUTES > 1 ? textes.duree.plusieurs : textes.duree.une, {
    n: CODE_TTL_MINUTES,
  });
}

/**
 * Habillage du flux selon le parcours : « M'inscrire » et « Me connecter »
 * partagent le même flux email + code (le compte coureur est créé à la
 * première vérification) — seuls surtitre, titre et chapeau changent.
 */
export function libellesParcours(
  parcours: Parcours,
  textes: Dictionnaire['connexion'],
): {
  surtitre: string;
  titre: string;
  lead: string;
} {
  const libelles = textes.parcours[parcours];
  return {
    surtitre: libelles.surtitre,
    titre: libelles.titre,
    lead: interpoler(libelles.lead, { duree: dureeCode(textes) }),
  };
}

export function ConnexionForm({
  assistancePhone,
  textes,
  parcours = 'connexion',
  langue = LANGUE_PAR_DEFAUT,
}: {
  assistancePhone: string;
  textes: TextesConnexion;
  parcours?: Parcours;
  /** Langue de la page, transmise aux API (textes traduits en 13.4.2). */
  langue?: Langue;
}) {
  const t = textes.connexion;
  const libelles = libellesParcours(parcours, t);
  const duree = dureeCode(t);
  // Adresse et code sont toujours lus de gauche à droite, même sous /ar.
  const dirLatin = langue === 'fr' ? undefined : 'ltr';
  const toErrorPayload = (payload: unknown): ErrorPayload =>
    erreurAffichee(payload, { textes: textes.erreurs, langue, reseau: 'iam.network_error' });
  const networkError = (): ErrorPayload =>
    erreurAffichee(null, { textes: textes.erreurs, langue, reseau: 'iam.network_error' });
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<ErrorPayload | null>(null);
  const [pending, setPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (resendIn <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setResendIn((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  useEffect(() => {
    if (step === 'code') {
      codeInputRef.current?.focus();
    }
  }, [step]);

  async function requestCode(targetEmail: string): Promise<void> {
    setPending(true);
    setError(null);
    try {
      const result = await postJson('/api/auth/code', { email: targetEmail, langue });
      if (!result.ok) {
        setError(toErrorPayload(result.payload));
        if (result.status === 429) {
          setResendIn(result.retryAfterSec ?? RESEND_COOLDOWN_SEC);
        }
        return;
      }
      setStep('code');
      // Mesure : le même formulaire sert aux deux parcours, chacun son
      // entonnoir. requestCode sert aussi au RENVOI du code : au premier
      // envoi `step` vaut encore 'email' à ce stade, sur un renvoi il vaut déjà
      // 'code' — on ne compte donc qu'une fois.
      if (step === 'email') {
        suivreEvenement(
          parcours === 'inscription' ? 'inscription-email-envoye' : 'connexion-email-envoye',
        );
      }
      setCode('');
      setResendIn(RESEND_COOLDOWN_SEC);
    } catch {
      setError(networkError());
    } finally {
      setPending(false);
    }
  }

  async function onSubmitEmail(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (pending) {
      return;
    }
    await requestCode(email);
  }

  async function onSubmitCode(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (pending || code.length !== 6) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      const result = await postJson('/api/auth/verify', { email, code, langue });
      if (!result.ok) {
        setError(toErrorPayload(result.payload));
        return;
      }
      // Chaque rôle a son espace : l'organisateur allait dans l'espace
      // coureur, où rien ne le renvoyait vers l'administration.
      const destination = destinationApresConnexion(result.payload, langue);
      // Mesure : avant la navigation, qui démonte la page. `espace` sépare les
      // retours de coureurs des connexions de l'organisation — c'est un rôle,
      // pas une identité.
      suivreEvenement(
        parcours === 'inscription' ? 'inscription-compte-verifie' : 'connexion-reussie',
        { espace: destination.startsWith('/admin') ? 'admin' : 'coureur' },
      );
      router.replace(destination);
    } catch {
      setError(networkError());
    } finally {
      setPending(false);
    }
  }

  // Parcours « inscription » : le guide accompagne le formulaire (recette du
  // 04/11/2026). Le parcours « connexion » reste nu — on y revient, on sait.
  const guide = parcours === 'inscription';

  return (
    <section className={guide ? 'auth auth--guide' : 'auth'}>
      <article className="card">
        {step === 'email' ? (
          <>
            <p className="surtitre">{libelles.surtitre}</p>
            <h1>{libelles.titre}</h1>
            <p className="lead">{libelles.lead}</p>
            <form onSubmit={onSubmitEmail} noValidate>
              <div className="field">
                <label htmlFor="email">{t.email.libelle}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  dir={dirLatin}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={langue === 'fr' ? 'prenom.nom@exemple.dz' : 'name@example.com'}
                />
              </div>
              <button
                type="submit"
                className="btn-action"
                disabled={pending || resendIn > 0}
              >
                {pending
                  ? t.email.envoi
                  : resendIn > 0
                    ? interpoler(t.email.reessayerDans, { n: resendIn })
                    : t.email.recevoir}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="surtitre">{libelles.surtitre}</p>
            <h1>{t.code.titre}</h1>
            <p className="lead">
              {`${t.code.leadAvant} `}
              <strong dir={dirLatin}>{email}</strong>
              {` ${interpoler(t.code.leadApres, { duree })}`}
            </p>
            <form onSubmit={onSubmitCode} noValidate>
              <div className="field">
                <label htmlFor="code">{t.code.libelle}</label>
                <input
                  ref={codeInputRef}
                  id="code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  dir={dirLatin}
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D+/g, '').slice(0, 6))
                  }
                  placeholder="123456"
                  className="code-input"
                />
              </div>
              <button type="submit" className="btn-action" disabled={pending || code.length !== 6}>
                {pending ? t.code.verification : t.code.valider}
              </button>
            </form>
            <div className="auth-alt">
              <button
                type="button"
                className="btn-contour"
                onClick={() => requestCode(email)}
                disabled={pending || resendIn > 0}
              >
                {resendIn > 0 ? interpoler(t.code.renvoyerDans, { n: resendIn }) : t.code.renvoyer}
              </button>
              <button
                type="button"
                className="btn-lien"
                onClick={() => {
                  setStep('email');
                  setError(null);
                }}
                disabled={pending}
              >
                {t.code.modifierEmail}
              </button>
            </div>
          </>
        )}
        {error !== null && (
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{error.message}</p>
            <p className="error-action">{error.action}</p>
          </div>
        )}
        {/* Story 3.1 — connexion UNIQUE tous rôles (coureur, volontaire,
            organisateur) ; canal humain si le code n'arrive pas. */}
        <div className="auth-alt">
          <AssistanceButton
            phone={assistancePhone}
            libelle={textes.assistance.libelle}
            mention={textes.assistance.mention}
          />
        </div>
      </article>
      {guide ? <GuideInscription etape={step} textes={t.guide} duree={duree} langue={langue} /> : null}
    </section>
  );
}
