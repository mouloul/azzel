import { describe, expect, it, vi } from 'vitest';

import type { SessionRecord } from '@/modules/iam/store';

import { ReglagesInvalidesError } from './errors';
import { normaliserTelephoneAssistance, updateTelephoneAssistanceAdmin } from './service';
import type { InscriptionsStore } from './store';

const MESSAGE_INVALIDE =
  'Numéro invalide : chiffres, espaces, points ou tirets, + autorisé en tête.';

describe('normaliserTelephoneAssistance', () => {
  it('numéro valide : espaces compactés et bords retirés', () => {
    expect(
      normaliserTelephoneAssistance({ telephoneAssistance: '  +213  555   010 200 ' }),
    ).toEqual({ telephone: '+213 555 010 200', erreurs: {} });
  });

  it('accepte points et tirets', () => {
    expect(normaliserTelephoneAssistance({ telephoneAssistance: '0555.01.02.00' }).erreurs).toEqual(
      {},
    );
    expect(normaliserTelephoneAssistance({ telephoneAssistance: '021-55-66-77' }).erreurs).toEqual(
      {},
    );
  });

  it('vide, blanc, absent ou null : retour au numéro par défaut', () => {
    for (const raw of [
      { telephoneAssistance: '' },
      { telephoneAssistance: '   ' },
      {},
      { telephoneAssistance: null },
      null,
    ]) {
      expect(normaliserTelephoneAssistance(raw)).toEqual({ telephone: null, erreurs: {} });
    }
  });

  it('refuse lettres, + au milieu et numéros trop courts', () => {
    for (const valeur of ['appelle-moi', '0555+010200', '12', '+', 'tel: 0555 01 02 03']) {
      expect(normaliserTelephoneAssistance({ telephoneAssistance: valeur })).toEqual({
        telephone: null,
        erreurs: { telephoneAssistance: MESSAGE_INVALIDE },
      });
    }
  });

  it('trop long : refusé (limite de 32 caractères)', () => {
    const accepte = '+' + '1'.repeat(31);
    expect(accepte).toHaveLength(32);
    expect(normaliserTelephoneAssistance({ telephoneAssistance: accepte }).erreurs).toEqual({});
    const { telephone, erreurs } = normaliserTelephoneAssistance({
      telephoneAssistance: accepte + '1',
    });
    expect(telephone).toBeNull();
    expect(Object.keys(erreurs)).toEqual(['telephoneAssistance']);
  });

  it('refuse un type qui n’est pas une chaîne', () => {
    for (const valeur of [12, true, ['0555010200'], { a: 1 }]) {
      expect(
        Object.keys(normaliserTelephoneAssistance({ telephoneAssistance: valeur }).erreurs),
      ).toEqual(['telephoneAssistance']);
    }
  });
});

describe('updateTelephoneAssistanceAdmin', () => {
  const session = { organisationId: 'org-1' } as SessionRecord;

  function fakeStore() {
    const edition = {
      id: 'ed-1',
      organisationId: 'org-1',
      slug: 'azzel-2027',
      nom: 'Azzel 2027',
      dateCourse: '2027-03-26',
      registrationClosesAt: new Date('2027-02-01T00:00:00Z'),
      capacite: 600,
      seuilAffichagePlaces: 200,
      capaciteHebergement: 200,
      prixDossardDa: 2000,
      prixHebergementDa: 1500,
      delaiPreuveHeures: 48,
      dateCoursePublique: false,
      telephoneAssistance: null as string | null,
    };
    const store = {
      findCurrentEdition: vi.fn(async () => edition),
      updateTelephoneAssistance: vi.fn(async (input: { telephone: string | null }) => {
        edition.telephoneAssistance = input.telephone;
      }),
      countPlacesOccupees: vi.fn(async () => 0),
      countHebergementsOccupes: vi.fn(async () => 0),
      listListeAttente: vi.fn(async () => []),
      listJournalReglages: vi.fn(async () => []),
    };
    return store as unknown as InscriptionsStore & typeof store;
  }

  it('enregistre le numéro et le renvoie dans l’état d’administration', async () => {
    const store = fakeStore();
    const etat = await updateTelephoneAssistanceAdmin(
      session,
      { telephoneAssistance: ' +213 555 111 222 ' },
      { store },
    );
    expect(store.updateTelephoneAssistance).toHaveBeenCalledWith({
      organisationId: 'org-1',
      editionId: 'ed-1',
      telephone: '+213 555 111 222',
    });
    expect(etat.telephoneAssistance).toBe('+213 555 111 222');
  });

  it('champ vidé : null en base', async () => {
    const store = fakeStore();
    const etat = await updateTelephoneAssistanceAdmin(
      session,
      { telephoneAssistance: '' },
      { store },
    );
    expect(store.updateTelephoneAssistance).toHaveBeenCalledWith(
      expect.objectContaining({ telephone: null }),
    );
    expect(etat.telephoneAssistance).toBeNull();
  });

  it('numéro invalide : refus nommé, rien n’est écrit', async () => {
    const store = fakeStore();
    const error = await updateTelephoneAssistanceAdmin(
      session,
      { telephoneAssistance: 'pas un numéro' },
      { store },
    ).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ReglagesInvalidesError);
    expect((error as ReglagesInvalidesError).fields).toEqual({
      telephoneAssistance: MESSAGE_INVALIDE,
    });
    expect(store.updateTelephoneAssistance).not.toHaveBeenCalled();
  });

  it('aucune édition : erreur, rien n’est écrit', async () => {
    const store = fakeStore();
    store.findCurrentEdition.mockResolvedValueOnce(null as never);
    await expect(
      updateTelephoneAssistanceAdmin(session, { telephoneAssistance: '0555010200' }, { store }),
    ).rejects.toThrow(/Aucune édition/);
    expect(store.updateTelephoneAssistance).not.toHaveBeenCalled();
  });
});
