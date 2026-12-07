import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  baliseLang,
  cheminLocalise,
  dictionnaire,
  directionDe,
  type Langue,
} from '@azzel/shared';

import '@/app/globals.css';
import '@/app/socle.css';
import '@/app/tokens-synchronises.css';
import { AdminHeaderLink } from '@/components/admin-header-link';
import { MonTrail } from '@/components/mon-trail';
import { MenuVitrine } from '@/components/menu-vitrine';
import { NavVitrine } from '@/components/nav-vitrine';
import { SelecteurLangue } from '@/components/selecteur-langue';
import { StatsUmami } from '@/components/stats-umami';
import { ThemeToggle } from '@/components/theme-toggle';
import { JsonLd, jsonLdSite } from '@/lib/json-ld';
import { nomSite, partage, SITE_URL } from '@/lib/seo';
import { buildThemeInitScript } from '@/lib/theme';
import { CONNEXION_PATH } from '@/modules/iam/constants';

/**
 * Métadonnées racine communes aux trois racines de l'application (`[lang]`,
 * `admin`, `volontaires`) : chacune rend son propre `<html>` via
 * `CoquilleSite` et réexporte ces valeurs.
 */
// Aperçu de partage par défaut, sans URL canonique : chaque page publique
// déclare la sienne (lib/seo), les autres n'en ont pas.
export function metadataRacineLangue(langue: Langue): Metadata {
  const { nomEvenement, descriptionSite } = dictionnaire(langue).coquille;
  const { openGraph, twitter } = partage({ titre: nomSite(langue), description: descriptionSite, chemin: '/', langue });
  return {
    // Base des URL absolues (og:image, canonique) : le domaine de prod.
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${nomSite(langue)} — ${nomEvenement}`,
      template: `%s — ${nomEvenement}`,
    },
    description: descriptionSite,
    openGraph: { ...openGraph, url: undefined },
    twitter,
  };
}

/** Français : admin, volontaires et bientôt (la vitrine `[lang]` passe par `metadataRacineLangue`). */
export const metadataRacine: Metadata = metadataRacineLangue('fr');

const themeInitScript = buildThemeInitScript();

const POLICE_INTER_400 = '/charte/fonts/inter-latin-400-normal.woff2';

/** Polices du chemin critique à précharger, selon la langue de la page. */
export function policesPrechargees(langue: Langue): readonly string[] {
  return langue === 'ar'
    ? ['/charte/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', POLICE_INTER_400]
    : ['/charte/fonts/barlow-condensed-latin-800-normal.woff2', POLICE_INTER_400];
}

/**
 * Coquille du site : `<html>` (langue et direction rendues côté serveur, sans
 * jamais lire `headers()` ni `cookies()` — le layout reste statique, l'accueil
 * reste en ISR), polices, thème, en-tête, pied de page.
 *
 * `languesSelecteur` : langues proposées dans l'en-tête ; vide = pas de
 * sélecteur (admin, volontaires, site monolingue).
 */
export function CoquilleSite({
  langue,
  languesSelecteur = [],
  children,
}: {
  langue: Langue;
  languesSelecteur?: readonly Langue[];
  children: ReactNode;
}) {
  const textes = dictionnaire(langue);
  const prechargements = policesPrechargees(langue);
  return (
    <html lang={baliseLang(langue)} dir={directionDe(langue)} data-theme="light" suppressHydrationWarning>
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
        {/* Sous /ar (story 13.2) : Barlow n'est pas chargée, le titre est en
            Plex Arabic. On précharge Plex Arabic 400 et Inter 400 (chiffres et
            latin) au lieu de Barlow 800. */}
        {prechargements.map((href) => (
          <link
            key={href}
            rel="preload"
            href={href}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <a className="skip-link" href="#contenu">
          {textes.coquille.lienEvitement}
        </a>
        <header className="site-header">
          <div className="site-header__inner">
            <Link
              className="brand-logo"
              href={cheminLocalise(langue, '/')}
              aria-label={textes.coquille.logoAria}
            >
              <span className="header-logo" aria-hidden="true" />
            </Link>
            {/* Navigation vitrine en ligne à partir de 960 px ; sous ce seuil,
                le menu hamburger (MenuVitrine) porte les mêmes liens. */}
            <NavVitrine
              className="header-nav"
              label={textes.coquille.navigationEntete}
              langue={langue}
              libelles={textes.coquille.liens}
            />
            <div className="header-actions">
              <AdminHeaderLink libelle={textes.chrome.administration} />
              {languesSelecteur.length > 0 ? (
                <SelecteurLangue
                  langue={langue}
                  langues={languesSelecteur}
                  libelle={textes.selecteur.aria}
                />
              ) : null}
              <ThemeToggle libelles={textes.chrome.theme} />
              <MenuVitrine
                langue={langue}
                label={textes.coquille.navigationEntete}
                libelles={{ menuOuvrir: textes.coquille.menuOuvrir, menuFermer: textes.coquille.menuFermer }}
                liens={textes.coquille.liens}
              />
            </div>
          </div>
        </header>
        {/* Onglet « Mon trail » (bord droit) : session lue côté client, à
            l'ouverture de l'encart seulement — le layout reste statique. */}
        {/* Organisation et site (schema.org) : toutes les pages, garde comprise. */}
        <JsonLd donnees={jsonLdSite(langue)} />
        <MonTrail
          libelles={textes.chrome.monTrail}
          liens={{
            connexion: cheminLocalise(langue, CONNEXION_PATH),
            inscription: cheminLocalise(langue, `${CONNEXION_PATH}?parcours=inscription`),
          }}
        />
        <main id="contenu">{children}</main>
        <footer className="site-footer">
          <div className="site-footer__inner">
            {/* Mêmes liens texte sobres que l'en-tête (stories 2.4, 2.5, 7.2) :
                le trailer et le retour en images restent hors du budget de
                premier chargement de l'accueil. */}
            <NavVitrine
              className="footer-nav"
              label={textes.coquille.navigationPied}
              langue={langue}
              libelles={textes.coquille.liens}
            />
            <p className="meta">{textes.coquille.mentionPied}</p>
          </div>
        </footer>
        {/* Mesure d'audience Umami : sans cookie ni donnée personnelle, donc
            aucun bandeau de consentement. Inerte sans configuration. */}
        <StatsUmami />
      </body>
    </html>
  );
}
