import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AdminHeaderLink } from '@/components/admin-header-link';
import { MonTrail } from '@/components/mon-trail';
import { NavVitrine } from '@/components/nav-vitrine';
import { StatsUmami } from '@/components/stats-umami';
import { ThemeToggle } from '@/components/theme-toggle';
import { JsonLd, jsonLdSite } from '@/lib/json-ld';
import { NOM_SITE, partage, SITE_URL } from '@/lib/seo';
import { buildThemeInitScript } from '@/lib/theme';
import './globals.css';
import './socle.css';
import './tokens-synchronises.css';

const DESCRIPTION =
  'Inscriptions, e-dossard et gestion de course pour le Trail d’Aït Aïssi et le Week-end Sportif Aït Aïssi — Sport, Santé et Citoyenneté, au village d’Aït Aïssi (Yakouren).';

// Aperçu de partage par défaut, sans URL canonique : chaque page publique
// déclare la sienne (lib/seo), les autres n'en ont pas.
const { openGraph, twitter } = partage({ titre: NOM_SITE, description: DESCRIPTION, chemin: '/' });

export const metadata: Metadata = {
  // Base des URL absolues (og:image, canonique) : le domaine de prod.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${NOM_SITE} — Week-end Sportif Aït Aïssi`,
    template: '%s — Week-end Sportif Aït Aïssi',
  },
  description: DESCRIPTION,
  openGraph: { ...openGraph, url: undefined },
  twitter,
};

const themeInitScript = buildThemeInitScript();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" data-theme="light" suppressHydrationWarning>
      <body>
        {/* Préchargements du chemin critique : Barlow 800 (titre du hero, LCP)
            et Inter 400 (texte courant). Barlow Condensed 700 (libellés de
            boutons, rail, nav) n'est pas préchargé : son @font-face reste dans
            tokens-synchronises.css avec font-display swap, et le repli
            métriquement calibré « Barlow Condensed Fallback » (ascent/descent
            overrides + size-adjust) garantit des hauteurs de ligne identiques —
            mesure CDP : aucun déplacement vertical, seules les pilules et la nav
            se recalent horizontalement (CLS ≈ 0,002, seuil 0,1). Spec 9.6 : ce
            retrait n'enlève AUCUN octet de la page (la police reste servie via
            @font-face) — il sort la police du décompte du chemin critique du
            script de budget et débloque le premier rendu, qui n'attend plus ce
            fichier. */}
        <link
          rel="preload"
          href="/charte/fonts/barlow-condensed-latin-800-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/charte/fonts/inter-latin-400-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <header className="site-header">
          <div className="site-header__inner">
            <Link
              className="brand-logo"
              href="/"
              aria-label="Week-end Sportif Aït Aïssi — Accueil"
            >
              <span className="header-logo" aria-hidden="true" />
            </Link>
            {/* Navigation vitrine dans l'en-tête à partir de 960 px (sous ce
                seuil, le pied de page porte les mêmes liens). */}
            <NavVitrine className="header-nav" label="La course" />
            <div className="header-actions">
              <AdminHeaderLink />
              <ThemeToggle />
            </div>
          </div>
        </header>
        {/* Onglet « Mon trail » (bord droit) : session lue côté client, à
            l'ouverture de l'encart seulement — le layout reste statique. */}
        {/* Organisation et site (schema.org) : toutes les pages, garde comprise. */}
        <JsonLd donnees={jsonLdSite()} />
        <MonTrail />
        <main id="contenu">{children}</main>
        <footer className="site-footer">
          <div className="site-footer__inner">
            {/* Mêmes liens texte sobres que l'en-tête (stories 2.4, 2.5, 7.2) :
                le trailer et le retour en images restent hors du budget de
                premier chargement de l'accueil. */}
            <NavVitrine className="footer-nav" label="Le week-end sportif" />
            <p className="meta">Plateforme Azzel</p>
          </div>
        </footer>
        {/* Mesure d'audience Umami : sans cookie ni donnée personnelle, donc
            aucun bandeau de consentement. Inerte sans configuration. */}
        <StatsUmami />
      </body>
    </html>
  );
}
