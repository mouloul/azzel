import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { StatsUmami } from './stats-umami';

const VARIABLES = ['AZZEL_STATS_SCRIPT_URL', 'AZZEL_STATS_SITE_ID', 'AZZEL_STATS_DOMAINES'] as const;
const SITE_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b';
const SCRIPT = 'https://stats.trail-ait-aissi.com/mesure.js';

let avant: Record<string, string | undefined>;

beforeEach(() => {
  avant = Object.fromEntries(VARIABLES.map((nom) => [nom, process.env[nom]]));
  for (const nom of VARIABLES) delete process.env[nom];
});

afterEach(() => {
  for (const nom of VARIABLES) {
    if (avant[nom] === undefined) delete process.env[nom];
    else process.env[nom] = avant[nom];
  }
});

describe('StatsUmami', () => {
  it('ne rend rien sans configuration (local, recette)', () => {
    expect(renderToStaticMarkup(<StatsUmami />)).toBe('');
  });

  it('ne rend rien pour une URL http', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = 'http://stats.trail-ait-aissi.com/mesure.js';
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    expect(renderToStaticMarkup(<StatsUmami />)).toBe('');
  });

  it('rend le script différé avec l’identifiant du site', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    const html = renderToStaticMarkup(<StatsUmami />);
    expect(html).toContain('<script');
    expect(html).toContain('defer=""');
    expect(html).toContain(`src="${SCRIPT}"`);
    expect(html).toContain(`data-website-id="${SITE_ID}"`);
    expect(html).not.toContain('data-domains');
  });

  it('ajoute data-domains quand il est fourni', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    process.env.AZZEL_STATS_DOMAINES = 'trail-ait-aissi.com';
    expect(renderToStaticMarkup(<StatsUmami />)).toContain('data-domains="trail-ait-aissi.com"');
  });
});
