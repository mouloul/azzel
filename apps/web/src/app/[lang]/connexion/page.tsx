import { dictionnaire } from '@azzel/shared';

import { lireTelephoneAssistancePublic } from '@/lib/assistance-phone';
import { textesAssistance } from '@/lib/assistance-textes';

import { ConnexionForm } from './connexion-form';
import { lireParcours, type SearchParams } from './parcours';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

// Page de connexion UNIQUE, tous rôles (code par email, story 1.2) : le rôle
// est lu sur le compte et décide de l'espace d'atterrissage. Rendue à la
// requête : le numéro d'assistance (réglage d'administration, sinon
// ASSISTANCE_PHONE) est lu côté serveur.
export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: PropsLangue) {
  return metadonneesDePage(params, '/connexion');
}

export default async function ConnexionPage({
  params,
  searchParams,
}: {
  params?: PropsLangue['params'];
  searchParams?: Promise<SearchParams>;
} = {}) {
  const langue = await langueDePage(params);
  const assistancePhone = await lireTelephoneAssistancePublic();
  const parcours = lireParcours(searchParams ? await searchParams : undefined);
  const textes = dictionnaire(langue);
  // `key` : passer d'un parcours à l'autre en navigation client repart de
  // l'étape email (ni étape code ni adresse conservées).
  return (
    <ConnexionForm
      key={parcours}
      assistancePhone={assistancePhone}
      textes={{
        connexion: textes.connexion,
        erreurs: { iam: textes.erreurs.iam },
        assistance: textesAssistance(langue),
      }}
      parcours={parcours}
      langue={langue}
    />
  );
}
