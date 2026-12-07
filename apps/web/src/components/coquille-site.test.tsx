import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { dictionnaire } from '@azzel/shared';

import { CoquilleSite } from './coquille-site';

/** Coquille française : le rendu historique du layout racine. */
function RootLayout({ children }: { children: ReactNode }) {
  return CoquilleSite({ langue: 'fr', children });
}

/** Navigation du pied de page seule (l'en-tête porte aussi une navigation ≥ 960 px). */
function navigationDuPied(html: string): string {
  const debut = html.indexOf('footer-nav');
  return html.slice(debut, html.indexOf('</nav>', debut));
}

describe('coquille du site (fr) — rendu statique, ex-layout racine', () => {
  // Recette du 04/11/2026 : bandeau égide retiré du layout. Le test devient sa
  // garde inverse — la mention ne doit plus reparaître sans décision explicite.
  it('plus de bandeau égide sur aucune page', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).not.toContain('class="egide"');
    expect(html).not.toContain('égide');
  });

  it('aucune frise ni crête décorative au niveau du layout (réservées aux seuils de la vitrine)', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).not.toContain('data-frise');
    expect(html).not.toContain('data-crete');
    expect(html).not.toContain('data-glyphe');
  });

  it('aucune mention « Tafsut » dans le layout', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html.toLowerCase()).not.toContain('tafsut');
  });

  it('pied de page : liens texte sobres vers /parcours et /region (story 2.4)', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).toContain('href="/parcours"');
    expect(html).toContain('href="/region"');
    expect(html.indexOf('footer-nav')).toBeGreaterThan(-1);
  });

  it('pied de page : lien texte « Retour en images » vers /retour-en-images (story 2.5)', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).toContain('href="/retour-en-images"');
    expect(html).toContain('Retour en images');
    // Même registre sobre que /parcours et /region : dans la même navigation.
    const nav = navigationDuPied(html);
    expect(nav).toContain('href="/parcours"');
    expect(nav).toContain('href="/retour-en-images"');
  });

  it('pied de page : lien texte « Résultats » vers /resultats (story 7.2)', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).toContain('href="/resultats"');
    expect(html).toContain('>Résultats</a>');
    // Même navigation sobre que /parcours et /region.
    const nav = navigationDuPied(html);
    expect(nav).toContain('href="/resultats"');
  });

  it('en-tête : navigation vitrine (Parcours, La région, Retour en images, Résultats)', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    const debut = html.indexOf('class="header-nav"');
    expect(debut).toBeGreaterThan(html.indexOf('class="site-header"'));
    const nav = html.slice(debut, html.indexOf('</nav>', debut));
    expect(nav).toContain('aria-label="La course"');
    for (const href of ['/parcours', '/region', '/retour-en-images', '/resultats']) {
      expect(nav).toContain(`href="${href}"`);
    }
  });

  it('onglet « Mon trail » monté, encart fermé, aucune lecture de session au rendu', () => {
    const html = renderToStaticMarkup(
      RootLayout({ children: <p>Contenu de page</p> }),
    );
    expect(html).toContain('class="mon-trail__onglet"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/<section[^>]*id="mon-trail-encart"[^>]*hidden=""/);
  });
});

describe('coquille du site — langue et direction (story 13.1)', () => {
  const enfant = <p>Contenu de page</p>;

  it('fr : lang="fr" dir="ltr", sans sélecteur de langue', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'fr', children: enfant }));
    expect(html).toMatch(/^<html lang="fr" dir="ltr"/);
    expect(html).not.toContain('selecteur-langue');
    expect(html).toContain('>Aller au contenu</a>');
    expect(html).toContain('aria-label="Week-end Sportif Aït Aïssi — Accueil"');
    expect(html).toContain('>Plateforme Azzel</p>');
    expect(html).toContain('aria-label="Week-end Sportif Aït Aïssi — Accueil" href="/"');
  });

  it('ar : lang="ar" dir="rtl", coquille en arabe, liens préfixés', () => {
    const html = renderToStaticMarkup(
      CoquilleSite({ langue: 'ar', languesSelecteur: ['fr', 'ar'], children: enfant }),
    );
    expect(html).toMatch(/^<html lang="ar" dir="rtl"/);
    expect(html).toContain('>انتقل إلى المحتوى</a>');
    expect(html).toContain(
      'aria-label="تظاهرة آيت عيسي الرياضية — الصفحة الرئيسية" href="/ar"',
    );
    expect(html).toContain('href="/ar/parcours"');
    expect(html).toContain('aria-label="السباق"');
    expect(html).toContain('aria-label="التظاهرة الرياضية"');
    expect(html).not.toContain('Aller au contenu');
  });

  it('en : lang="en" dir="ltr"', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'en', children: enfant }));
    expect(html).toMatch(/^<html lang="en" dir="ltr"/);
    expect(html).toContain('>Skip to content</a>');
  });

  it('sélecteur dans l’en-tête quand des langues sont proposées, avec la langue active marquée', () => {
    const html = renderToStaticMarkup(
      CoquilleSite({ langue: 'ar', languesSelecteur: ['fr', 'ar', 'en'], children: enfant }),
    );
    const entete = html.slice(html.indexOf('class="site-header"'), html.indexOf('</header>'));
    expect(entete).toContain('class="selecteur-langue"');
    expect(entete).toContain('aria-label="اللغة"');
    expect(entete).toMatch(
      /<a[^>]*aria-current="true"[^>]*><span class="selecteur-langue__nom">العربية<\/span>/,
    );
    expect(entete).toContain('>Français</span>');
    expect(entete).toContain('>English</span>');
  });
});

describe('coquille du site — préchargement des polices (story 13.2)', () => {
  const enfant = <p>Contenu de page</p>;
  const precharges = (html: string) =>
    [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g)].map((m) => m[1]);

  it('fr : Barlow 800 puis Inter 400, inchangé', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'fr', children: enfant }));
    expect(precharges(html)).toEqual([
      '/charte/fonts/barlow-condensed-latin-800-normal.woff2',
      '/charte/fonts/inter-latin-400-normal.woff2',
    ]);
  });

  it('en : inchangé par rapport au français', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'en', children: enfant }));
    expect(precharges(html)).toEqual([
      '/charte/fonts/barlow-condensed-latin-800-normal.woff2',
      '/charte/fonts/inter-latin-400-normal.woff2',
    ]);
  });

  it('ar : Plex Arabic 400 et Inter 400, aucune référence à Barlow', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'ar', children: enfant }));
    expect(precharges(html)).toEqual([
      '/charte/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2',
      '/charte/fonts/inter-latin-400-normal.woff2',
    ]);
    expect(html).not.toContain('barlow');
  });

  it('fr : aucune référence à Plex Arabic dans le HTML', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'fr', children: enfant }));
    expect(html).not.toContain('ibm-plex-sans-arabic');
  });
});

describe('coquille du site — chrome client traduit (story 13.3.1)', () => {
  const enfant = <p>Contenu de page</p>;
  const ANCIENS_LIBELLES_FR = [
    'Thème clair',
    'Thème sombre',
    'aria-label="Thème"',
    'Mon trail',
    'Fermer',
    'Me connecter',
    'M’inscrire',
    'Chargement',
    'Administration',
  ];

  /** En-tête + onglet « Mon trail » : tout le chrome, hors contenu de page et pied. */
  function chrome(html: string): string {
    return html.slice(html.indexOf('class="site-header"'), html.indexOf('<main'));
  }

  it('ar : aucun ancien libellé français dans l’en-tête, la bascule de thème et « Mon trail »', () => {
    const html = renderToStaticMarkup(
      CoquilleSite({ langue: 'ar', languesSelecteur: ['fr', 'ar'], children: enfant }),
    );
    const entete = chrome(html);
    for (const ancien of ANCIENS_LIBELLES_FR) {
      expect(entete, ancien).not.toContain(ancien);
    }
    const { chrome: textes } = dictionnaire('ar');
    expect(entete).toContain(`aria-label="${textes.theme.groupe}"`);
    expect(entete).toContain(`>${textes.theme.clair}</span>`);
    expect(entete).toContain(`>${textes.monTrail.onglet}</span>`);
    expect(entete).toContain(`>${textes.monTrail.titre}</h2>`);
    expect(entete).toContain(`>${textes.monTrail.fermer}</button>`);
  });

  it('ar : liens de « Mon trail » localisés, requête conservée', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'ar', children: enfant }));
    expect(html).toMatch(/<a[^>]*href="\/ar\/connexion"[^>]*>/);
    expect(html).toContain('href="/ar/connexion?parcours=inscription"');
    expect(html).not.toContain('href="/connexion');
  });

  it('fr : chrome identique à l’historique, liens non préfixés', () => {
    const html = renderToStaticMarkup(CoquilleSite({ langue: 'fr', children: enfant }));
    expect(html).toContain('aria-label="Thème"');
    expect(html).toContain('>Thème clair</span>');
    expect(html).toContain('>Mon trail</span>');
    expect(html).toContain('>Fermer</button>');
    expect(html).toMatch(/<a[^>]*href="\/connexion"[^>]*>Me connecter<\/a>/);
    expect(html).toMatch(
      /<a[^>]*href="\/connexion\?parcours=inscription"[^>]*>M’inscrire<\/a>/,
    );
  });
});
