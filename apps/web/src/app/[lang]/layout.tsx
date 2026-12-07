import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { LANGUES, estLangue } from '@azzel/shared';

import { CoquilleSite, metadataRacineLangue } from '@/components/coquille-site';
import { languesServies } from '@/lib/alternates';

/** Seules les langues connues existent ; tout autre segment est une 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

/** Metadata racine par langue (gabarit de titre, description, siteName) ; langue inconnue : français (la 404 est rendue par le layout). */
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return metadataRacineLangue(estLangue(lang) ? lang : 'fr');
}

/**
 * Racine des pages publiques et coureur. La langue vient de l'URL (`params`),
 * jamais de `headers()` ni de `cookies()` : le layout reste statique et
 * l'accueil en ISR. Une langue inactive (`AZZEL_LANGUES_ACTIVES`) renvoie 404.
 */
export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const actives = languesServies();
  if (!estLangue(lang) || !actives.includes(lang)) {
    notFound();
  }
  return (
    <CoquilleSite langue={lang} languesSelecteur={actives.length > 1 ? actives : []}>
      {children}
    </CoquilleSite>
  );
}
