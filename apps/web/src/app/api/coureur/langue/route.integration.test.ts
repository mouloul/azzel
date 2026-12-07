import { randomUUID } from 'node:crypto';

import postgres from 'postgres';
import { NextRequest } from 'next/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// Le vrai worker ne doit jamais tourner dans ces tests (base DEV + vrais emails).
vi.mock('@/modules/notifications/worker', async () => {
  const { createSilentOutboxWorker } = await import('@/test/outbox-worker-mock');
  return createSilentOutboxWorker();
});

import { POST as postVerify } from '@/app/api/auth/verify/route';
import { createIamStore, type IamStore } from '@/modules/iam/store';
import { requestLoginCode, type SendCodeFn } from '@/modules/iam/service';
import { createInscriptionsStore } from '@/modules/inscriptions/store';
import {
  closeAzzelTestDb,
  recreateAzzelTestDb,
  resolveTestDatabaseUrls,
  type AzzelTestConnections,
} from '@/test/integration-db';

import { POST } from './route';

// Story 13.4.4 — matrice de la langue des e-mails sur la vraie base (azzel_test,
// rôle azzel_app) : le handler réel écrit `account.locale` du seul compte de la
// session ; une langue invalide ou l'absence de session n'écrit rien.

const testUrls = resolveTestDatabaseUrls('coureur-langue');
const BASE = 'http://localhost:3000';

type GlobalsAvecStores = typeof globalThis & {
  __azzelIamStore?: IamStore;
  __azzelInscriptionsStore?: ReturnType<typeof createInscriptionsStore>;
};

function requeteVerify(body: unknown): NextRequest {
  return new NextRequest(BASE + '/api/auth/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    duplex: 'half',
  });
}

function requeteLangue(corps: unknown, token: string | null): NextRequest {
  const texte = JSON.stringify(corps);
  return new NextRequest(BASE + '/api/coureur/langue', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(texte)),
      ...(token === null ? {} : { authorization: `Bearer ${token}` }),
    },
    body: texte,
    duplex: 'half',
  });
}

describe.skipIf(testUrls === null)('POST /api/coureur/langue — intégration Postgres', () => {
  const { appUrl, ownerUrl } = testUrls as NonNullable<typeof testUrls>;
  let connections: AzzelTestConnections | undefined;
  let sql: postgres.Sql;
  let iamStore: IamStore;
  let precedents: { iam?: IamStore; inscriptions?: GlobalsAvecStores['__azzelInscriptionsStore'] } | null = null;

  beforeAll(async () => {
    connections = await recreateAzzelTestDb(ownerUrl, appUrl);
    ({ owner: sql } = connections);
    iamStore = createIamStore(connections.app);
    const globals = globalThis as GlobalsAvecStores;
    precedents = { iam: globals.__azzelIamStore, inscriptions: globals.__azzelInscriptionsStore };
    globals.__azzelIamStore = iamStore;
    globals.__azzelInscriptionsStore = createInscriptionsStore(connections.app);
  }, 60_000);

  afterAll(async () => {
    const globals = globalThis as GlobalsAvecStores;
    if (precedents) {
      globals.__azzelIamStore = precedents.iam;
      globals.__azzelInscriptionsStore = precedents.inscriptions;
    }
    if (connections) {
      await closeAzzelTestDb(connections);
    }
  });

  /** Connexion native via le vrai handler : jeton Bearer du compte. */
  async function connexion(email: string): Promise<string> {
    let code = '';
    const sendCode: SendCodeFn = async (_email, envoye) => {
      code = envoye;
    };
    await requestLoginCode(email, { store: iamStore, sendCode });
    const response = await postVerify(requeteVerify({ email, code, client: 'native' }));
    expect(response.status).toBe(200);
    return ((await response.json()) as { token: string }).token;
  }

  async function locale(email: string): Promise<string | undefined> {
    const lignes = await sql`SELECT locale FROM account WHERE email = ${email}`;
    return lignes[0]?.locale as string | undefined;
  }

  it('fr, ar, en : écrit account.locale du compte de la session', async () => {
    const email = `langue-${randomUUID()}@test.azzel`;
    const token = await connexion(email);
    expect(await locale(email)).toBe('fr');
    for (const langue of ['ar', 'en', 'fr', 'ar']) {
      const response = await POST(requeteLangue({ locale: langue }, token));
      expect(response.status).toBe(200);
      expect(await locale(email)).toBe(langue);
    }
  });

  it('langue invalide : 400 enveloppe standard, rien n’est écrit', async () => {
    const email = `langue-${randomUUID()}@test.azzel`;
    const token = await connexion(email);
    await POST(requeteLangue({ locale: 'ar' }, token));
    for (const corps of [{ locale: 'xx' }, { locale: '' }, { locale: null }, {}]) {
      const response = await POST(requeteLangue(corps, token));
      expect(response.status).toBe(400);
      const body = (await response.json()) as { error: { code: string; message: string; action: string } };
      expect(body.error.code).toBe('iam.langue_invalide');
      expect(body.error.message).not.toBe('');
      expect(await locale(email)).toBe('ar');
    }
  });

  it('sans session ou jeton révoqué : 401, rien n’est écrit', async () => {
    const email = `langue-${randomUUID()}@test.azzel`;
    const ancien = await connexion(email);
    const sans = await POST(requeteLangue({ locale: 'ar' }, null));
    expect(sans.status).toBe(401);
    // Une nouvelle connexion révoque l'ancienne session (session unique).
    await connexion(email);
    const revoque = await POST(requeteLangue({ locale: 'ar' }, ancien));
    expect(revoque.status).toBe(401);
    expect(await locale(email)).toBe('fr');
  });

  it('n’écrit que le compte de la session : un identifiant étranger dans le corps est ignoré', async () => {
    const moi = `langue-${randomUUID()}@test.azzel`;
    const autre = `langue-${randomUUID()}@test.azzel`;
    const tokenMoi = await connexion(moi);
    await connexion(autre);
    const [ligne] = await sql`SELECT id FROM account WHERE email = ${autre}`;
    const response = await POST(
      requeteLangue({ locale: 'en', accountId: ligne?.id, email: autre }, tokenMoi),
    );
    expect(response.status).toBe(200);
    expect(await locale(moi)).toBe('en');
    expect(await locale(autre)).toBe('fr');
  });

  it('compte non coureur (organisateur) : 403, rien n’est écrit', async () => {
    const email = `langue-${randomUUID()}@test.azzel`;
    const token = await connexion(email);
    await sql`UPDATE account SET role = 'organisateur' WHERE email = ${email}`;
    const response = await POST(requeteLangue({ locale: 'ar' }, token));
    expect(response.status).toBe(403);
    expect(await locale(email)).toBe('fr');
  });
});
