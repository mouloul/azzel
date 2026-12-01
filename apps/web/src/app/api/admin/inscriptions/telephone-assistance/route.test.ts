import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PUT } from './route';

import { ReglagesInvalidesError } from '@/modules/inscriptions/errors';

const iamServiceMock = vi.hoisted(() => ({
  getSession: vi.fn(),
}));

vi.mock(
  '@/modules/iam/service',
  () => iamServiceMock as unknown as typeof import('@/modules/iam/service'),
);

const serviceMock = vi.hoisted(() => ({
  updateTelephoneAssistanceAdmin: vi.fn(),
}));

vi.mock('@/modules/inscriptions/service', () => serviceMock);

const cacheMock = vi.hoisted(() => ({ revalidatePath: vi.fn() }));

vi.mock('next/cache', () => cacheMock);

const SESSION_ORGANISATEUR = {
  accountId: 'account-admin',
  organisationId: 'org-1',
  email: 'organisateur@exemple.dz',
  role: 'organisateur',
  createdAt: new Date('2026-10-01T10:00:00.000Z'),
};

const SESSION_COUREUR = { ...SESSION_ORGANISATEUR, accountId: 'account-coureur', role: 'coureur' };

function requete(raw: string, withCookie = true): NextRequest {
  return new NextRequest('http://localhost:3000/api/admin/inscriptions/telephone-assistance', {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
      'content-length': String(raw.length),
      ...(withCookie ? { cookie: 'azzel_session=jeton-session' } : {}),
    },
    body: raw,
    duplex: 'half',
  });
}

const CORPS = JSON.stringify({ telephoneAssistance: '+213 555 111 222' });

beforeEach(() => {
  iamServiceMock.getSession.mockReset();
  serviceMock.updateTelephoneAssistanceAdmin.mockReset();
  cacheMock.revalidatePath.mockReset();
});

describe('PUT /api/admin/inscriptions/telephone-assistance', () => {
  it('sans cookie : 401, rien n’est écrit ni invalidé', async () => {
    const response = await PUT(requete(CORPS, false));
    expect(response.status).toBe(401);
    expect(serviceMock.updateTelephoneAssistanceAdmin).not.toHaveBeenCalled();
    expect(cacheMock.revalidatePath).not.toHaveBeenCalled();
  });

  it('session non organisateur : 403, rien n’est écrit', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_COUREUR);
    const response = await PUT(requete(CORPS));
    expect(response.status).toBe(403);
    expect(serviceMock.updateTelephoneAssistanceAdmin).not.toHaveBeenCalled();
    expect(cacheMock.revalidatePath).not.toHaveBeenCalled();
  });

  it('organisateur : 200, état renvoyé, accueil et résultats invalidés', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    const etat = { telephoneAssistance: '+213 555 111 222' };
    serviceMock.updateTelephoneAssistanceAdmin.mockResolvedValue(etat);
    const response = await PUT(requete(CORPS));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, etat });
    expect(serviceMock.updateTelephoneAssistanceAdmin).toHaveBeenCalledWith(
      SESSION_ORGANISATEUR,
      { telephoneAssistance: '+213 555 111 222' },
    );
    expect(cacheMock.revalidatePath).toHaveBeenCalledWith('/');
    expect(cacheMock.revalidatePath).toHaveBeenCalledWith('/resultats');
  });

  it('numéro invalide : erreur par champ, aucune invalidation', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    serviceMock.updateTelephoneAssistanceAdmin.mockRejectedValue(
      new ReglagesInvalidesError({ telephoneAssistance: 'Numéro invalide' }),
    );
    const response = await PUT(requete(JSON.stringify({ telephoneAssistance: 'abc' })));
    expect(response.status).toBe(400);
    const corps = (await response.json()) as { fields?: Record<string, string> };
    expect(corps.fields).toEqual({ telephoneAssistance: 'Numéro invalide' });
    expect(cacheMock.revalidatePath).not.toHaveBeenCalled();
  });

  it('échec d’invalidation du cache : l’enregistrement reste un succès', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    serviceMock.updateTelephoneAssistanceAdmin.mockResolvedValue({});
    cacheMock.revalidatePath.mockImplementation(() => {
      throw new Error('hors contexte Next');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const response = await PUT(requete(CORPS));
    expect(response.status).toBe(200);
  });
});
