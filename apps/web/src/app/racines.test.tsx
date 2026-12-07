import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isValidElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CoquilleSite } from '@/components/coquille-site';

// Story 13.1 — plusieurs root layouts : `[lang]`, `admin` et `volontaires`
// rendent chacun leur <html> via CoquilleSite. Matrice de la spec : langue
// inactive → 404, zone d'exploitation préfixée → 404 (aucune route).

const requireRolePage = vi.fn();
vi.mock('@/modules/iam/session', () => ({
  requireRolePage: (...args: unknown[]) => requireRolePage(...args),
}));

// Hors routeur, usePathname() vaut null (AdminNav le lit) ; notFound reste le vrai.
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/admin/dossiers',
}));

import { dictionnaire } from '@azzel/shared';

import LangLayout from './[lang]/layout';
import AdminLayout from './admin/layout';

const APP_DIR = fileURLToPath(new URL('./', import.meta.url));

async function rendreLang(lang: string) {
  return LangLayout({ children: <p>contenu</p>, params: Promise.resolve({ lang }) });
}

/** Erreur levée par `notFound()` (digest Next « …;404 »). */
function estNotFound(erreur: unknown): boolean {
  const digest = (erreur as { digest?: unknown })?.digest;
  return typeof digest === 'string' && digest.endsWith(';404');
}

describe('racine [lang] — langues actives', () => {
  const avant = process.env.AZZEL_LANGUES_ACTIVES;
  afterEach(() => {
    if (avant === undefined) delete process.env.AZZEL_LANGUES_ACTIVES;
    else process.env.AZZEL_LANGUES_ACTIVES = avant;
  });

  it('variable absente : /ar et /en sont des 404, fr est servi sans sélecteur', async () => {
    delete process.env.AZZEL_LANGUES_ACTIVES;
    await expect(rendreLang('ar')).rejects.toSatisfy(estNotFound);
    await expect(rendreLang('en')).rejects.toSatisfy(estNotFound);
    const fr = (await rendreLang('fr')) as ReactElement<{ langue: string; languesSelecteur: string[] }>;
    expect(fr.type).toBe(CoquilleSite);
    expect(fr.props.langue).toBe('fr');
    expect(fr.props.languesSelecteur).toEqual([]);
  });

  it('fr,ar : /ar servi en arabe avec sélecteur fr/ar, /en reste une 404', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar';
    const ar = (await rendreLang('ar')) as ReactElement<{ langue: string; languesSelecteur: string[] }>;
    expect(isValidElement(ar)).toBe(true);
    expect(ar.props.langue).toBe('ar');
    expect(ar.props.languesSelecteur).toEqual(['fr', 'ar']);
    await expect(rendreLang('en')).rejects.toSatisfy(estNotFound);
  });

  it('fr,ar,en : /en servi en anglais, et en proposé dans le sélecteur', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar,en';
    const en = (await rendreLang('en')) as ReactElement<{ langue: string; languesSelecteur: string[] }>;
    expect(isValidElement(en)).toBe(true);
    expect(en.props.langue).toBe('en');
    expect(en.props.languesSelecteur).toEqual(['fr', 'ar', 'en']);
  });

  it('fr,en : /en servi, /ar reste une 404', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,en';
    const en = (await rendreLang('en')) as ReactElement<{ langue: string; languesSelecteur: string[] }>;
    expect(en.props.langue).toBe('en');
    expect(en.props.languesSelecteur).toEqual(['fr', 'en']);
    await expect(rendreLang('ar')).rejects.toSatisfy(estNotFound);
  });

  it('fr,ar,en,ta : /ta servi en amazigh, sélecteur à quatre langues ; absent de la liste : 404', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar,en,ta';
    const ta = (await rendreLang('ta')) as ReactElement<{ langue: string; languesSelecteur: string[] }>;
    expect(isValidElement(ta)).toBe(true);
    expect(ta.props.langue).toBe('ta');
    expect(ta.props.languesSelecteur).toEqual(['fr', 'ar', 'en', 'ta']);
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar,en';
    await expect(rendreLang('ta')).rejects.toSatisfy(estNotFound);
  });

  it('/ta rendu : <html lang="kab" dir="ltr"> (ta est le tamoul en BCP 47), textes amazighs', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar,en,ta';
    const html = renderToStaticMarkup(await rendreLang('ta'));
    expect(html).toMatch(/^<html lang="kab" dir="ltr"/);
    expect(html).not.toMatch(/^<html lang="ta"/);
    expect(html).toContain('<p>contenu</p>');
    expect(html).toContain(dictionnaire('ta').coquille.logoAria);
  });

  it('segment inconnu : 404', async () => {
    process.env.AZZEL_LANGUES_ACTIVES = 'fr,ar,en';
    await expect(rendreLang('xx')).rejects.toSatisfy(estNotFound);
  });
});

describe('racine admin — toujours en français, avec <html>', () => {
  it.each(['ok', 'db-unavailable'])('garde « %s » : document complet lang="fr"', async (status) => {
    requireRolePage.mockResolvedValue({ status });
    const html = renderToStaticMarkup(await AdminLayout({ children: <p>admin</p> }));
    expect(html).toMatch(/^<html lang="fr" dir="ltr"/);
    expect(html).toContain('<p>admin</p>');
    expect(html).not.toContain('selecteur-langue');
  });
});

describe('arborescence des racines', () => {
  it('plus de layout racine unique', () => {
    expect(existsSync(`${APP_DIR}layout.tsx`)).toBe(false);
  });

  it.each(['admin', 'volontaires', 'api'])(
    'aucune route %s sous [lang] : /ar/%s est une 404',
    (zone) => {
      expect(existsSync(`${APP_DIR}[lang]/${zone}`)).toBe(false);
    },
  );
});
