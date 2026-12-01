import { describe, expect, it, vi } from 'vitest';

import type { SessionRecord } from '@/modules/iam/store';

import { ReglagesInvalidesError } from './errors';
import {
  MESSAGE_CLOTURE_MAX,
  normaliserMessageCloture,
  updateMessageClotureAdmin,
} from './service';
import type { InscriptionsStore } from './store';

describe('normaliserMessageCloture', () => {
  it('nettoie les espaces du texte saisi', () => {
    expect(normaliserMessageCloture({ messageCloture: '  Clôture   en   février ' })).toEqual({
      message: 'Clôture en février',
      erreurs: {},
    });
  });

  it('vide, blanc, absent ou null : aucun message', () => {
    for (const raw of [{ messageCloture: '' }, { messageCloture: '   ' }, {}, { messageCloture: null }, null]) {
      expect(normaliserMessageCloture(raw)).toEqual({ message: null, erreurs: {} });
    }
  });

  it('accepte exactement 160 caractères, refuse 161', () => {
    expect(
      normaliserMessageCloture({ messageCloture: 'x'.repeat(MESSAGE_CLOTURE_MAX) }).erreurs,
    ).toEqual({});
    const { message, erreurs } = normaliserMessageCloture({
      messageCloture: 'x'.repeat(MESSAGE_CLOTURE_MAX + 1),
    });
    expect(message).toBeNull();
    expect(Object.keys(erreurs)).toEqual(['messageCloture']);
  });

  it('refuse un type qui n’est pas une chaîne', () => {
    for (const valeur of [12, true, ['a'], { a: 1 }]) {
      expect(
        Object.keys(normaliserMessageCloture({ messageCloture: valeur }).erreurs),
      ).toEqual(['messageCloture']);
    }
  });
});

describe('updateMessageClotureAdmin', () => {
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
      messageCloture: null as string | null,
    };
    const store = {
      findCurrentEdition: vi.fn(async () => edition),
      updateMessageCloture: vi.fn(async (input: { message: string | null }) => {
        edition.messageCloture = input.message;
      }),
      countPlacesOccupees: vi.fn(async () => 0),
      countHebergementsOccupes: vi.fn(async () => 0),
      listListeAttente: vi.fn(async () => []),
      listJournalReglages: vi.fn(async () => []),
    };
    return store as unknown as InscriptionsStore & typeof store;
  }

  it('enregistre le message et le renvoie dans l’état d’administration', async () => {
    const store = fakeStore();
    const etat = await updateMessageClotureAdmin(session, { messageCloture: ' Bientôt ' }, { store });
    expect(store.updateMessageCloture).toHaveBeenCalledWith({
      organisationId: 'org-1',
      editionId: 'ed-1',
      message: 'Bientôt',
    });
    expect(etat.messageCloture).toBe('Bientôt');
  });

  it('message vidé : null en base', async () => {
    const store = fakeStore();
    const etat = await updateMessageClotureAdmin(session, { messageCloture: '' }, { store });
    expect(store.updateMessageCloture).toHaveBeenCalledWith(
      expect.objectContaining({ message: null }),
    );
    expect(etat.messageCloture).toBeNull();
  });

  it('message trop long : refus nommé, rien n’est écrit', async () => {
    const store = fakeStore();
    const error = await updateMessageClotureAdmin(
      session,
      { messageCloture: 'x'.repeat(161) },
      { store },
    ).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ReglagesInvalidesError);
    expect((error as ReglagesInvalidesError).fields).toHaveProperty('messageCloture');
    expect(store.updateMessageCloture).not.toHaveBeenCalled();
  });
});
