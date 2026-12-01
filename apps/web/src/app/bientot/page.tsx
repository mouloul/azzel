import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { libelleOuverture } from '@/lib/delai-ouverture';
import { lireOuverture, OUVERTURE_ENV } from '@/lib/portail-ouverture';

import './bientot.css';
import { CompteARebours } from './compte-a-rebours';

export const dynamic = 'force-dynamic';

/** `noindex` sur cette page seule : le site réel reste indexable après l'ouverture. */
export const metadata: Metadata = {
  title: 'Ouverture prochaine',
  robots: { index: false, follow: false },
};

/**
 * Page de garde, servie par le portail d'ouverture (`proxy.ts`) pour toute
 * page tant que `AZZEL_OUVERTURE` est dans le futur — l'URL du visiteur ne
 * change pas. Rendu serveur complet : la date reste lisible sans JavaScript.
 */
export default function BientotPage() {
  const maintenant = new Date();
  const ouverture = lireOuverture(process.env[OUVERTURE_ENV]);

  // Sans portail (variable absente) ou après l'heure dite : rien à garder.
  if (ouverture.etat === 'absente' || (ouverture.etat === 'valide' && maintenant >= ouverture.date)) {
    redirect('/');
  }

  return (
    <section className="page-garde" aria-labelledby="titre-garde">
      <div className="page-garde__carte">
        <span className="page-garde__logo" aria-hidden="true" />
        <h1 className="page-garde__titre" id="titre-garde">
          Week-end Sportif Aït Aïssi
        </h1>
        {ouverture.etat === 'valide' ? (
          <>
            <CompteARebours
              cibleIso={ouverture.date.toISOString()}
              serveurIso={maintenant.toISOString()}
            />
            <p className="page-garde__date">
              Ouverture le{' '}
              <time dateTime={ouverture.date.toISOString()}>{libelleOuverture(ouverture.date)}</time>
            </p>
          </>
        ) : (
          <p className="page-garde__date">Ouverture prochainement.</p>
        )}
      </div>
    </section>
  );
}
