import { describe, expect, it } from 'vitest';

import {
  APERCU_COOKIE,
  cookieApercuValide,
  decider,
  empreinteApercu,
  estApiLibre,
  estFichierStatique,
  expirationApercu,
  lireOuverture,
  parametreApercuValide,
  portailFerme,
  retryApresSecondes,
  type EntreePortail,
} from './portail-ouverture';

const OUVERTURE = '2026-12-15T07:00:00Z';
const SECRET = 's'.repeat(40);
const AVANT = new Date('2026-12-01T10:00:00Z');
const APRES = new Date('2026-12-15T07:00:00Z');

function entree(surcharge: Partial<EntreePortail> = {}): EntreePortail {
  return {
    pathname: '/',
    parametreApercu: null,
    cookieApercu: undefined,
    maintenant: AVANT,
    ouvertureBrute: OUVERTURE,
    secretApercu: SECRET,
    ...surcharge,
  };
}

describe('lireOuverture', () => {
  it('absente seulement quand la variable n’existe pas', () => {
    expect(lireOuverture(undefined)).toEqual({ etat: 'absente' });
  });

  it('lit une date ISO avec fuseau (Z ou décalage)', () => {
    const z = lireOuverture(OUVERTURE);
    const decale = lireOuverture('2026-12-15T08:00:00+01:00');
    expect(z.etat).toBe('valide');
    expect(decale.etat).toBe('valide');
    if (z.etat === 'valide' && decale.etat === 'valide') {
      expect(z.date.toISOString()).toBe('2026-12-15T07:00:00.000Z');
      expect(decale.date.getTime()).toBe(z.date.getTime());
    }
  });

  it('dates limites possibles : 29 février bissextile, 23:59:59, décalage ±14:00', () => {
    expect(lireOuverture('2028-02-29T07:00:00Z').etat).toBe('valide');
    expect(lireOuverture('2026-12-31T23:59:59Z').etat).toBe('valide');
    expect(lireOuverture('2026-12-15T07:00:00+14:00').etat).toBe('valide');
    expect(lireOuverture('2026-12-15T07:00:00-12:00').etat).toBe('valide');
  });

  it.each([
    'demain',
    '',
    '   ',
    '2026-12-15',
    '2026-12-15T08:00:00',
    '15/12/2026',
    '2026-13-45T07:00:00Z',
    // Format correct mais date impossible : `Date` les normaliserait.
    '2026-02-31T07:00:00Z',
    '2026-02-29T07:00:00Z',
    '2026-12-15T24:00:00Z',
    '2026-12-15T07:60:00Z',
    '2026-12-15T07:00:60Z',
    '2026-12-15T07:00:00+15:00',
    '2026-12-15T07:00:00+01:60',
    '2026-00-15T07:00:00Z',
    '2026-12-00T07:00:00Z',
  ])(
    'illisible → invalide : %j',
    (brut) => {
      expect(lireOuverture(brut).etat).toBe('invalide');
    },
  );
});

describe('portailFerme', () => {
  it('absente → ouvert ; invalide → fermé', () => {
    expect(portailFerme(lireOuverture(undefined), AVANT)).toBe(false);
    expect(portailFerme(lireOuverture('demain'), APRES)).toBe(true);
  });

  it('valide : fermé avant l’heure, ouvert à l’heure pile', () => {
    const o = lireOuverture(OUVERTURE);
    expect(portailFerme(o, new Date('2026-12-15T06:59:59.999Z'))).toBe(true);
    expect(portailFerme(o, APRES)).toBe(false);
  });
});

describe('aperçu', () => {
  it('le paramètre doit égaler le secret, et le secret faire au moins 32 caractères', () => {
    expect(parametreApercuValide(SECRET, SECRET)).toBe(true);
    expect(parametreApercuValide('x', SECRET)).toBe(false);
    expect(parametreApercuValide(null, SECRET)).toBe(false);
    expect(parametreApercuValide('court', 'court')).toBe(false);
    expect(parametreApercuValide('s'.repeat(31), 's'.repeat(31))).toBe(false);
    expect(parametreApercuValide('s'.repeat(32), 's'.repeat(32))).toBe(true);
    expect(parametreApercuValide(SECRET, undefined)).toBe(false);
  });

  it('le cookie porte l’empreinte SHA-256, jamais le secret', () => {
    const empreinte = empreinteApercu(SECRET);
    expect(empreinte).toMatch(/^[0-9a-f]{64}$/);
    expect(empreinte).not.toContain(SECRET);
    expect(cookieApercuValide(empreinte, SECRET)).toBe(true);
    expect(cookieApercuValide(SECRET, SECRET)).toBe(false);
    expect(cookieApercuValide('0'.repeat(64), SECRET)).toBe(false);
    expect(cookieApercuValide(undefined, SECRET)).toBe(false);
    expect(cookieApercuValide(empreinte, 'trop-court')).toBe(false);
  });

  it('le cookie vaut jusqu’à l’ouverture + 1 jour', () => {
    expect(expirationApercu(lireOuverture(OUVERTURE), AVANT).toISOString()).toBe(
      '2026-12-16T07:00:00.000Z',
    );
    expect(expirationApercu(lireOuverture('demain'), AVANT).toISOString()).toBe(
      '2026-12-02T10:00:00.000Z',
    );
  });
});

describe('chemins', () => {
  it('fichiers statiques : _next et extension, hors /api', () => {
    expect(estFichierStatique('/_next/static/chunks/a.js')).toBe(true);
    expect(estFichierStatique('/charte/logos/aitaissi-logo.svg')).toBe(true);
    expect(estFichierStatique('/sw-coureur.js')).toBe(true);
    expect(estFichierStatique('/parcours')).toBe(false);
    expect(estFichierStatique('/api/parcours/longue/trace.json')).toBe(false);
  });

  it('API libres : sonde et crons seulement', () => {
    expect(estApiLibre('/api/sante')).toBe(true);
    expect(estApiLibre('/api/cron/echeances')).toBe(true);
    expect(estApiLibre('/api/santex')).toBe(false);
    expect(estApiLibre('/api/cronos')).toBe(false);
    expect(estApiLibre('/api/inscriptions')).toBe(false);
  });
});

describe('decider — matrice I/O', () => {
  it('avant ouverture, visiteur : garde-page', () => {
    expect(decider(entree({ pathname: '/parcours' }))).toEqual({ type: 'garde-page' });
    expect(decider(entree({ pathname: '/admin/dossiers' }))).toEqual({ type: 'garde-page' });
    expect(decider(entree({ pathname: '/volontaires' }))).toEqual({ type: 'garde-page' });
  });

  it('avant ouverture, API : garde-api avec Retry-After en secondes', () => {
    const d = decider(entree({ pathname: '/api/inscriptions/acceptances' }));
    expect(d.type).toBe('garde-api');
    if (d.type === 'garde-api') {
      expect(d.retryApresSecondes).toBe(86_400);
    }
  });

  it('Retry-After : secondes exactes sous 24 h, plafonné au-delà, 3600 si date illisible', () => {
    const o = lireOuverture(OUVERTURE);
    expect(retryApresSecondes(o, new Date('2026-12-15T06:00:00Z'))).toBe(3_600);
    expect(retryApresSecondes(o, AVANT)).toBe(86_400);
    expect(retryApresSecondes(lireOuverture('demain'), AVANT)).toBe(3_600);
  });

  it('moniteur, crons, statiques et /bientot : libres', () => {
    for (const pathname of ['/api/sante', '/api/cron/echeances', '/bientot', '/_next/static/x.js', '/charte/a.svg']) {
      expect(decider(entree({ pathname })), pathname).toEqual({ type: 'libre' });
    }
  });

  it('aperçu valide : cookie + redirection', () => {
    const d = decider(entree({ pathname: '/', parametreApercu: SECRET }));
    expect(d).toEqual({
      type: 'apercu',
      empreinte: empreinteApercu(SECRET),
      expire: new Date('2026-12-16T07:00:00.000Z'),
      versAccueil: false,
    });
  });

  it('aperçu depuis /bientot : redirection vers l’accueil, pas vers la page de garde', () => {
    const d = decider(entree({ pathname: '/bientot', parametreApercu: SECRET }));
    expect(d.type === 'apercu' && d.versAccueil).toBe(true);
  });

  it('aperçu faux ou secret trop court : page de garde, aucun cookie', () => {
    expect(decider(entree({ parametreApercu: 'x' }))).toEqual({ type: 'garde-page' });
    expect(decider(entree({ parametreApercu: 'court', secretApercu: 'court' }))).toEqual({
      type: 'garde-page',
    });
    expect(decider(entree({ parametreApercu: SECRET, secretApercu: undefined }))).toEqual({
      type: 'garde-page',
    });
  });

  it('cookie d’aperçu valide : le vrai site, pages comme API', () => {
    const cookieApercu = empreinteApercu(SECRET);
    expect(decider(entree({ pathname: '/parcours', cookieApercu }))).toEqual({ type: 'libre' });
    expect(decider(entree({ pathname: '/api/inscriptions', cookieApercu }))).toEqual({ type: 'libre' });
    expect(APERCU_COOKIE).toBe('azzel_apercu');
  });

  it('cookie périmé ou forgé : refusé', () => {
    expect(decider(entree({ pathname: '/parcours', cookieApercu: SECRET }))).toEqual({
      type: 'garde-page',
    });
  });

  it('le paramètre d’aperçu n’ouvre pas l’API', () => {
    expect(
      decider(entree({ pathname: '/api/inscriptions', parametreApercu: SECRET })),
    ).toMatchObject({ type: 'garde-api' });
  });

  it('heure atteinte : site normal, /bientot → accueil', () => {
    expect(decider(entree({ pathname: '/parcours', maintenant: APRES }))).toEqual({ type: 'libre' });
    expect(decider(entree({ pathname: '/bientot', maintenant: APRES }))).toEqual({ type: 'vers-accueil' });
    expect(decider(entree({ pathname: '/api/inscriptions', maintenant: APRES }))).toEqual({ type: 'libre' });
  });

  it('variable absente : aucun portail, /bientot non redirigé par le proxy', () => {
    expect(decider(entree({ ouvertureBrute: undefined, pathname: '/parcours' }))).toEqual({ type: 'libre' });
    expect(decider(entree({ ouvertureBrute: undefined, pathname: '/bientot' }))).toEqual({ type: 'libre' });
  });

  it('variable invalide : portail fermé', () => {
    expect(decider(entree({ ouvertureBrute: 'demain', pathname: '/parcours' }))).toEqual({
      type: 'garde-page',
    });
    expect(decider(entree({ ouvertureBrute: 'demain', pathname: '/api/x', maintenant: APRES }))).toMatchObject({
      type: 'garde-api',
      retryApresSecondes: 3_600,
    });
  });
});
