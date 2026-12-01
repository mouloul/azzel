import { interpoler, type Dictionnaire } from '@azzel/shared';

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

export type TextesGuide = Dictionnaire['connexion']['guide'];

export function GuideInscription({
  etape,
  textes,
  duree,
}: {
  etape: EtapeGuide;
  /** Textes du guide dans la langue de la page (`connexion.guide`). */
  textes: TextesGuide;
  /** Durée de validité du code, déjà rédigée (« 10 minutes »). */
  duree: string;
}) {
  const indexCourante = etape === 'email' ? 0 : 1;
  const etapes = [
    { titre: textes.email.titre, texte: interpoler(textes.email.texte, { duree }) },
    { titre: textes.code.titre, texte: textes.code.texte },
  ];

  return (
    <aside className="guide-inscription" aria-labelledby="titre-guide-inscription">
      <h2 id="titre-guide-inscription">{textes.titre}</h2>
      <ol className="guide-inscription__etapes">
        {etapes.map((item, index) => {
          const faite = index < indexCourante;
          const courante = index === indexCourante;
          // Libellé d'état en UNE chaîne : interpolé morceau par morceau, React
          // le découpe en nœuds séparés et la phrase n'existe plus telle quelle
          // dans le HTML servi (elle resterait lisible, mais introuvable à la
          // recherche et au test).
          const etat = courante
            ? ` ${interpoler(textes.etatCourante, { n: index + 1, total: etapes.length })}`
            : faite
              ? ` ${textes.etatFait}`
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
      <p className="guide-inscription__suite">{textes.suite}</p>
    </aside>
  );
}
