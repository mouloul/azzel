import { configStats } from '@/lib/stats';

/**
 * Script de mesure d'audience Umami. Composant serveur : la configuration est
 * lue à chaque rendu côté serveur, sans variable `NEXT_PUBLIC_`. Sans
 * configuration valide, il ne rend rien du tout.
 * Balise simple plutôt que `next/script` : elle reste dans le flux du layout.
 */
export function StatsUmami() {
  const config = configStats();
  if (config === undefined) return null;
  return (
    <script
      defer
      src={config.scriptUrl}
      data-website-id={config.siteId}
      data-domains={config.domaines}
    />
  );
}
