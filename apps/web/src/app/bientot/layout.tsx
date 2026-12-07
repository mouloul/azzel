import type { ReactNode } from 'react';

import { CoquilleSite, metadataRacine } from '@/components/coquille-site';

export const metadata = metadataRacine;

/**
 * Racine de la page de garde du portail d'ouverture. Depuis l'épopée 13, il
 * n'y a plus de layout racine commun (`app/layout.tsx`) : chaque zone porte le
 * sien (`[lang]`, `admin`, `volontaires`). `/bientot` est servie telle quelle
 * par le proxy, hors préfixe de langue (`SEGMENTS_SANS_LANGUE`) : elle reste
 * en français, comme avant la fusion.
 */
export default function BientotLayout({ children }: { children: ReactNode }) {
  return <CoquilleSite langue="fr">{children}</CoquilleSite>;
}
