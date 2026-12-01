import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const storeMock = vi.hoisted(() => ({
  findCurrentEdition: vi.fn(),
  readDefaultOrgTelephoneAssistance: vi.fn(),
}));

vi.mock('@/modules/inscriptions/store', () => ({
  getInscriptionsStore: () => storeMock,
}));

import {
  DEFAULT_ASSISTANCE_PHONE,
  lireTelephoneAssistance,
  lireTelephoneAssistancePublic,
  readAssistancePhone,
} from './assistance-phone';

const SAISI = '+213 555 111 222';

beforeEach(() => {
  storeMock.findCurrentEdition.mockReset();
  storeMock.readDefaultOrgTelephoneAssistance.mockReset();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('readAssistancePhone', () => {
  it('variable d’environnement, sinon numéro par défaut', () => {
    vi.stubEnv('ASSISTANCE_PHONE', '');
    expect(readAssistancePhone()).toBe(DEFAULT_ASSISTANCE_PHONE);
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    expect(readAssistancePhone()).toBe('+213 555 010 299');
  });
});

describe('lireTelephoneAssistance (organisation)', () => {
  it('numéro saisi en base : il l’emporte sur l’environnement', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    storeMock.findCurrentEdition.mockResolvedValue({ telephoneAssistance: SAISI });
    await expect(lireTelephoneAssistance('org-1')).resolves.toBe(SAISI);
    expect(storeMock.findCurrentEdition).toHaveBeenCalledWith('org-1');
  });

  it('rien en base (null) : repli sur l’environnement', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    storeMock.findCurrentEdition.mockResolvedValue({ telephoneAssistance: null });
    await expect(lireTelephoneAssistance('org-1')).resolves.toBe('+213 555 010 299');
  });

  it('aucune édition : repli', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '');
    storeMock.findCurrentEdition.mockResolvedValue(null);
    await expect(lireTelephoneAssistance('org-1')).resolves.toBe(DEFAULT_ASSISTANCE_PHONE);
  });

  it('erreur de lecture : repli sans lever, avec un avertissement', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '');
    storeMock.findCurrentEdition.mockRejectedValue(new Error('base muette'));
    await expect(lireTelephoneAssistance('org-1')).resolves.toBe(DEFAULT_ASSISTANCE_PHONE);
    expect(console.warn).toHaveBeenCalled();
  });

  it('erreur synchrone du store : même repli', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '');
    storeMock.findCurrentEdition.mockImplementation(() => {
      throw new Error('DATABASE_URL absente');
    });
    await expect(lireTelephoneAssistance('org-1')).resolves.toBe(DEFAULT_ASSISTANCE_PHONE);
  });
});

describe('lireTelephoneAssistancePublic (organisation par défaut)', () => {
  it('numéro saisi en base', async () => {
    storeMock.readDefaultOrgTelephoneAssistance.mockResolvedValue(SAISI);
    await expect(lireTelephoneAssistancePublic()).resolves.toBe(SAISI);
  });

  it('null : repli sur l’environnement', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '+213 555 010 299');
    storeMock.readDefaultOrgTelephoneAssistance.mockResolvedValue(null);
    await expect(lireTelephoneAssistancePublic()).resolves.toBe('+213 555 010 299');
  });

  it('erreur : numéro par défaut, jamais d’exception', async () => {
    vi.stubEnv('ASSISTANCE_PHONE', '');
    storeMock.readDefaultOrgTelephoneAssistance.mockRejectedValue(new Error('base muette'));
    await expect(lireTelephoneAssistancePublic()).resolves.toBe(DEFAULT_ASSISTANCE_PHONE);
    expect(console.warn).toHaveBeenCalled();
  });
});
