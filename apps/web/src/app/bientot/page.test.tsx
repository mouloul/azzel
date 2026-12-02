import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./bientot.css', () => ({}));

import BientotPage, { dynamic, metadata } from './page';

const ENV_INITIAL = { ...process.env };

function rendu(): string {
  return renderToStaticMarkup(BientotPage());
}

describe('page de garde /bientot', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    process.env.AZZEL_OUVERTURE = '2026-12-15T07:00:00Z';
  });
  afterEach(() => {
    vi.useRealTimers();
    process.env = { ...ENV_INITIAL };
  });

  it('rendu serveur complet : marque, titre, compte à rebours, date lisible sans JS', () => {
    const html = rendu();
    expect(html).toContain('Trail d’Aït Aïssi');
    expect(html).not.toContain('Week-end Sportif');
    expect(html).toContain('page-garde__logo');
    // 13 j 21 h 00 min 00 s entre le 01/12 10:00Z et le 15/12 07:00Z.
    expect(html).toMatch(/>13<\/span><span class="page-garde__libelle">jours/);
    expect(html).toMatch(/>21<\/span><span class="page-garde__libelle">heures/);
    for (const libelle of ['jours', 'heures', 'minutes', 'secondes']) {
      expect(html).toContain(`>${libelle}</span>`);
    }
    expect(html).toContain('Ouverture le');
    expect(html).toContain('mardi 15 décembre 2026 à 8 h');
    expect(html).toContain('dateTime="2026-12-15T07:00:00.000Z"');
  });

  it('aria-live poli sur un résumé à la minute ; les chiffres défilants sont masqués', () => {
    const html = rendu();
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('Ouverture dans 13 jours, 21 heures et 0 minute.');
    expect(html).toMatch(/<ul class="page-garde__unites" aria-hidden="true">/);
  });

  it('dynamique et noindex', () => {
    expect(dynamic).toBe('force-dynamic');
    expect(metadata.robots).toEqual({ index: false, follow: false });
    // Titre d'onglet hors gabarit du layout : le trail, pas le Week-end Sportif.
    expect(metadata.title).toEqual({ absolute: 'Trail d’Aït Aïssi — Ouverture prochaine' });
  });

  it('date illisible : page de garde sans compte à rebours', () => {
    process.env.AZZEL_OUVERTURE = 'demain';
    const html = rendu();
    expect(html).toContain('Ouverture prochainement.');
    expect(html).not.toContain('page-garde__unites');
  });

  it('variable absente ou heure passée : redirection vers /', () => {
    delete process.env.AZZEL_OUVERTURE;
    expect(() => rendu()).toThrow(/NEXT_REDIRECT/);
    process.env.AZZEL_OUVERTURE = '2026-12-15T07:00:00Z';
    vi.setSystemTime(new Date('2026-12-15T07:00:00Z'));
    expect(() => rendu()).toThrow(/NEXT_REDIRECT/);
  });
});
