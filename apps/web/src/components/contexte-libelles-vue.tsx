'use client';

import { createContext, useContext, type ReactNode } from 'react';

import type { LibellesVue } from '@/components/vue-parcours';

/**
 * Libellés de la vue du parcours, fournis UNE fois pour toute la section.
 *
 * La section affiche une vue par épreuve : en props, les libellés auraient été
 * sérialisés dans la charge RSC pour chacune (et à nouveau dans la requête RSC
 * de prélecture). Le fournisseur les envoie une seule fois ; la vue les lit.
 */
const ContexteLibellesVue = createContext<LibellesVue | null>(null);

export function FournisseurLibellesVue({
  libelles,
  children,
}: {
  libelles: LibellesVue;
  children: ReactNode;
}) {
  return <ContexteLibellesVue.Provider value={libelles}>{children}</ContexteLibellesVue.Provider>;
}

/** Libellés du fournisseur le plus proche ; `null` hors fournisseur. */
export function useLibellesVue(): LibellesVue | null {
  return useContext(ContexteLibellesVue);
}
