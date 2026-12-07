'use client';

import { LANGUES, NOMS_LANGUES, baliseLang, type Langue, type SousEnsembleErreurs } from '@azzel/shared';
import { useState, type FormEvent } from 'react';

import { erreurAffichee } from '@/lib/erreur-affichee';

/**
 * Réglage de la langue des e-mails (story 13.4.4) : groupe de boutons radio
 * étiqueté, écrit `account.locale` par `POST /api/coureur/langue`. Indépendant
 * de la langue de navigation : rien ne redirige ni ne recharge la page.
 * Libellés en props (aucun dictionnaire côté client).
 */
export interface TextesLangueEmails {
  titre: string;
  lead: string;
  enregistrer: string;
  enCours: string;
  succes: string;
}

export function LangueEmailsForm({
  langueActuelle,
  langue,
  textes,
  erreurs,
}: {
  /** Langue des e-mails enregistrée pour le compte. */
  langueActuelle: Langue;
  /** Langue de la page (erreurs et libellés). */
  langue: Langue;
  textes: TextesLangueEmails;
  erreurs: SousEnsembleErreurs;
}) {
  const [choix, setChoix] = useState<Langue>(langueActuelle);
  const [enregistree, setEnregistree] = useState<Langue>(langueActuelle);
  const [pending, setPending] = useState(false);
  const [erreur, setErreur] = useState<{ message: string; action: string } | null>(null);
  const [succes, setSucces] = useState(false);

  async function envoyer(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setPending(true);
    setErreur(null);
    setSucces(false);
    try {
      const response = await fetch('/api/coureur/langue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: choix }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        setErreur(erreurAffichee(payload, { textes: erreurs, langue, reseau: 'iam.network_error' }));
        return;
      }
      setEnregistree(choix);
      setSucces(true);
    } catch {
      setErreur(erreurAffichee(null, { textes: erreurs, langue, reseau: 'iam.network_error' }));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="langue-emails" onSubmit={envoyer} noValidate>
      <fieldset className="langue-emails__groupe" disabled={pending}>
        <legend>{textes.titre}</legend>
        <p className="hint">{textes.lead}</p>
        <div className="langue-emails__options">
          {LANGUES.map((code) => (
            <label key={code} className="option langue-emails__option">
              <input
                type="radio"
                name="langue-emails"
                value={code}
                checked={choix === code}
                onChange={() => {
                  setChoix(code);
                  setSucces(false);
                }}
              />
              <span className="option-label" lang={baliseLang(code)} dir={code === 'ar' ? 'rtl' : 'ltr'}>
                {NOMS_LANGUES[code]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="btn-contour" disabled={pending || choix === enregistree}>
        {pending ? textes.enCours : textes.enregistrer}
      </button>
      {/* Région de statut toujours montée : le texte y est inséré, ce qui le fait annoncer. */}
      <div role="status" className="hint">
        {succes ? textes.succes : null}
      </div>
      {erreur !== null && (
        <div role="alert" aria-live="assertive" className="error-box">
          <p className="error-message">{erreur.message}</p>
          <p className="error-action">{erreur.action}</p>
        </div>
      )}
    </form>
  );
}
