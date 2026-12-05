import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { configStats } from './stats';

const VARIABLES = ['AZZEL_STATS_SCRIPT_URL', 'AZZEL_STATS_SITE_ID', 'AZZEL_STATS_DOMAINES'] as const;
const SITE_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b';
const SCRIPT = 'https://stats.trail-ait-aissi.com/mesure.js';

// process.env est restauré tel qu'il était avant chaque cas.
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

describe('configStats', () => {
  it('inerte sans aucune variable', () => {
    expect(configStats()).toBeUndefined();
  });

  it('inerte sans identifiant de site', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    expect(configStats()).toBeUndefined();
  });

  it('inerte sans URL de script', () => {
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    expect(configStats()).toBeUndefined();
  });

  it('inerte quand les valeurs sont vides ou blanches', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = '';
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    expect(configStats()).toBeUndefined();
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = '   ';
    expect(configStats()).toBeUndefined();
  });

  it('inerte pour une URL http (jamais de script en clair)', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = 'http://stats.trail-ait-aissi.com/mesure.js';
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    expect(configStats()).toBeUndefined();
  });

  it('inerte pour une URL invalide ou relative', () => {
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    for (const invalide of ['pas une url', '/mesure.js', 'stats.trail-ait-aissi.com/mesure.js']) {
      process.env.AZZEL_STATS_SCRIPT_URL = invalide;
      expect(configStats()).toBeUndefined();
    }
  });

  it('inerte pour un schéma autre que https (javascript:, data:)', () => {
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    for (const autre of ['javascript:alert(1)', 'data:text/javascript,1']) {
      process.env.AZZEL_STATS_SCRIPT_URL = autre;
      expect(configStats()).toBeUndefined();
    }
  });

  it('cas complet sans domaines', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    expect(configStats()).toEqual({ scriptUrl: SCRIPT, siteId: SITE_ID });
  });

  it('transmet les domaines quand ils sont fournis', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    process.env.AZZEL_STATS_DOMAINES = 'trail-ait-aissi.com,www.trail-ait-aissi.com';
    expect(configStats()).toEqual({
      scriptUrl: SCRIPT,
      siteId: SITE_ID,
      domaines: 'trail-ait-aissi.com,www.trail-ait-aissi.com',
    });
  });

  it('ignore des domaines vides', () => {
    process.env.AZZEL_STATS_SCRIPT_URL = SCRIPT;
    process.env.AZZEL_STATS_SITE_ID = SITE_ID;
    process.env.AZZEL_STATS_DOMAINES = '';
    expect(configStats()?.domaines).toBeUndefined();
  });
});
