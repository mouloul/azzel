import { CODE_TTL_MINUTES } from '@/modules/iam/constants';

/**
 * Recette du 04/11/2026 — « Participer » tombait sur un champ email nu : rien
 * ne disait qu'un code allait arriver par mail, ni ce qui viendrait après.
 *
 * Guide du parcours, affiché à côté du formulaire. Il ne numérote QUE les deux
 * étapes de cet écran (email, code) : au-delà, on change de page et c'est le fil
 * d'étapes du dossier qui prend le relais (Inscription, Documents, Paiement,
 * Validation). Numéroter ici des étapes que cet écran ne suit pas donnerait un
 * compteur fantôme, abandonné à l'étape 2 sur 5. La suite est annoncée en
 * une phrase, sans numéro.
 *
 * Contrat repris du fil d'étapes du dossier (UX-DR-21) : l'étape courante se
 * lit PAR LE TEXTE (« en cours ») autant que par la forme, jamais par la
 * couleur seule. Les étapes à venir ne portent aucune mention d'état — le
 * guide ne promet rien sur ce qui n'a pas encore commencé.
 */

export type EtapeGuide = 'email' | 'code';

const TTL_LABEL = `${CODE_TTL_MINUTES} minute${CODE_TTL_MINUTES > 1 ? 's' : ''}`;

const ETAPES: readonly { titre: string; texte: string }[] = [
  {
    titre: 'Votre adresse email',
    texte: `Vous recevez aussitôt un code à 6 chiffres, valable ${TTL_LABEL}. Aucun mot de passe à retenir.`,
  },
  {
    titre: 'Le code reçu par email',
    texte:
      'Ouvrez votre boîte et recopiez le code. S’il n’arrive pas, regardez les indésirables ou demandez-en un autre.',
  },
];

const CONTACTS_ACCOMPAGNEMENT: readonly { nom: string; telephone: string }[] = [
  { nom: 'Anis', telephone: '0669325625' },
  { nom: 'Yanis', telephone: '0553114473' },
];

/** « 0669325625 » → « 0669 32 56 25 » : groupement usuel d'un mobile algérien. */
function numeroLisible(telephone: string): string {
  return telephone.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
}

export function GuideInscription({ etape }: { etape: EtapeGuide }) {
  const indexCourante = etape === 'email' ? 0 : 1;

  return (
    <aside className="guide-inscription" aria-labelledby="titre-guide-inscription">
      <h2 id="titre-guide-inscription">Comment ça se passe</h2>
      <ol className="guide-inscription__etapes">
        {ETAPES.map((item, index) => {
          const faite = index < indexCourante;
          const courante = index === indexCourante;
          // Libellé d'état en UNE chaîne : interpolé morceau par morceau, React
          // le découpe en nœuds séparés et la phrase n'existe plus telle quelle
          // dans le HTML servi (elle resterait lisible, mais introuvable à la
          // recherche et au test).
          const etat = courante
            ? ` — étape ${index + 1} sur ${ETAPES.length}, en cours`
            : faite
              ? ' — fait'
              : null;
          return (
            <li
              key={item.titre}
              className={
                courante
                  ? 'guide-etape guide-etape--courante'
                  : faite
                    ? 'guide-etape guide-etape--faite'
                    : 'guide-etape'
              }
            >
              <span className="guide-etape__marqueur" aria-hidden="true">
                {faite ? '✓' : index + 1}
              </span>
              <span className="guide-etape__textes">
                <span className="guide-etape__titre">
                  {item.titre}
                  {etat !== null ? (
                    <span className="guide-etape__etat">{etat}</span>
                  ) : null}
                </span>
                <span className="guide-etape__texte">{item.texte}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="guide-inscription__suite">
        Vous compléterez ensuite votre inscription sur l’écran suivant — identité et
        épreuve, décharge et règlement, puis preuve de paiement. Un fil d’étapes vous
        y accompagne jusqu’à la validation de votre dossard.
      </p>
      {/* Accompagnement par téléphone (demande PO, 06/12/2026) : des bénévoles
          aident les coureurs peu à l'aise avec le formulaire. */}
      <div className="guide-inscription__aide">
        <p className="guide-inscription__aide-titre">Besoin d’aide pour vous inscrire ?</p>
        <p>Appelez-nous, nous vous accompagnons pas à pas.</p>
        <ul className="guide-inscription__contacts">
          {CONTACTS_ACCOMPAGNEMENT.map((contact) => (
            <li key={contact.telephone}>
              <a className="guide-inscription__contact" href={`tel:${contact.telephone}`}>
                <svg
                  className="guide-inscription__contact-icone"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
                <span className="guide-inscription__contact-nom">{contact.nom}</span>
                <span className="guide-inscription__contact-numero">
                  {numeroLisible(contact.telephone)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
