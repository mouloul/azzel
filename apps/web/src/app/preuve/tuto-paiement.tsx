import type { ComptesPaiement } from '@/modules/inscriptions/store';

type TutoPaiementProps = {
  comptes: ComptesPaiement | null;
  montantDa: number | null;
};

/* Maquette d’écran purement décorative : tout ce qu’elle montre est déjà dit
   dans le texte de l’étape, d’où l’aria-hidden. Ce n’est pas une capture de
   BaridiMob (l’application change sans prévenir), seulement un repère visuel. */
export function TutoPaiement({ comptes, montantDa }: TutoPaiementProps) {
  const rip = comptes?.baridimob ?? null;
  const ccp = comptes?.ccp ?? null;
  const titulaire = comptes?.titulaireBaridimob ?? comptes?.titulaireCcp ?? null;
  const montant = montantDa !== null ? `${montantDa} DA` : null;

  return (
    <section className="tuto-paiement" aria-labelledby="titre-tuto">
      <p className="tuto-paiement__surtitre">Comment payer</p>
      <h2 id="titre-tuto" className="tuto-paiement__titre">
        Le paiement pas à pas
      </h2>
      <p className="tuto-paiement__intro">
        Deux façons de régler : depuis l’application BaridiMob, ou au guichet d’un bureau de
        poste. Déroule celle qui te concerne.
      </p>

      <details className="tuto-canal">
        <summary className="tuto-canal__titre">Payer avec BaridiMob (virement compte à compte)</summary>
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
              alt="Infographie : payer avec BaridiMob en 9 étapes, détaillées ci-dessous."
            />
          </picture>
          <a
            className="btn-lien tuto-infographie__agrandir"
            href="/charte/tuto/tuto-baridimob.svg"
            target="_blank"
            rel="noopener"
          >
            Ouvrir l’image en grand
          </a>

          {rip !== null || titulaire !== null || montant !== null ? (
            <div className="tuto-a-saisir">
              <p className="tuto-a-saisir__titre">À saisir dans BaridiMob</p>
              <dl>
              {rip !== null ? (
                <div>
                  <dt>RIP du bénéficiaire (étape 4)</dt>
                  <dd className="tuto-a-saisir__valeur">{rip}</dd>
                </div>
              ) : null}
              {titulaire !== null ? (
                <div>
                  <dt>Titulaire à vérifier (étape 5)</dt>
                  <dd className="tuto-a-saisir__valeur">{titulaire}</dd>
                </div>
              ) : null}
              {montant !== null ? (
                <div>
                  <dt>Montant exact (étape 6)</dt>
                  <dd className="tuto-a-saisir__valeur">{montant}</dd>
                </div>
              ) : null}
              </dl>
            </div>
          ) : null}

          <ol className="visually-hidden">
            <li>Ouvre l’application BaridiMob et connecte-toi à ton compte.</li>
            <li>Va dans la rubrique « Virements ».</li>
            <li>Choisis « Virement vers un compte CCP ».</li>
            <li>Saisis le numéro de compte CCP (RIP) du bénéficiaire.</li>
            <li>Vérifie les coordonnées du bénéficiaire avant de continuer.</li>
            <li>Saisis le montant exact des frais d’inscription.</li>
            <li>Vérifie une dernière fois le bénéficiaire et le montant.</li>
            <li>Confirme le virement avec ton code de sécurité.</li>
            <li>
              Une fois le virement effectué, télécharge le justificatif : c’est lui que tu
              déposeras ci-dessous.
            </li>
          </ol>
        </div>
      </details>

      <details className="tuto-canal">
        <summary className="tuto-canal__titre">Verser au guichet d’un bureau de poste (virement CCP)</summary>
        <ol className="tuto-etapes" role="list">
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Présente-toi dans un bureau de poste avec ta pièce d’identité.
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">Demande un bordereau de versement sur compte CCP.</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Reporte le numéro de compte CCP du bénéficiaire et le nom du titulaire.
              {ccp !== null ? (
                <span className="tuto-etape__donnee">{`Compte CCP : ${ccp}`}</span>
              ) : null}
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Inscris le montant exact des frais d’inscription.
              {montant !== null ? (
                <span className="tuto-etape__donnee">{`Montant : ${montant}`}</span>
              ) : null}
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Indique tes nom et prénom comme versant : le reçu doit pouvoir être rattaché à ton
              inscription.
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">Remets le bordereau et le montant au guichetier.</p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Récupère le reçu tamponné : il porte le numéro de l’opération.
            </p>
          </li>
          <li className="tuto-etape">
            <p className="tuto-etape__texte">
              Photographie le reçu entier, bien à plat et lisible : c’est cette photo que tu
              déposeras ci-dessous.
            </p>
          </li>
        </ol>
      </details>
    </section>
  );
}
