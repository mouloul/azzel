import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DbUnavailableError } from '@/modules/iam/errors';

import { POST } from './route';

// Story 13.4.4 — POST /api/coureur/langue : garde coureur, langue validée par
// `estLangue`, écriture limitée au compte de la session, enveloppe d'erreur standard.

const iamServiceMock = vi.hoisted(() => ({ getSession: vi.fn(), setAccountLocale: vi.fn() }));
vi.mock('@/modules/iam/service', () => iamServiceMock as unknown as typeof import('@/modules/iam/service'));

const SESSION = {
  accountId: 'account-coureur',
  organisationId: 'org-1',
  email: 'yacine@exemple.dz',
  role: 'coureur',
  createdAt: new Date('2026-10-01T10:00:00.000Z'),
};

function requete(corps: string | null, headers: Record<string, string> = { cookie: 'azzel_session=jeton' }) {
  return new NextRequest('http://localhost:3000/api/coureur/langue', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(corps === null ? {} : { 'content-length': String(Buffer.byteLength(corps)) }),
      ...headers,
    },
    ...(corps === null ? {} : { body: corps, duplex: 'half' as const }),
  });
}

async function code(response: Response): Promise<string> {
  return ((await response.json()) as { error: { code: string } }).error.code;
}

beforeEach(() => {
  iamServiceMock.getSession.mockReset().mockResolvedValue(SESSION);
  iamServiceMock.setAccountLocale.mockReset().mockResolvedValue(undefined);
});

describe('POST /api/coureur/langue', () => {
  it.each(['fr', 'ar', 'en'])('« %s » : 200, écrit la langue du compte de la session', async (locale) => {
    const response = await POST(requete(JSON.stringify({ locale })));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, locale });
    expect(iamServiceMock.setAccountLocale).toHaveBeenCalledWith(SESSION, locale);
  });

  it('un identifiant de compte dans le corps est ignoré : seul le compte de la session est écrit', async () => {
    await POST(requete(JSON.stringify({ locale: 'ar', accountId: 'autre-compte' })));
    expect(iamServiceMock.setAccountLocale).toHaveBeenCalledTimes(1);
    expect(iamServiceMock.setAccountLocale.mock.calls[0]?.[0]).toBe(SESSION);
  });

  it.each([{ locale: 'xx' }, { locale: 'AR' }, { locale: 3 }, {}, { langue: 'ar' }])(
    'langue invalide %j : 400 iam.langue_invalide, rien écrit',
    async (corps) => {
      const response = await POST(requete(JSON.stringify(corps)));
      expect(response.status).toBe(400);
      expect(await code(response)).toBe('iam.langue_invalide');
      expect(iamServiceMock.setAccountLocale).not.toHaveBeenCalled();
    },
  );

  it('corps illisible ou tableau : 400 inscriptions.invalid_body', async () => {
    for (const corps of ['{pas du json', '["ar"]']) {
      const response = await POST(requete(corps));
      expect(response.status).toBe(400);
      expect(await code(response)).toBe('inscriptions.invalid_body');
    }
    expect(iamServiceMock.setAccountLocale).not.toHaveBeenCalled();
  });

  it('corps trop volumineux : 400 inscriptions.body_too_large', async () => {
    const response = await POST(requete(JSON.stringify({ locale: 'ar', bruit: 'x'.repeat(2_000) })));
    expect(response.status).toBe(400);
    expect(await code(response)).toBe('inscriptions.body_too_large');
  });

  it('sans session : 401 iam.unauthenticated ; volontaire : 403 iam.forbidden', async () => {
    const sans = await POST(requete(JSON.stringify({ locale: 'ar' }), {}));
    expect(sans.status).toBe(401);
    expect(await code(sans)).toBe('iam.unauthenticated');
    iamServiceMock.getSession.mockResolvedValue({ ...SESSION, role: 'volontaire' });
    const volontaire = await POST(requete(JSON.stringify({ locale: 'ar' })));
    expect(volontaire.status).toBe(403);
    expect(iamServiceMock.setAccountLocale).not.toHaveBeenCalled();
  });

  it('base indisponible à l’écriture : 503, enveloppe standard', async () => {
    iamServiceMock.setAccountLocale.mockRejectedValue(new DbUnavailableError());
    const response = await POST(requete(JSON.stringify({ locale: 'ar' })));
    expect(response.status).toBe(503);
    expect(await code(response)).toBe('inscriptions.db_unavailable');
  });
});
