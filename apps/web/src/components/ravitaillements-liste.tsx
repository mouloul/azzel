import type { CSSProperties } from 'react';

import { dictionnaire, formaterNombre, interpoler, type Langue } from '@azzel/shared';

import { Crete } from '@/components/frise';
import {
  type EpreuveRavitaillements,
  ravitaillementsConseils,
  ravitaillementsEpreuves,
} from '@/components/ravitaillements-parcours';

const NBSP = ' ';

type Textes = ReturnType<typeof dictionnaire>;

/** Formats de la liste : chiffres de la langue de la page, unités traduites. */
function formats(langue: Langue, textes: Textes) {
  const nombre = (valeur: number) =>
    formaterNombre(langue, valeur, { maximumFractionDigits: 1 });
  return {
    nombre,
    entier: (valeur: number) => formaterNombre(langue, valeur),
    km: (valeur: number) => `${nombre(valeur)}${NBSP}${textes.unites.km}`,
  };
}

/** Plus long tronçon sans ravitaillement, arrivée comprise. */
export function plusLongEcartKm(bornes: readonly number[], distanceKm: number): number {
  const jalons = [0, ...bornes, distanceKm];
  return Math.max(...jalons.slice(1).map((borne, i) => borne - (jalons[i] ?? 0)));
}

/** Ligne de course d'une épreuve : ses postes placés à leur kilomètre. */
function LigneEpreuve({
  epreuve,
  langue,
  textes,
}: {
  epreuve: EpreuveRavitaillements;
  langue: Langue;
  textes: Textes;
}) {
  const { ravitaillements: libelles, parcours } = textes;
  const { km, nombre } = formats(langue, textes);
  const bornes = epreuve.points.map((point) => point.kilometre);
  return (
    <div className="aa-ravitos__ligne">
      <dl className="aa-ravitos__stats">
        <div className="aa-ravitos__stat">
          <dt>{libelles.stats.points}</dt>
          <dd>{bornes.length}</dd>
        </div>
        <div className="aa-ravitos__stat">
          <dt>{libelles.stats.plusLongTroncon}</dt>
          <dd>{km(plusLongEcartKm(bornes, epreuve.distanceKm))}</dd>
        </div>
        <div className="aa-ravitos__stat">
          <dt>{libelles.stats.distance}</dt>
          <dd>{km(epreuve.distanceKm)}</dd>
        </div>
      </dl>
      <ol
        className="aa-ravitos__piste"
        dir="ltr"
        aria-label={interpoler(libelles.ariaPiste, { nom: epreuve.nom })}
      >
        <li
          className="aa-ravitos__borne aa-ravitos__borne--depart"
          style={{ '--pos': '0%' } as CSSProperties}
        >
          <span className="aa-ravitos__borne-km">{parcours.points.depart}</span>
        </li>
        {bornes.map((borne) => (
          <li
            className="aa-ravitos__borne"
            key={borne}
            style={{ '--pos': `${(borne / epreuve.distanceKm) * 100}%` } as CSSProperties}
          >
            <span className="aa-ravitos__borne-km">
              {interpoler(libelles.kmBorne, { valeur: nombre(borne) })}
            </span>
          </li>
        ))}
        <li
          className="aa-ravitos__borne aa-ravitos__borne--arrivee"
          style={{ '--pos': '100%' } as CSSProperties}
        >
          <span className="aa-ravitos__borne-km">{parcours.points.arrivee}</span>
        </li>
      </ol>
    </div>
  );
}

/** Fiches des postes d'une épreuve, précédées de sa ligne de course. */
function PostesEpreuve({
  epreuve,
  langue,
  textes,
}: {
  epreuve: EpreuveRavitaillements;
  langue: Langue;
  textes: Textes;
}) {
  const { ravitaillements: libelles, unites } = textes;
  const { entier, nombre } = formats(langue, textes);
  const idTitre = `titre-ravitos-${epreuve.slug}`;
  return (
    <section className="aa-ravitos__epreuve" aria-labelledby={idTitre}>
      <h3 className="aa-ravitos__epreuve-titre" id={idTitre}>
        {epreuve.nom}
      </h3>
      <LigneEpreuve epreuve={epreuve} langue={langue} textes={textes} />
      <ol className="aa-ravitos__liste">
        {epreuve.points.map((point) => (
          <li className="socle-carte aa-ravito" key={point.id}>
            <header className="aa-ravito__tete">
              <p className="aa-ravito__surtitre">
                <span className="aa-chip aa-chip--phare">{interpoler(libelles.kmBorne, { valeur: nombre(point.kilometre) })}</span>
              </p>
              <h4 className="aa-ravito__titre">{point.nom}</h4>
              <dl className="aa-ravito__stats">
                <div>
                  <dt>{libelles.altitude}</dt>
                  <dd>{`${entier(point.altitudeM)} ${unites.m}`}</dd>
                </div>
                <div>
                  <dt>{libelles.dplus}</dt>
                  <dd>{`+${entier(point.dplusDepuisPrecedentM)} ${unites.m}`}</dd>
                </div>
              </dl>
            </header>
            <p className="aa-ravito__texte">{point.detail}</p>
            <section className="aa-ravito__rubrique">
              <h5 className="aa-ravito__rubrique-titre">{libelles.menu}</h5>
              <ul className="aa-ravito__services">
                {point.services.map((service) => (
                  <li className="socle-chip" key={service}>
                    {service}
                  </li>
                ))}
              </ul>
            </section>
            <section className="aa-ravito__rubrique aa-ravito__rubrique--conseil">
              <h5 className="aa-ravito__rubrique-titre">{libelles.conseil}</h5>
              <p className="aa-ravito__texte">{point.conseil}</p>
            </section>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * Pied de /parcours : les points de ravitaillement. Mêmes codes que la fiche
 * épreuve — bandeau forêt pour la ligne de course (tokens du lecteur de
 * parcours), cartes socle, rubriques en capitales accent.
 *
 * Retour comité 2027 : un bloc par épreuve (ligne de course puis fiches),
 * chacune avec SES postes à SON kilométrage. Tous les chiffres viennent de
 * `parcours.json` (voir ravitaillements-parcours).
 */
export function RavitaillementsListe({ langue }: { langue: Langue }) {
  const textes = dictionnaire(langue);
  const { ravitaillements: libelles } = textes;
  const epreuves = ravitaillementsEpreuves(langue);
  // Sans relevé publié, la section n'a aucun chiffre à montrer : elle s'efface
  // plutôt que d'afficher une ligne de course vide.
  if (epreuves.length === 0) {
    return null;
  }
  return (
    <section className="aa-ravitos" aria-labelledby="titre-ravitaillements">
      <p className="aa-eyebrow">{libelles.surtitre}</p>
      <h2 className="aa-h2" id="titre-ravitaillements">
        {libelles.titre}
      </h2>
      <Crete />
      <p className="aa-lead">{libelles.intro}</p>

      {epreuves.map((epreuve) => (
        <PostesEpreuve epreuve={epreuve} key={epreuve.slug} langue={langue} textes={textes} />
      ))}

      <section className="socle-carte aa-ravitos__sante" aria-labelledby="titre-ravitos-sante">
        <h3 className="aa-ravito__rubrique-titre" id="titre-ravitos-sante">
          {libelles.sante}
        </h3>
        <ul className="aa-ravitos__conseils">
          {ravitaillementsConseils(langue).map((conseil) => (
            <li key={conseil}>{conseil}</li>
          ))}
        </ul>
      </section>
      <p className="aa-note">{libelles.note}</p>
    </section>
  );
}
