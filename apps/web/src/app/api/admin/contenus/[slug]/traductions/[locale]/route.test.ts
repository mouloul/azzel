import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, PUT } from './route';

import {
  ContenuConflitError,
  ContenuNotFoundError,
  InvalidContenuFieldsError,
  LocaleInvalideError,
} from '@/modules/contenus/errors';

const iamServiceMock = vi.hoisted(() => ({
  getSession: vi.fn(),
}));

vi.mock(
  '@/modules/iam/service',
  () => iamServiceMock as unknown as typeof import('@/modules/iam/service'),
);

const contenusServiceMock = vi.hoisted(() => ({
  updateContenuTraduction: vi.fn(),
  deleteContenuTraduction: vi.fn(),
}));

vi.mock(
  '@/modules/contenus/service',
  () => contenusServiceMock as unknown as typeof import('@/modules/contenus/service'),
);

const BASE = 'http://localhost:3000';

const SESSION_ORGANISATEUR = {
  accountId: 'account-admin',
  organisationId: 'org-1',
  email: 'organisateur@exemple.dz',
  role: 'organisateur',
  createdAt: new Date('2026-10-01T10:00:00.000Z'),
};

const SESSION_COUREUR = {
  accountId: 'account-coureur',
  organisationId: 'org-1',
  email: 'coureur@exemple.dz',
  role: 'coureur',
  createdAt: new Date('2026-10-01T10:00:00.000Z'),
};

const TRADUCTION = {
  slug: 'region',
  locale: 'ar',
  titre: 'المنطقة',
  corps: 'نص عربي.',
  updatedAt: '2026-10-22T09:00:00.000Z',
};

function context(slug = 'region', locale = 'ar'): {
  params: Promise<{ slug: string; locale: string }>;
} {
  return { params: Promise.resolve({ slug, locale }) };
}

function url(slug = 'region', locale = 'ar', query = ''): string {
  return `${BASE}/api/admin/contenus/${slug}/traductions/${locale}${query}`;
}

function requete(
  method: 'PUT' | 'DELETE',
  options: { raw?: string; cookie?: boolean; query?: string; locale?: string } = {},
): NextRequest {
  const { raw, cookie = true, query = '', locale = 'ar' } = options;
  return new NextRequest(url('region', locale, query), {
    method,
    headers: {
      ...(raw !== undefined
        ? { 'content-type': 'application/json', 'content-length': String(raw.length) }
        : {}),
      ...(cookie ? { cookie: 'azzel_session=jeton-session' } : {}),
    },
    ...(raw !== undefined ? { body: raw, duplex: 'half' as const } : {}),
  });
}

async function codeErreur(response: Response): Promise<string> {
  return ((await response.json()) as { error: { code: string } }).error.code;
}

beforeEach(() => {
  iamServiceMock.getSession.mockReset();
  contenusServiceMock.updateContenuTraduction.mockReset();
  contenusServiceMock.deleteContenuTraduction.mockReset();
});

describe('PUT /api/admin/contenus/[slug]/traductions/[locale]', () => {
  const CORPS = JSON.stringify({ titre: 'المنطقة', corps: 'نص عربي.' });

  it('sans cookie : 401, service non appelé', async () => {
    const response = await PUT(requete('PUT', { raw: CORPS, cookie: false }), context());
    expect(response.status).toBe(401);
    expect(contenusServiceMock.updateContenuTraduction).not.toHaveBeenCalled();
  });

  it('session coureur : 403 iam.forbidden, service non appelé', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_COUREUR);
    const response = await PUT(requete('PUT', { raw: CORPS }), context());
    expect(response.status).toBe(403);
    expect(await codeErreur(response)).toBe('iam.forbidden');
    expect(contenusServiceMock.updateContenuTraduction).not.toHaveBeenCalled();
  });

  it('organisateur : 200, traduction écrite, no-store, service appelé avec slug, langue et corps', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.updateContenuTraduction.mockResolvedValue(TRADUCTION);
    const response = await PUT(requete('PUT', { raw: CORPS }), context());
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual({ ok: true, traduction: TRADUCTION });
    expect(contenusServiceMock.updateContenuTraduction).toHaveBeenCalledWith(
      SESSION_ORGANISATEUR,
      'region',
      'ar',
      { titre: 'المنطقة', corps: 'نص عربي.' },
    );
  });

  it('langue fr ou inconnue : 400 admin.contenus.locale_invalide', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.updateContenuTraduction.mockRejectedValue(new LocaleInvalideError());
    for (const locale of ['fr', 'xx']) {
      const response = await PUT(requete('PUT', { raw: CORPS, locale }), context('region', locale));
      expect(response.status).toBe(400);
      expect(await codeErreur(response)).toBe('admin.contenus.locale_invalide');
    }
  });

  it('version périmée : 409 admin.contenus.conflit', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.updateContenuTraduction.mockRejectedValue(new ContenuConflitError());
    const response = await PUT(requete('PUT', { raw: CORPS }), context());
    expect(response.status).toBe(409);
    expect(await codeErreur(response)).toBe('admin.contenus.conflit');
  });

  it('champs invalides : 400 avec fields nommés', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.updateContenuTraduction.mockRejectedValue(
      new InvalidContenuFieldsError({ corps: 'Le contenu est obligatoire.' }),
    );
    const response = await PUT(requete('PUT', { raw: '{"titre":"T"}' }), context());
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: { code: string }; fields: { corps: string } };
    expect(body.error.code).toBe('admin.contenus.invalid_fields');
    expect(body.fields.corps).toContain('obligatoire');
  });

  it('corps illisible : 400 admin.contenus.invalid_body, service non appelé', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    const response = await PUT(requete('PUT', { raw: '{pas du json' }), context());
    expect(response.status).toBe(400);
    expect(await codeErreur(response)).toBe('admin.contenus.invalid_body');
    expect(contenusServiceMock.updateContenuTraduction).not.toHaveBeenCalled();
  });

  it('slug inconnu : 404 ; erreur inattendue : 500 sans fuite', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.updateContenuTraduction.mockRejectedValueOnce(new ContenuNotFoundError());
    expect((await PUT(requete('PUT', { raw: CORPS }), context('inconnu'))).status).toBe(404);
    contenusServiceMock.updateContenuTraduction.mockRejectedValueOnce(new Error('boom'));
    const response = await PUT(requete('PUT', { raw: CORPS }), context());
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('boom');
  });
});

describe('DELETE /api/admin/contenus/[slug]/traductions/[locale]', () => {
  it('sans cookie : 401 ; coureur : 403 ; service non appelé', async () => {
    expect((await DELETE(requete('DELETE', { cookie: false }), context())).status).toBe(401);
    iamServiceMock.getSession.mockResolvedValue(SESSION_COUREUR);
    expect((await DELETE(requete('DELETE'), context())).status).toBe(403);
    expect(contenusServiceMock.deleteContenuTraduction).not.toHaveBeenCalled();
  });

  it('organisateur, version en paramètre d’URL : 200 et service appelé avec la version', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.deleteContenuTraduction.mockResolvedValue(undefined);
    const response = await DELETE(
      requete('DELETE', { query: '?updatedAt=2026-10-22T09:00:00.000Z' }),
      context(),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(contenusServiceMock.deleteContenuTraduction).toHaveBeenCalledWith(
      SESSION_ORGANISATEUR,
      'region',
      'ar',
      { updatedAt: '2026-10-22T09:00:00.000Z' },
    );
  });

  it('organisateur, version en corps JSON : transmise telle quelle', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.deleteContenuTraduction.mockResolvedValue(undefined);
    await DELETE(
      requete('DELETE', { raw: '{"updatedAt":"2026-10-22T09:00:00.000Z"}' }),
      context(),
    );
    expect(contenusServiceMock.deleteContenuTraduction).toHaveBeenCalledWith(
      SESSION_ORGANISATEUR,
      'region',
      'ar',
      { updatedAt: '2026-10-22T09:00:00.000Z' },
    );
  });

  it('langue fr : 400 ; version périmée : 409 ; traduction absente : 404', async () => {
    iamServiceMock.getSession.mockResolvedValue(SESSION_ORGANISATEUR);
    contenusServiceMock.deleteContenuTraduction.mockRejectedValueOnce(new LocaleInvalideError());
    const fr = await DELETE(requete('DELETE', { locale: 'fr' }), context('region', 'fr'));
    expect(fr.status).toBe(400);
    expect(await codeErreur(fr)).toBe('admin.contenus.locale_invalide');
    contenusServiceMock.deleteContenuTraduction.mockRejectedValueOnce(new ContenuConflitError());
    expect((await DELETE(requete('DELETE'), context())).status).toBe(409);
    contenusServiceMock.deleteContenuTraduction.mockRejectedValueOnce(new ContenuNotFoundError());
    expect((await DELETE(requete('DELETE'), context())).status).toBe(404);
  });
});
