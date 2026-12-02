import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { RESEAUX_SOCIAUX, ReseauxSociaux } from './reseaux-sociaux';

describe('ReseauxSociaux', () => {
  it('URLs officielles, inchangées', () => {
    expect(RESEAUX_SOCIAUX.map((r) => [r.nom, r.url])).toEqual([
      ['Facebook', 'https://www.facebook.com/people/Weekend-Sportif-Ait-Aissi/61578660363827/'],
      ['Instagram', 'https://www.instagram.com/weekendsportifait/'],
      ['TikTok', 'https://www.tiktok.com/@weekend.sportif.a'],
    ]);
  });

  it('un lien sûr par réseau : nouvel onglet, rel, nom accessible, icône masquée', () => {
    const html = renderToStaticMarkup(<ReseauxSociaux />);
    const liens = html.match(/<a\b[^>]*>/g) ?? [];
    expect(liens).toHaveLength(3);
    for (const reseau of RESEAUX_SOCIAUX) {
      const lien = liens.find((l) => l.includes(`href="${reseau.url}"`));
      expect(lien, reseau.nom).toBeDefined();
      expect(lien).toContain('target="_blank"');
      expect(lien).toContain('rel="noopener noreferrer"');
      expect(lien).toContain(`aria-label="Weekend Sportif Aït Aïssi sur ${reseau.nom} (nouvel onglet)"`);
      expect(html).toContain(`</svg>${reseau.nom}</a>`);
    }
    expect((html.match(/<svg\b[^>]*aria-hidden="true"/g) ?? []).length).toBe(3);
    expect(html).toContain('aria-label="Réseaux sociaux"');
  });

  it('rattachable à un libellé visible', () => {
    const html = renderToStaticMarkup(<ReseauxSociaux labelledBy="suivre" />);
    expect(html).toContain('aria-labelledby="suivre"');
    expect(html).not.toContain('aria-label="Réseaux sociaux"');
  });
});
