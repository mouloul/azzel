import { dictionnaire, formaterDate, type Langue } from '@azzel/shared';

import { COUREUR_STATUS_EN_CONSTITUTION, FUSEAU_COURSE } from '@/modules/inscriptions/domain';

/**
 * Encart d'échéance de dépôt de la preuve de paiement, posé sous le fil
 * d'étapes des trois pages du parcours (Inscription, Documents, Paiement).
 *
 * C'est l'information qui coûte une place si on la rate : le bandeau est
 * volontairement plus appuyé que les autres encarts du dossier (bordure
 * complète, pictogramme, titre fort) et dit sans détour la conséquence —
 * l'inscription expire et la place est libérée.
 *
 * Muet hors « en constitution » ou sans échéance : celle d'un dossier refusé,
 * expiré, en validation ou validé n'est plus vivante, l'annoncer serait faux.
 *
 * L'instant est stocké en UTC mais le coureur vit à Alger : la date est
 * formatée à l'heure de la course (afficher 22h59 le ferait rater d'une heure).
 */
export function EncartEcheance({
  preuveDueAt,
  status,
  langue,
}: {
  preuveDueAt: string | null | undefined;
  status: string | null | undefined;
  langue: Langue;
}) {
  if (status !== COUREUR_STATUS_EN_CONSTITUTION || preuveDueAt == null) {
    return null;
  }
  const date = new Date(preuveDueAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const echeance =
    langue === 'fr'
      ? new Intl.DateTimeFormat('fr-FR', {
          dateStyle: 'full',
          timeStyle: 'short',
          timeZone: FUSEAU_COURSE,
        }).format(date)
      : formaterDate(langue, date.toISOString(), { dateStyle: 'full', timeStyle: 'short' });
  const t = dictionnaire(langue).encartEcheance;

  return (
    <div className="encart-echeance" role="status">
      <svg
        className="encart-echeance__icone"
        viewBox="0 0 24 24"
        width="32"
        height="32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5" />
        <path d="M9 2h6" />
      </svg>
      <div className="encart-echeance__corps">
        <p className="encart-echeance__titre">
          {`${t.titre} `}
          <span className="encart-echeance__date">{echeance}</span>
        </p>
        <p className="encart-echeance__texte">
          {`${t.texte} `}
          <strong>{t.fort}</strong>
          {` ${t.fin}`}
        </p>
      </div>
    </div>
  );
}
