import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { PwaRegisterCoureur } from '@/components/pwa-register-coureur';
import { langueDePage, type PropsLangue } from '@/lib/alternates';
import { lireTelephoneAssistancePublic } from '@/lib/assistance-phone';

// Story 4.1 — layout de l'espace coureur : enregistrement du service worker
// e-dossard (scope /espace-coureur — jamais la vitrine ni les autres espaces).
// Pas de manifeste dédié : l'e-dossard vit dans le navigateur, le raccourci
// système (écran d'accueil) suffit à NFR-6.

export const metadata: Metadata = {
  title: 'Espace coureur',
};

export default async function EspaceCoureurLayout({
  children,
  params,
}: { children: ReactNode } & Partial<PropsLangue>) {
  const langue = await langueDePage(params);
  const assistancePhone = await lireTelephoneAssistancePublic();
  return (
    <>
      <PwaRegisterCoureur assistancePhone={assistancePhone} langue={langue} />
      {children}
    </>
  );
}
