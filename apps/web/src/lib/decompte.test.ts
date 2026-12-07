import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CLE_RECHARGEMENT,
  ETALEMENT_MAX_MS,
  GARDE_BOUCLE_MS,
  demarrerDecompte,
  rechargerALOuverture,
} from './decompte';

describe('demarrerDecompte', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-15T06:59:50Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('tic à chaque seconde, surZero UNE seule fois', () => {
    const cibleMs = Date.parse('2026-12-15T07:00:00Z');
    const surTic = vi.fn();
    const surZero = vi.fn();
    demarrerDecompte({ cibleMs, serveurMs: Date.now(), surTic, surZero });

    expect(surTic).toHaveBeenLastCalledWith(10_000);
    vi.advanceTimersByTime(30_000);
    expect(surZero).toHaveBeenCalledTimes(1);
    expect(surTic).toHaveBeenLastCalledWith(0);
    // Plus aucun minuteur : rien ne se rappelle après zéro.
    const appels = surTic.mock.calls.length;
    vi.advanceTimersByTime(10_000);
    expect(surTic.mock.calls.length).toBe(appels);
    expect(surZero).toHaveBeenCalledTimes(1);
  });

  it('corrige l’horloge du visiteur avec l’heure du serveur', () => {
    // Le serveur dit 06:59:50 ; l’horloge du visiteur est 10 minutes en avance.
    vi.setSystemTime(new Date('2026-12-15T07:09:50Z'));
    const surTic = vi.fn();
    const surZero = vi.fn();
    demarrerDecompte({
      cibleMs: Date.parse('2026-12-15T07:00:00Z'),
      serveurMs: Date.parse('2026-12-15T06:59:50Z'),
      surTic,
      surZero,
    });
    expect(surTic).toHaveBeenLastCalledWith(10_000);
    expect(surZero).not.toHaveBeenCalled();
  });

  it('l’arrêt (démontage) coupe le décompte sans appeler surZero', () => {
    const surZero = vi.fn();
    const arreter = demarrerDecompte({
      cibleMs: Date.parse('2026-12-15T07:00:00Z'),
      serveurMs: Date.now(),
      surTic: vi.fn(),
      surZero,
    });
    arreter();
    vi.advanceTimersByTime(60_000);
    expect(surZero).not.toHaveBeenCalled();
  });

  it('déjà à zéro au montage : surZero immédiat, une fois', () => {
    const surZero = vi.fn();
    demarrerDecompte({
      cibleMs: Date.now() - 1,
      serveurMs: Date.now(),
      surTic: vi.fn(),
      surZero,
    });
    expect(surZero).toHaveBeenCalledTimes(1);
  });
});

describe('rechargerALOuverture', () => {
  function env(dernier: string | null, maintenant = 1_000_000) {
    const magasin = new Map<string, string>();
    if (dernier !== null) {
      magasin.set(CLE_RECHARGEMENT, dernier);
    }
    const planifier = vi.fn();
    const recharger = vi.fn();
    return {
      magasin,
      planifier,
      recharger,
      env: {
        stockage: {
          getItem: (k: string) => magasin.get(k) ?? null,
          setItem: (k: string, v: string) => void magasin.set(k, v),
        },
        maintenant: () => maintenant,
        aleatoire: () => 0.5,
        planifier,
        recharger,
      },
    };
  }

  it('recharge après un court étalement aléatoire', () => {
    const { env: e, planifier, recharger } = env(null);
    rechargerALOuverture(e);
    expect(planifier).toHaveBeenCalledWith(recharger, ETALEMENT_MAX_MS / 2);
  });

  it('patiente si un rechargement vient d’avoir lieu (serveur pas encore ouvert)', () => {
    const { env: e, planifier, recharger } = env(String(1_000_000 - 3_000));
    rechargerALOuverture(e);
    expect(planifier).toHaveBeenCalledWith(recharger, GARDE_BOUCLE_MS);
  });

  it('stockage en échec : rechargement quand même', () => {
    const planifier = vi.fn();
    const recharger = vi.fn();
    rechargerALOuverture({
      stockage: {
        getItem: () => {
          throw new Error('refusé');
        },
        setItem: () => {},
      },
      maintenant: () => 0,
      aleatoire: () => 0,
      planifier,
      recharger,
    });
    expect(planifier).toHaveBeenCalledWith(recharger, 0);
  });
});
