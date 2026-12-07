import {
  LANGUE_PAR_DEFAUT,
  cheminLocalise,
  dictionnaire,
  interpoler,
  type Langue,
} from '@azzel/shared';
import type { ReactNode } from 'react';

/* Story 9.4 — fil d'étapes du dossier coureur.
 *
 * Contrat (UX-DR-21) : l'étape courante se lit PAR LA FORME (marqueur plein
 * à double filet) ET PAR LE TEXTE (« Étape N sur 4 — en cours »), jamais par
 * la couleur seule. Les étapes qui suivent ne portent AUCUNE mention d'état
 * et ne sont JAMAIS des liens : le fil ne prétend pas qu'elles sont
 * accessibles. Seules les étapes déjà franchies, et atteignables en retour,
 * reçoivent un href. Les états portés en texte sont exacts au sens de la
 * donnée connue de l'écran qui rend le fil : « Fait » / « À faire » /
 * « en cours » ; « suite » ne rend aucune mention (aucune donnée, aucune
 * promesse).
 */

export type EtatFilEtape = 'fait' | 'a-faire' | 'courante' | 'suite';

export interface EtapeFil {
  libelle: string;
  etat: EtatFilEtape;
  href?: string;
}

/** Libellés d'étape dans une langue (story 13.4.3). */
function libellesEtape(langue: Langue) {
  return dictionnaire(langue).filEtapes.etapes;
}

/**
 * Fil d'étapes dans la langue de la page : états, `aria-label` et « Étape N sur
 * M » viennent du dictionnaire ; les libellés et liens des étapes sont ceux que
 * les builders (`etapes*`) ont rédigés pour cette même langue. Sans langue : français.
 */
export function FilEtapes({
  etapes,
  langue = LANGUE_PAR_DEFAUT,
}: {
  etapes: readonly EtapeFil[];
  langue?: Langue;
}) {
  const t = dictionnaire(langue).filEtapes;
  const texteEtat: Partial<Record<EtatFilEtape, string>> = { fait: t.fait, 'a-faire': t.aFaire };
  const indexCourante = etapes.findIndex((etape) => etape.etat === 'courante') + 1;
  return (
    <ol className="fil-etapes" aria-label={t.aria}>
      {etapes.map((etape, index) => {
        const marqueur = etape.etat === 'fait' ? '✓' : String(index + 1);
        const texte =
          etape.etat === 'courante'
            ? interpoler(t.courante, { n: indexCourante, total: etapes.length })
            : (texteEtat[etape.etat] ?? null);
        const corps: ReactNode = (
          <>
            <span className="fil-etape-marqueur" aria-hidden="true">
              {marqueur}
            </span>
            <span className="fil-etape-textes">
              <span className="fil-etape-libelle">{etape.libelle}</span>
              {texte !== null && <span className="fil-etape-etat">{texte}</span>}
            </span>
          </>
        );
        return (
          <li
            key={etape.libelle}
            className={`fil-etape fil-etape--${etape.etat}`}
            aria-current={etape.etat === 'courante' ? 'step' : undefined}
          >
            {etape.href != null ? (
              <a className="fil-etape-lien" href={etape.href}>
                {corps}
              </a>
            ) : (
              <span className="fil-etape-corps">{corps}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* Builders purs : chaque écran ne marque QUE ce que son état prouve. */

function acceptationsCompletes(decharge: unknown, reglement: unknown): boolean {
  return decharge != null && reglement != null;
}

/** Dossier en validation : figé jusqu'à la décision, la preuve est déposée. */
const STATUT_EN_VALIDATION = 'en validation';

/**
 * En validation, trois étapes sont franchies et c'est à l'organisation d'agir :
 * Validation est courante. Aucune étape ne porte de lien — le dossier est figé
 * jusqu'à la décision, preuve comprise (PO, 11/11/2026).
 */
function etapesEnValidation(langue: Langue): EtapeFil[] {
  const libelles = libellesEtape(langue);
  return [
    { libelle: libelles.inscription, etat: 'fait' },
    { libelle: libelles.documents, etat: 'fait' },
    { libelle: libelles.paiement, etat: 'fait' },
    { libelle: libelles.validation, etat: 'courante' },
  ];
}

/** /inscription : étape 1 courante ; Documents marqué Fait seulement si le
 *  coureur existant a déjà les deux acceptations — franchie, l'étape devient
 *  retournable (matrice 9.4 : href '/acceptations', revue 9 M2) ; jamais de
 *  lien ni de promesse sur Paiement/Validation. */
export function etapesInscription(
  coureur: {
    status?: string;
    dechargeAccepte: { acceptedAt: string; version: string } | null;
    reglementAccepte: { acceptedAt: string; version: string } | null;
  } | null,
  langue: Langue = LANGUE_PAR_DEFAUT,
): EtapeFil[] {
  if (coureur?.status === STATUT_EN_VALIDATION) {
    return etapesEnValidation(langue);
  }
  const libelles = libellesEtape(langue);
  const documentsFaits = acceptationsCompletes(
    coureur?.dechargeAccepte,
    coureur?.reglementAccepte,
  );
  return [
    { libelle: libelles.inscription, etat: 'courante' },
    {
      libelle: libelles.documents,
      etat: documentsFaits ? 'fait' : 'suite',
      ...(documentsFaits ? { href: cheminLocalise(langue, '/acceptations') } : {}),
    },
    { libelle: libelles.paiement, etat: 'suite' },
    { libelle: libelles.validation, etat: 'suite' },
  ];
}

/** /acceptations : étape 2 courante ; l'inscription est acquise (garde de la
 *  page : coureurStatus non null) donc Fait et retournable. */
export function etapesAcceptations(
  coureurStatus: string | null,
  langue: Langue = LANGUE_PAR_DEFAUT,
): EtapeFil[] {
  const libelles = libellesEtape(langue);
  return [
    {
      libelle: libelles.inscription,
      etat: coureurStatus !== null ? 'fait' : 'suite',
      ...(coureurStatus !== null ? { href: cheminLocalise(langue, '/inscription') } : {}),
    },
    { libelle: libelles.documents, etat: 'courante' },
    { libelle: libelles.paiement, etat: 'suite' },
    { libelle: libelles.validation, etat: 'suite' },
  ];
}

/** /preuve : étape 3 courante ; l'inscription est acquise (garde de la page).
 *  Documents est marqué honnêtement depuis documentsAcceptes (PreuveState),
 *  retournable dans les deux cas. */
export function etapesPreuve(
  coureurStatus: string | null,
  documentsAcceptesDossier: boolean,
  langue: Langue = LANGUE_PAR_DEFAUT,
): EtapeFil[] {
  if (coureurStatus === STATUT_EN_VALIDATION) {
    return etapesEnValidation(langue);
  }
  const libelles = libellesEtape(langue);
  return [
    {
      libelle: libelles.inscription,
      etat: coureurStatus !== null ? 'fait' : 'suite',
      ...(coureurStatus !== null ? { href: cheminLocalise(langue, '/inscription') } : {}),
    },
    {
      libelle: libelles.documents,
      etat:
        coureurStatus === null
          ? 'suite'
          : documentsAcceptesDossier
            ? 'fait'
            : 'a-faire',
      ...(coureurStatus !== null ? { href: cheminLocalise(langue, '/acceptations') } : {}),
    },
    { libelle: libelles.paiement, etat: 'courante' },
    { libelle: libelles.validation, etat: 'suite' },
  ];
}

/** /espace-coureur/e-dossard : le dossier est validé (le QR n'existe qu'à cette
 *  condition) — les quatre étapes sont franchies. Inscription et Documents
 *  restent retournables, comme sur /preuve. */
export function etapesEdossard(langue: Langue = LANGUE_PAR_DEFAUT): EtapeFil[] {
  const libelles = libellesEtape(langue);
  return [
    { libelle: libelles.inscription, etat: 'fait', href: cheminLocalise(langue, '/inscription') },
    { libelle: libelles.documents, etat: 'fait', href: cheminLocalise(langue, '/acceptations') },
    { libelle: libelles.paiement, etat: 'fait', href: cheminLocalise(langue, '/preuve') },
    { libelle: libelles.validation, etat: 'fait' },
  ];
}
