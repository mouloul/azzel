import { LANGUE_PAR_DEFAUT, dictionnaire, interpoler, type Langue } from '@azzel/shared';

import { ModeleAvecValeur } from '@/components/valeur-ltr';
import { attributsContenuBase } from '@/lib/contenu-base';
import type { ComptesPaiement } from '@/modules/inscriptions/store';

type TutoPaiementProps = {
  comptes: ComptesPaiement | null;
  montantDa: number | null;
  /** Langue de la page ; sans elle, le français d'avant. */
  langue?: Langue;
};

/* Maquette d’écran purement décorative : tout ce qu’elle montre est déjà dit
   dans le texte de l’étape, d’où l’aria-hidden. Ce n’est pas une capture de
   BaridiMob (l’application change sans prévenir), seulement un repère visuel. */
export function TutoPaiement({ comptes, montantDa, langue = LANGUE_PAR_DEFAUT }: TutoPaiementProps) {
  const t = dictionnaire(langue).preuve.tuto;
  const dirLatin = langue === LANGUE_PAR_DEFAUT ? undefined : 'ltr';
  const rip = comptes?.baridimob ?? null;
  const ccp = comptes?.ccp ?? null;
  const titulaire = comptes?.titulaireBaridimob ?? comptes?.titulaireCcp ?? null;
  const montant = montantDa !== null ? interpoler(t.montant, { montant: montantDa }) : null;

  return (
    <section className="tuto-paiement" aria-labelledby="titre-tuto">
      <p className="tuto-paiement__surtitre">{t.surtitre}</p>
      <h2 id="titre-tuto" className="tuto-paiement__titre">
        {t.titre}
      </h2>
      <p className="tuto-paiement__intro">{t.intro}</p>

      <details className="tuto-canal">
        <summary className="tuto-canal__titre">{t.baridimob.titre}</summary>
        <div className="tuto-canal__corps">
          {/* Deux compositions de la même infographie : sous 640 px, une étape
              par ligne pour que les légendes restent lisibles au téléphone. */}
          <picture>
            <source media="(max-width: 639px)" srcSet="/charte/tuto/tuto-baridimob-mobile.svg" />
            <img
              className="tuto-infographie"
              src="/charte/tuto/tuto-baridimob.svg"
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              alt={t.baridimob.infographie}
            />
          </picture>
          <a
            className="btn-lien tuto-infographie__agrandir"
            href="/charte/tuto/tuto-baridimob.svg"
            target="_blank"
            rel="noopener"
          >
            {t.baridimob.agrandir}
          </a>

          {rip !== null || titulaire !== null || montant !== null ? (
            <div className="tuto-a-saisir">
              <p className="tuto-a-saisir__titre">{t.baridimob.aSaisir}</p>
              <dl>
              {rip !== null ? (
                <div>
                  <dt>{t.baridimob.rip}</dt>
                  <dd className="tuto-a-saisir__valeur" dir={dirLatin}>
                    {rip}
                  </dd>
                </div>
              ) : null}
              {titulaire !== null ? (
                <div>
                  <dt>{t.baridimob.titulaire}</dt>
                  <dd className="tuto-a-saisir__valeur" {...attributsContenuBase(langue)}>
                    {titulaire}
                  </dd>
                </div>
              ) : null}
              {montant !== null ? (
                <div>
                  <dt>{t.baridimob.montantExact}</dt>
                  <dd className="tuto-a-saisir__valeur" dir={dirLatin}>
                    {montant}
                  </dd>
                </div>
              ) : null}
              </dl>
            </div>
          ) : null}

          <ol className="visually-hidden">
            <li>{t.baridimob.e1}</li>
            <li>{t.baridimob.e2}</li>
            <li>{t.baridimob.e3}</li>
            <li>{t.baridimob.e4}</li>
            <li>{t.baridimob.e5}</li>
            <li>{t.baridimob.e6}</li>
            <li>{t.baridimob.e7}</li>
            <li>{t.baridimob.e8}</li>
            <li>{t.baridimob.e9}</li>
          </ol>
        </div>
      </details>

      <details className="tuto-canal">
        <summary className="tuto-canal__titre">{t.guichet.titre}</summary>
        <ol className="tuto-etapes" role="list">
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e1}</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e2}</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              {t.guichet.e3}
              {ccp !== null ? (
                <span className="tuto-etape__donnee">
                  <ModeleAvecValeur
                    modele={t.guichet.compte}
                    jeton="compte"
                    valeur={ccp}
                    langue={langue}
                  />
                </span>
              ) : null}
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              {t.guichet.e4}
              {montant !== null ? (
                <span className="tuto-etape__donnee">
                  {interpoler(t.guichet.montantDonnee, { montant })}
                </span>
              ) : null}
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e5}</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e6}</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e7}</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">{t.guichet.e8}</p>
          </li>
        </ol>
      </details>
    </section>
  );
}
