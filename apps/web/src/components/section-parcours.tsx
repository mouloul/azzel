import Link from 'next/link';

import {
  cheminLocalise,
  dictionnaire,
  formaterNombre,
  interpoler,
  type Langue,
} from '@azzel/shared';

import { isHttpsUrl } from '@/modules/contenus/domain';
import { FournisseurLibellesVue } from '@/components/contexte-libelles-vue';
import { libellesVue } from '@/components/libelles-client';
import { VueParcours } from '@/components/vue-parcours';
import {
  analyserProfil,
  redigerFicheTechnique,
} from '@/modules/contenus/parcours/fiche-technique';
import { nomPointDePassage, serviceTraduit } from '@/modules/contenus/parcours/libelles-points';
import type { ReactNode } from 'react';

import { ValeurLtr } from '@/components/valeur-ltr';
import { nomEpreuveTraduit, nomPorteLaDistance } from '@/lib/nom-epreuve';

import type {
  EpreuveSectionParcours,
  MetriquesEpreuve,
  PointDePassageEpreuve,
  SectionParcoursView,
} from '@/modules/contenus/section-parcours';

/* Story 9.3 — coquille de la section parcours sur l’accueil.
 *
 * Sélecteur SANS JavaScript : des radios natifs (un groupe = une seule
 * variable d’état, possédée par le navigateur) + des règles `:has()` générées
 * côté serveur — cocher un radio affiche le panneau de SON épreuve et lui
 * seul. Le clavier (tabulation + flèches) est natif, les labels sont les
 * cibles (≥ 44 px via .socle-action). Story 11.4 : l’aside viz suit la même
 * bascule ([data-viz]) — profil altimétrique si données, annonce sinon.
 *
 * Champs disponibles seuls (règle « aucun chiffre inventé ») : nom, distance,
 * lien GPX. Métriques et points de passage ne sont rendus QUE s’ils sont
 * fournis non nuls par le contrat — la story 11.1 branche `parcours.json`
 * côté données, ce rendu ne change pas.
 *
 * `@supports not selector(:has(*))` (globals.css) empile les panneaux : sur
 * un navigateur sans :has(), la section reste lisible, simplement non pliée. */

const NBSP = '\u202f';

type Textes = ReturnType<typeof dictionnaire>;

/** Nombres de la section dans la langue de la page (chiffres 0-9 partout). */
function formats(langue: Langue) {
  return {
    km: (valeur: number) => formaterNombre(langue, valeur, { maximumFractionDigits: 1 }),
    m: (valeur: number) => formaterNombre(langue, valeur),
  };
}

function nomCourt(nom: string): string {
  return nom.split(' — ')[0] ?? nom;
}

/** « Le 28 km » porte déjà sa distance : pas de « Le 28 km · 28 km ». */
function surtitreEpreuve(
  epreuve: EpreuveSectionParcours,
  formatKm: (valeur: number) => string,
  uniteKm: string,
  langue: Langue,
): ReactNode {
  // Hors français : nom traduit (dictionnaire, par slug) ; la distance n'est
  // ajoutée que si le nom ne la porte pas, et ses chiffres sont isolés en ltr.
  const traduit = nomEpreuveTraduit(langue, epreuve.slug);
  if (traduit !== null) {
    return nomPorteLaDistance(traduit, epreuve.distanceKm) ? (
      traduit
    ) : (
      <>
        {traduit} · <ValeurLtr langue={langue}>{`${formatKm(epreuve.distanceKm)}${NBSP}${uniteKm}`}</ValeurLtr>
      </>
    );
  }
  const nom = nomCourt(epreuve.nom);
  const valeur = formatKm(epreuve.distanceKm);
  const dejaDit = new RegExp(`(?<![\\d,])${valeur}\\s*${uniteKm}`, 'i');
  return dejaDit.test(nom.replace(NBSP, ' ')) ? nom : `${nom} · ${valeur}${NBSP}${uniteKm}`;
}

/** Lignes de synthèse : seules les valeurs connues produisent une ligne. */
function lignesSynthese(
  epreuve: EpreuveSectionParcours,
  langue: Langue,
  textes: Textes,
): [label: string, valeur: string][] {
  const { synthese } = textes.parcours.section;
  const { km: unKm, m: unM } = textes.unites;
  const { km: formatKm, m: formatM } = formats(langue);
  const lignes: [string, string][] = [
    [synthese.distance, `${formatKm(epreuve.distanceKm)}${NBSP}${unKm}`],
  ];
  const m: MetriquesEpreuve | null = epreuve.metriques;
  if (m !== null) {
    if (m.denivelePositifM !== null) lignes.push([synthese.denivelePositif, `${formatM(m.denivelePositifM)}${NBSP}${unM}`]);
    if (m.deniveleNegatifM !== null) lignes.push([synthese.deniveleNegatif, `${formatM(m.deniveleNegatifM)}${NBSP}${unM}`]);
    if (m.altitudeMinM !== null && m.altitudeMaxM !== null) {
      lignes.push([synthese.altitude, `${formatM(m.altitudeMinM)}–${formatM(m.altitudeMaxM)}${NBSP}${unM}`]);
    }
    if (m.heureDepart !== null) lignes.push([synthese.heureDepart, m.heureDepart]);
    if (m.barriereHoraire !== null) lignes.push([synthese.barriereHoraire, m.barriereHoraire]);
  }
  return lignes;
}

/**
 * Détail du tronçon qui mène à un point : distance et D+ depuis le point
 * précédent (« 8 km et +186 m depuis le départ »). Rien d'inventé : une
 * valeur manquante retire seulement sa partie.
 */
function TronconAmont({
  point,
  precedent,
  langue,
  textes,
}: {
  point: PointDePassageEpreuve;
  precedent: PointDePassageEpreuve | undefined;
  langue: Langue;
  textes: Textes;
}) {
  const { troncon } = textes.parcours.section;
  const { km: formatKm, m: formatM } = formats(langue);
  const morceaux: string[] = [];
  if (point.kilometre !== null && precedent?.kilometre != null) {
    morceaux.push(`${formatKm(point.kilometre - precedent.kilometre)}${NBSP}${textes.unites.km}`);
  }
  if (point.dplusDepuisPrecedentM != null) {
    morceaux.push(`+${formatM(point.dplusDepuisPrecedentM)}${NBSP}${textes.unites.m}`);
  }
  if (morceaux.length === 0 || precedent === undefined) return null;
  const [a = '', b] = morceaux;
  const resume = b === undefined ? a : interpoler(troncon.deuxMorceaux, { a, b });
  return (
    <span className="aa-parcours-accueil__passage-troncon">
      {interpoler(precedent.nom === 'Départ' ? troncon.depuisDepart : troncon.depuisPrecedent, {
        morceaux: resume,
      })}
    </span>
  );
}

/** Règles de bascule générées par épreuve (clé = rang, pas le slug : rien à échapper).
 *  Story 11.4 : la bascule pilote AUSSI le bloc viz ([data-viz]) de l’aside —
 *  profil SVG pour l’épreuve active si elle a des données, annonce sinon. */
function reglesBascule(nombre: number): string {
  return Array.from({ length: nombre }, (_, i) =>
    `.aa-parcours-accueil:has([data-bascule="${i}"]:checked) [data-panneau="${i}"]{display:block}` +
    `.aa-parcours-accueil:has([data-bascule="${i}"]:checked) [data-libelle="${i}"]{background:var(--az-action);border-color:transparent;color:var(--az-action-texte)}`,
  ).join('');
}

/** Texte d'accroche d'une épreuve, affiché en tête de son panneau. */
export interface PresentationEpreuve {
  phare?: boolean;
  /** Titre d'affichage de l'épreuve ; son nom sinon. */
  titre?: string;
  texte: string;
}

/** Intitulés des trois paragraphes de `redigerFicheTechnique`, dans l'ordre. */
const RUBRIQUES_FICHE = ['relief', 'effort', 'pentes'] as const;

function PanneauEpreuve({
  epreuve,
  rang,
  version,
  presentation,
  langue,
  textes,
}: {
  epreuve: EpreuveSectionParcours;
  rang: number;
  version: number;
  presentation?: PresentationEpreuve;
  langue: Langue;
  textes: Textes;
}) {
  const { section } = textes.parcours;
  const { km: formatKm, m: formatM } = formats(langue);
  // Garde de rendu (défense en profondeur, même garde que /parcours) : une URL
  // non https échappée en base ne devient jamais un href.
  const profil = epreuve.profil ?? null;
  // Un GPX publié par l'admin prime ; sinon, une épreuve tracée dans
  // parcours.json est téléchargeable telle que la carte l'affiche.
  const gpxUrl =
    epreuve.gpxUrl !== null && isHttpsUrl(epreuve.gpxUrl)
      ? epreuve.gpxUrl
      : profil !== null
        ? `/api/parcours/${encodeURIComponent(epreuve.slug)}/gpx`
        : null;
  const gpxLocal = gpxUrl !== null && gpxUrl.startsWith('/');
  const points = epreuve.pointsDePassage;
  return (
    <article className="socle-carte aa-parcours-accueil__panneau" data-panneau={rang}>
      <header className="aa-parcours-accueil__tete">
        <p className="aa-parcours-accueil__surtitre">
          {presentation?.phare === true ? (
            <span className="aa-chip aa-chip--phare">{section.epreuvePhare}</span>
          ) : null}
          <span>{surtitreEpreuve(epreuve, formatKm, textes.unites.km, langue)}</span>
        </p>
        <h3 className="aa-parcours-accueil__titre">{presentation?.titre ?? epreuve.nom}</h3>
        {presentation !== undefined ? (
          <p className="aa-parcours-accueil__accroche">{presentation.texte}</p>
        ) : null}
      </header>
      {profil !== null ? (
        <div className="aa-parcours-accueil__fiche">
          {redigerFicheTechnique(analyserProfil(profil), langue).map((paragraphe, i) => (
            <section className="aa-parcours-accueil__rubrique" key={RUBRIQUES_FICHE[i]}>
              <h4 className="aa-parcours-accueil__rubrique-titre">
                {section.rubriques[RUBRIQUES_FICHE[i] ?? 'relief']}
              </h4>
              <p>{paragraphe}</p>
            </section>
          ))}
        </div>
      ) : null}
      {profil !== null ? (
        // La vue du POC : chiffres, carte en relief, commandes et profil
        // coloré par pente. Elle remplace la fiche chiffrée ET l'ancien
        // profil, qui disaient la même chose en moins lisible.
        <VueParcours
          langue={langue}
          nom={epreuve.nom}
          // Noms des repères du profil dans la langue de la page (id → dictionnaire).
          profil={
            langue === 'fr'
              ? profil
              : {
                  ...profil,
                  marqueurs: profil.marqueurs.map((marqueur) => ({
                    ...marqueur,
                    nom: nomPointDePassage(langue, marqueur.id, marqueur.nom),
                  })),
                }
          }
          slug={epreuve.slug}
          // Les métriques publiées d'abord ; à défaut, ce que le profil sait
          // lui-même (D+ et altitudes). Une vue avec profil ne retombe jamais
          // sur « sera publié » : la donnée est là.
          stats={{
            distanceKm: epreuve.distanceKm,
            denivelePositifM: epreuve.metriques?.denivelePositifM ?? profil.dplusM,
            deniveleNegatifM: epreuve.metriques?.deniveleNegatifM ?? null,
            altitudeMinM: epreuve.metriques?.altitudeMinM ?? profil.altitudeMinM,
            altitudeMaxM: epreuve.metriques?.altitudeMaxM ?? profil.altitudeMaxM,
          }}
          version={version}
        />
      ) : (
        <>
          <dl className="aa-parcours-accueil__synthese">
            {lignesSynthese(epreuve, langue, textes).map(([label, valeur]) => (
              <div className="aa-parcours-accueil__ligne" key={label}>
                <dt>{label}</dt>
                <dd>{valeur}</dd>
              </div>
            ))}
          </dl>
          <div className="aa-parcours-accueil__annonce">
            <svg
              aria-hidden="true"
              data-parcours-viz=""
              focusable="false"
              viewBox="0 0 120 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              width="120"
              height="24"
            >
              <path d="M0 20 L18 8 L30 14 L44 4 L60 13 L76 6 L90 15 L104 9 L120 20" />
            </svg>
            <p className="aa-parcours-accueil__viz-texte">{section.annonceViz}</p>
          </div>
        </>
      )}
      {gpxUrl !== null ? (
        <div className="aa-parcours-accueil__telechargement">
          <a
            className="aa-lien-texte aa-parcours-accueil__gpx"
            download={gpxLocal ? '' : undefined}
            href={gpxUrl}
            rel={gpxLocal ? undefined : 'noopener noreferrer'}
          >
            {section.telechargerGpx}
          </a>
          {/* Le fichier part sur une montre : la réserve doit suivre le lien,
              pas seulement l'en-tête de section. */}
          <p className="aa-note aa-parcours-accueil__gpx-note" role="note">{section.avertissementVariation}</p>
        </div>
      ) : null}
      {points !== null && points.length > 0 ? (
        <div className="aa-parcours-accueil__passages">
          <h4 className="aa-parcours-accueil__passages-titre">{section.pointsDePassage}</h4>
          {/* Kilomètre rendu DANS le panneau de son épreuve : jamais orphelin
              de son référentiel (UX-DR-31), même sur la portion commune. */}
          <ul>
            {points.map((point, i) => (
              <li key={point.id}>
                <span className="aa-parcours-accueil__passage-nom">
                  {nomPointDePassage(langue, point.id, point.nom)}
                </span>
                {point.kilometre !== null ? (
                  <span className="aa-parcours-accueil__passage-km">
                    {interpoler(textes.profil.repereKm, { valeur: formatKm(point.kilometre) })}
                  </span>
                ) : null}
                {point.altitudeM !== null ? (
                  <span className="aa-parcours-accueil__passage-km">
                    {formatM(point.altitudeM)}
                    {NBSP}
                    {textes.unites.m}
                  </span>
                ) : null}
                {i > 0 ? (
                  <TronconAmont
                    langue={langue}
                    point={point}
                    precedent={points[i - 1]}
                    textes={textes}
                  />
                ) : null}
                {point.services !== null && point.services.length > 0 ? (
                  <span className="aa-parcours-accueil__passage-services">{point.services.map((service) => serviceTraduit(langue, service)).join(' · ')}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

export function SectionParcours({
  langue,
  view,
  version = 0,
  entete,
  presentations,
  pied,
  sansLienDetail = false,
}: {
  /** Langue de la page : les liens internes de la section sont localisés. */
  langue: Langue;
  view: SectionParcoursView;
  /** Version publiée du document : elle est dans l'URL du tracé servi à la carte. */
  version?: number;
  /** Surtitre, titre et chapeau de la section ; ceux par défaut sinon. */
  entete?: {
    id: string;
    surtitre: string;
    titre: string;
    chapeau: ReactNode;
    /** Titre de niveau 1 : la section est alors le sujet de la page. */
    h1?: boolean;
  };
  /** Accroche de chaque épreuve, par slug. */
  presentations?: Readonly<Record<string, PresentationEpreuve>>;
  /** Contenu sous le sélecteur (liens, galerie…). */
  pied?: ReactNode;
  /** Masque le lien vers la page Parcours quand la section est cette page. */
  sansLienDetail?: boolean;
}) {
  const { epreuves } = view;
  const textes = dictionnaire(langue);
  const { section } = textes.parcours;
  const idTitre = entete?.id ?? 'titre-parcours-accueil';
  const Titre = entete?.h1 === true ? 'h1' : 'h2';
  return (
    <section className="vitrine-bande aa-parcours-accueil" aria-labelledby={idTitre}>
      <div className="aa-section">
        <p className="aa-eyebrow">{entete?.surtitre ?? section.surtitre}</p>
        <Titre className="aa-h2" id={idTitre}>
          {entete?.titre ?? section.titre}
        </Titre>
        <p className="aa-lead">
          {entete?.chapeau ?? section.chapeau}
        </p>
        {epreuves.length === 0 ? (
          <p className="aa-note">
            {section.sansFichesDebut}{' '}
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              {section.sansFichesLien}
            </Link>
            {section.sansFichesFin}
          </p>
        ) : (
          <>
            <fieldset className="aa-parcours-accueil__selecteur">
              {/* Retour comité 2027 : plus d’intitulé visible au-dessus des
                  boutons ; la légende reste pour les lecteurs d’écran. */}
              <legend className="visually-hidden">{section.choisirEpreuve}</legend>
              <div className="aa-parcours-accueil__choix">
                {epreuves.map((epreuve, rang) => (
                  <div key={epreuve.slug}>
                    <input
                      className="aa-parcours-accueil__radio"
                      data-bascule={rang}
                      defaultChecked={rang === 0}
                      id={`parcours-accueil-${epreuve.slug}`}
                      name="epreuve-parcours-accueil"
                      type="radio"
                      value={epreuve.slug}
                    />
                    <label
                      className="socle-action socle-action--contour aa-parcours-accueil__libelle"
                      data-libelle={rang}
                      htmlFor={`parcours-accueil-${epreuve.slug}`}
                    >
                      {nomEpreuveTraduit(langue, epreuve.slug) ?? nomCourt(epreuve.nom)}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
            <style dangerouslySetInnerHTML={{ __html: reglesBascule(epreuves.length) }} />
            <FournisseurLibellesVue libelles={libellesVue(textes, langue)}>
              <div className="aa-parcours-accueil__panneaux">
                {epreuves.map((epreuve, rang) => (
                  <PanneauEpreuve
                    epreuve={epreuve}
                    key={epreuve.slug}
                    langue={langue}
                    presentation={presentations?.[epreuve.slug]}
                    rang={rang}
                    textes={textes}
                    version={version}
                  />
                ))}
              </div>
            </FournisseurLibellesVue>
          </>
        )}
        {sansLienDetail ? null : (
          <p className="aa-liens-vitrine">
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              {section.voirDetail}
            </Link>
          </p>
        )}
        {pied}
      </div>
    </section>
  );
}
