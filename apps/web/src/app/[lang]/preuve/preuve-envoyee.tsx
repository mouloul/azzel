import { LANGUE_PAR_DEFAUT, cheminLocalise, interpoler, type Dictionnaire, type Langue } from '@azzel/shared';
import type { Ref } from 'react';

import { AssistanceButton } from '@/components/assistance-button';
import { ModeleAvecValeur } from '@/components/valeur-ltr';
import { dateHeureDansLaLangue } from '@/lib/date-heure';
import type { PreuveSummary } from '@/modules/inscriptions/proof-service';

/** Textes de l'accusé de réception, passés par la page serveur (composant client en aval). */
export interface TextesPreuveEnvoyee {
  envoyee: Dictionnaire['preuve']['envoyee'];
  doute: string;
  numeroTransaction: string;
  assistance: { libelle: string; mention?: string };
}

/**
 * Accusé de réception d'une preuve : remplace le formulaire dès que le serveur
 * a confirmé le dépôt. Sans lui, le bouton d'envoi disparaissait sur un
 * formulaire inchangé et le coureur ne savait pas si sa preuve était partie.
 *
 * Un seul message : le dépôt n'est possible qu'en constitution, c'est donc
 * toujours le premier. Aucun remplacement proposé — le dossier passe en
 * validation, figé jusqu'à la décision (PO, 11/11/2026).
 *
 * Annoncé par le focus (posé par le formulaire), pas par une région live :
 * une région insérée déjà remplie n'est pas lue de façon fiable, et les deux
 * mécanismes ensemble la font lire deux fois.
 */
export function PreuveEnvoyee({
  preuve,
  assistancePhone,
  textes,
  langue = LANGUE_PAR_DEFAUT,
  ref,
}: {
  preuve: PreuveSummary;
  assistancePhone: string;
  textes: TextesPreuveEnvoyee;
  langue?: Langue;
  ref?: Ref<HTMLDivElement>;
}) {
  const t = textes.envoyee;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="confirmation-box"
      aria-labelledby="preuve-envoyee-message"
    >
      <p id="preuve-envoyee-message" className="confirmation-message">
        {t.merci}
      </p>
      <p>
        {`${t.verifAvant} `}
        <strong>{t.verifGras}</strong>
        {t.verifApres}
      </p>
      <p>{t.rien}</p>
      <p className="meta">
        {interpoler(t.recueLe, { date: dateHeureDansLaLangue(langue, preuve.depositedAt) })}
        {preuve.numeroTransaction !== null ? (
          <>
            {' · '}
            <ModeleAvecValeur
              modele={textes.numeroTransaction}
              jeton="numero"
              valeur={preuve.numeroTransaction}
              langue={langue}
            />
          </>
        ) : null}
      </p>
      <p className="hint">{textes.doute}</p>
      <p>{t.avite}</p>
      <div className="auth-alt">
        <a className="btn-action" href={cheminLocalise(langue, '/espace-coureur')}>
          {t.voirDossier}
        </a>
        <AssistanceButton
          phone={assistancePhone}
          libelle={textes.assistance.libelle}
          mention={textes.assistance.mention}
        />
      </div>
    </div>
  );
}
