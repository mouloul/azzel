import { randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import postgres from 'postgres';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/modules/notifications/worker', async () => {
  const { createSilentOutboxWorker } = await import('@/test/outbox-worker-mock');
  return createSilentOutboxWorker();
});

import type { SessionRecord } from '@/modules/iam/store';
import {
  closeAzzelTestDb,
  recreateAzzelTestDb,
  resolveTestDatabaseUrls,
  type AzzelTestConnections,
} from '@/test/integration-db';

import { applyAllMigrations, MIGRATION_DIRS } from './migrate';
import {
  BothAcceptancesRequiredError,
  DossierAReprendreError,
  DossierValidatedError,
  InvalidFieldsError,
  NoCoureurError,
  RegistrationClosedError,
  ReglagesInvalidesError,
} from './errors';
import {
  acceptDocuments,
  getAcceptancesState,
  getInscriptionState,
  getReglagesAdmin,
  submitInscription,
  updateReglagesAdmin,
} from './service';
import { createInscriptionsStore, type InscriptionsStore } from './store';
import { ENV_DELAI_PREUVE_MINUTES, type InscriptionFormInput } from './domain';

/** Noms des fichiers .sql de tous les dossiers de migrations du runner, triés. */
async function listMigrationFiles(): Promise<string[]> {
  const names: string[] = [];
  for (const dir of MIGRATION_DIRS) {
    const entries = await readdir(dir);
    names.push(...entries.filter((name) => name.endsWith('.sql')));
  }
  return names.sort();
}

const testUrls = resolveTestDatabaseUrls('inscriptions');

const RACE_DATE = '2027-03-26';

const HEURE_MS = 3_600_000;

const MINUTE_MS = 60_000;

function validInput(overrides: Partial<InscriptionFormInput> = {}): InscriptionFormInput {
  return {
    epreuve: 'longue',
    prenom: 'Yani',
    nom: 'Ulahianne',
    telephone: '+213 555 010 203',
    contactUrgenceNom: 'Lounis Ulahianne',
    contactUrgenceTelephone: '0555 010 204',
    dateNaissance: '1990-05-12',
    tailleTshirt: 'M',
    genre: 'H',
    wilaya: '16',
    pays: '',
    hebergement: '',
    ...overrides,
  };
}

describe.skipIf(testUrls === null)('inscriptions — intégration Postgres (base azzel_test)', () => {
  const { appUrl, ownerUrl } = testUrls as NonNullable<typeof testUrls>;
  // sql : propriétaire (fixtures + assertions, bypass RLS) ; app : rôle azzel_app.
  let connections: AzzelTestConnections | undefined;
  let sql: postgres.Sql;
  let app: postgres.Sql;
  let store: InscriptionsStore;

  beforeAll(async () => {
    connections = await recreateAzzelTestDb(ownerUrl, appUrl);
    ({ owner: sql, app } = connections);
    store = createInscriptionsStore(app);
  }, 60_000);

  afterAll(async () => {
    if (connections) {
      await closeAzzelTestDb(connections);
    }
  });

  // La surcharge de développement du délai (AZZEL_DELAI_PREUVE_MINUTES),
  // posée dans le .env d'un poste pour la recette, ne doit pas fausser les
  // échéances attendues ici : neutralisée, sauf dans les cas qui la posent.
  beforeEach(() => {
    vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, '');
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    if (sql) {
      await sql`UPDATE edition SET registration_closes_at = TIMESTAMPTZ '2027-03-16T22:59:59Z'`;
      await sql`UPDATE document SET version = 'v2' WHERE slug = 'decharge'`;
      await sql`UPDATE document SET version = 'v3' WHERE slug = 'reglement'`;
    }
  });

  async function createSession(): Promise<SessionRecord> {
    const organisations = await sql`SELECT id FROM organisation WHERE slug = 'ait-aissi'`;
    const organisation = organisations[0];
    if (!organisation) {
      throw new Error('organisation seed absente');
    }
    const accountId = randomUUID();
    await sql`
      INSERT INTO account (id, organisation_id, email)
      VALUES (${accountId}, ${organisation.id}, ${`coureur-${accountId}@test.azzel`})
    `;
    return {
      accountId,
      organisationId: organisation.id,
      email: `coureur-${accountId}@test.azzel`,
      role: 'coureur' as const,
      createdAt: new Date(),
    };
  }

  describe('contingent de places', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, seuil_affichage_places = 200`;
      await sql`DELETE FROM coureur`;
    });

    async function statutDe(session: SessionRecord): Promise<string | null> {
      const rows = await sql<{ status: string }[]>`
        SELECT status FROM coureur WHERE account_id = ${session.accountId}
      `;
      return rows[0]?.status ?? null;
    }

    it('la dernière place n’est attribuée QU’UNE fois, même sur dix envois simultanés', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const sessions = await Promise.all(Array.from({ length: 10 }, () => createSession()));

      // Envoi réellement concurrent : sans verrou côté base, chaque transaction
      // lit « 0 place occupée » et les dix se croient admises.
      const resultats = await Promise.allSettled(
        sessions.map((session) => submitInscription(session, validInput(), { store })),
      );
      expect(resultats.every((r) => r.status === 'fulfilled')).toBe(true);

      const statuts = await Promise.all(sessions.map(statutDe));
      expect(statuts.filter((statut) => statut === 'en constitution')).toHaveLength(1);
      expect(statuts.filter((statut) => statut === 'liste d’attente')).toHaveLength(9);
    });

    it('capacité atteinte : l’inscription est enregistrée en liste d’attente, pas refusée', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      expect(await statutDe(session)).toBe('liste d’attente');
    });

    it('story 13.4.4 — `cree` : vrai à la création, faux à la modification (base réelle)', async () => {
      const session = await createSession();
      const creation = await submitInscription(session, validInput(), { store });
      const modification = await submitInscription(session, validInput({ prenom: 'Yanis' }), { store });
      expect(creation.cree).toBe(true);
      expect(modification.cree).toBe(false);
    });

    it('modifier son inscription ne consomme pas une seconde place', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await submitInscription(session, validInput({ prenom: 'Yanis' }), { store });
      expect(await statutDe(session)).toBe('en constitution');

      // La place reste prise par le même dossier : le suivant attend.
      const autre = await createSession();
      await submitInscription(autre, validInput(), { store });
      expect(await statutDe(autre)).toBe('liste d’attente');
    });

    it('un coureur en liste d’attente peut corriger son inscription sans être promu', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await submitInscription(session, validInput({ prenom: 'Yanis' }), { store });
      expect(await statutDe(session)).toBe('liste d’attente');
      const rows = await sql<{ first_name: string }[]>`
        SELECT first_name FROM coureur WHERE account_id = ${session.accountId}
      `;
      expect(rows[0]?.first_name).toBe('Yanis');
    });

    it('un dossier refusé rend sa place', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const premier = await createSession();
      await submitInscription(premier, validInput(), { store });
      await sql`
        UPDATE coureur SET status = 'refusé', refusal_reason = 'Preuve illisible.'
        WHERE account_id = ${premier.accountId}
      `;
      const suivant = await createSession();
      await submitInscription(suivant, validInput(), { store });
      expect(await statutDe(suivant)).toBe('en constitution');
    });
  });

  describe('échéance de la preuve', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, delai_preuve_heures = 48`;
      await sql`DELETE FROM coureur`;
    });

    async function ligne(session: SessionRecord) {
      const rows = await sql<{ status: string; preuve_due_at: Date | null }[]>`
        SELECT status, preuve_due_at FROM coureur WHERE account_id = ${session.accountId}
      `;
      return rows[0];
    }

    it('une place prise : échéance provisoire à l’envoi du formulaire + 48 h, sans arrondi', async () => {
      const session = await createSession();
      const avant = Date.now();
      await submitInscription(session, validInput(), { store });
      const apres = Date.now();
      const row = await ligne(session);
      expect(row?.status).toBe('en constitution');
      expect(row?.preuve_due_at).not.toBeNull();
      const echeance = (row?.preuve_due_at as Date).getTime();
      expect(echeance).toBeGreaterThanOrEqual(avant + 48 * HEURE_MS);
      expect(echeance).toBeLessThanOrEqual(apres + 48 * HEURE_MS);
    });

    it('liste d’attente : aucune échéance — on ne réclame pas un versement pour une place qu’on n’a pas', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      const row = await ligne(session);
      expect(row?.status).toBe('liste d’attente');
      expect(row?.preuve_due_at).toBeNull();
    });

    it('corriger son inscription ne repousse PAS l’échéance', async () => {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      const premiere = (await ligne(session))?.preuve_due_at;

      await sql`
        UPDATE coureur SET preuve_due_at = TIMESTAMPTZ '2027-01-01T22:59:59.999Z'
        WHERE account_id = ${session.accountId}
      `;
      await submitInscription(session, validInput({ prenom: 'Yanis' }), { store });
      const apres = (await ligne(session))?.preuve_due_at;

      // L'échéance posée en base survit à la modification : elle n'est ni
      // recalculée, ni remise à la valeur d'origine.
      expect(apres?.toISOString()).toBe('2027-01-01T22:59:59.999Z');
      expect(apres?.toISOString()).not.toBe(premiere?.toISOString());
    });
  });

  /**
   * Délai glissant en heures (décision PO du 13/11/2026) : l'échéance part de
   * l'entrée en constitution, puis REDÉMARRE quand le dossier devient rempli
   * (décharge et règlement acceptés). Matrice de spec-delai-preuve-heures.md.
   */
  describe('délai glissant : échéance redémarrée à la validation des acceptations', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, delai_preuve_heures = 48`;
      await sql`DELETE FROM email_outbox`;
      await sql`DELETE FROM preuve`;
      await sql`DELETE FROM coureur`;
    });

    interface LigneDelai {
      id: string;
      status: string;
      preuve_due_at: Date | null;
      decharge_accepted_at: Date | null;
    }

    async function ligne(session: SessionRecord): Promise<LigneDelai> {
      const rows = await sql<LigneDelai[]>`
        SELECT id, status, preuve_due_at, decharge_accepted_at
        FROM coureur WHERE account_id = ${session.accountId}
      `;
      const row = rows[0];
      if (!row) {
        throw new Error('coureur absent en base');
      }
      return row;
    }

    async function accepter(session: SessionRecord): Promise<void> {
      await acceptDocuments(session, { decharge: true, reglement: true }, { store });
    }

    async function forcerEcheance(session: SessionRecord, echeance: Date): Promise<void> {
      await sql`
        UPDATE coureur SET preuve_due_at = ${echeance}
        WHERE account_id = ${session.accountId}
      `;
    }

    /** Coureur en liste d'attente (contingent plein), puis une place se libère. */
    async function enAttentePuisPlaceLibre(): Promise<SessionRecord> {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      expect((await ligne(session)).status).toBe('liste d’attente');
      expect((await ligne(session)).preuve_due_at).toBeNull();
      await sql`UPDATE edition SET capacite = 1`;
      return session;
    }

    async function attribuer(session: SessionRecord, maintenant: Date): Promise<void> {
      const resultat = await store.attribuerPlace({
        organisationId: session.organisationId,
        coureurId: (await ligne(session)).id,
        maintenant,
      });
      expect(resultat).toBe('attribuee');
    }

    async function emailsExpiration(): Promise<number> {
      const rows = await sql<{ n: number }[]>`
        SELECT count(*)::int AS n FROM email_outbox WHERE type = 'inscription_expiree'
      `;
      return rows[0]?.n ?? 0;
    }

    it('acceptations validées : l’échéance repart de l’acceptation (+ 48 h)', async () => {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      // Échéance provisoire rendue reconnaissable : le redémarrage doit la remplacer.
      await forcerEcheance(session, new Date(Date.now() + HEURE_MS));

      await accepter(session);

      const row = await ligne(session);
      expect(row.decharge_accepted_at).not.toBeNull();
      expect(row.preuve_due_at?.getTime()).toBe(
        (row.decharge_accepted_at as Date).getTime() + 48 * HEURE_MS,
      );
    });

    it('ré-acceptation (dossier déjà rempli) : l’échéance ne bouge plus', async () => {
      // Sinon un coureur garderait sa place indéfiniment en ré-acceptant.
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await accepter(session);
      const fixee = new Date('2027-01-01T10:00:00.000Z');
      await forcerEcheance(session, fixee);

      await accepter(session);

      expect((await ligne(session)).preuve_due_at?.toISOString()).toBe(fixee.toISOString());
    });

    it('acceptation APRÈS l’échéance provisoire, avant le balayage : pas de redémarrage, le dossier expire', async () => {
      // « Sans acceptations dans le délai, le dossier expire » : arriver après
      // l'échéance ne la ressuscite pas, même si le balayage n'est pas passé.
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      const depassee = new Date(Date.now() - MINUTE_MS);
      await forcerEcheance(session, depassee);

      await accepter(session);

      const row = await ligne(session);
      expect(row.decharge_accepted_at).not.toBeNull();
      expect(row.preuve_due_at?.toISOString()).toBe(depassee.toISOString());
      const bilan = await store.expirerInscriptionsEchues(new Date());
      expect(bilan.expirees).toBe(1);
      expect((await ligne(session)).status).toBe('expirée');
    });

    it('dossier en constitution sans échéance (antérieur à la règle) : l’acceptation ne lui en crée pas', async () => {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await sql`UPDATE coureur SET preuve_due_at = NULL WHERE account_id = ${session.accountId}`;

      await accepter(session);

      const row = await ligne(session);
      expect(row.status).toBe('en constitution');
      expect(row.decharge_accepted_at).not.toBeNull();
      expect(row.preuve_due_at).toBeNull();
    });

    it('jamais d’acceptations : expirée passé l’échéance provisoire, la place repart', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      const echeance = (await ligne(session)).preuve_due_at as Date;

      const avant = await store.expirerInscriptionsEchues(new Date(echeance.getTime() - 1000));
      expect(avant.expirees).toBe(0);
      const apres = await store.expirerInscriptionsEchues(new Date(echeance.getTime() + 1000));
      expect(apres.expirees).toBe(1);
      expect((await ligne(session)).status).toBe('expirée');

      const suivant = await createSession();
      await submitInscription(suivant, validInput(), { store });
      expect((await ligne(suivant)).status).toBe('en constitution');
    });

    it('attribution, acceptations déjà faites : échéance T + 48 h, que les acceptations ne repoussent pas', async () => {
      const session = await enAttentePuisPlaceLibre();
      // Acceptations conservées d'un cycle précédent (dossier repris puis mis en attente).
      await sql`
        UPDATE coureur
        SET decharge_accepted_at = now() - interval '3 days', decharge_version = 'v1',
            reglement_accepted_at = now() - interval '3 days', reglement_version = 'v1'
        WHERE account_id = ${session.accountId}
      `;
      const t = new Date();

      await attribuer(session, t);
      expect((await ligne(session)).preuve_due_at?.getTime()).toBe(t.getTime() + 48 * HEURE_MS);

      await accepter(session);
      expect((await ligne(session)).preuve_due_at?.getTime()).toBe(t.getTime() + 48 * HEURE_MS);
    });

    it('attribution sans acceptations : T + 48 h, puis T’ + 48 h à l’acceptation', async () => {
      const session = await enAttentePuisPlaceLibre();
      const t = new Date();

      await attribuer(session, t);
      expect((await ligne(session)).status).toBe('en constitution');
      expect((await ligne(session)).preuve_due_at?.getTime()).toBe(t.getTime() + 48 * HEURE_MS);

      await accepter(session);
      const row = await ligne(session);
      expect(row.preuve_due_at?.getTime()).toBe(
        (row.decharge_accepted_at as Date).getTime() + 48 * HEURE_MS,
      );
    });

    it('délai réglé en administration : appliqué à l’entrée comme au redémarrage', async () => {
      await sql`UPDATE edition SET delai_preuve_heures = 6`;
      const session = await createSession();
      const avant = Date.now();
      await submitInscription(session, validInput(), { store });
      const apres = Date.now();
      const provisoire = ((await ligne(session)).preuve_due_at as Date).getTime();
      expect(provisoire).toBeGreaterThanOrEqual(avant + 6 * HEURE_MS);
      expect(provisoire).toBeLessThanOrEqual(apres + 6 * HEURE_MS);

      await accepter(session);
      const row = await ligne(session);
      expect(row.preuve_due_at?.getTime()).toBe(
        (row.decharge_accepted_at as Date).getTime() + 6 * HEURE_MS,
      );
    });

    describe('surcharge de développement AZZEL_DELAI_PREUVE_MINUTES', () => {
      it('4 minutes en développement : inscription, attribution, reprise et acceptation à + 4 min', async () => {
        vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, '4');
        vi.stubEnv('NODE_ENV', 'development');

        // Formulaire envoyé.
        const coureur = await createSession();
        const avant = Date.now();
        await submitInscription(coureur, validInput(), { store });
        const apres = Date.now();
        const provisoire = ((await ligne(coureur)).preuve_due_at as Date).getTime();
        expect(provisoire).toBeGreaterThanOrEqual(avant + 4 * MINUTE_MS);
        expect(provisoire).toBeLessThanOrEqual(apres + 4 * MINUTE_MS);

        // Redémarrage à l'acceptation.
        await accepter(coureur);
        const acceptee = await ligne(coureur);
        expect(acceptee.preuve_due_at?.getTime()).toBe(
          (acceptee.decharge_accepted_at as Date).getTime() + 4 * MINUTE_MS,
        );

        // Attribution depuis la liste d'attente.
        await sql`UPDATE edition SET capacite = 1`;
        const attendeur = await createSession();
        await submitInscription(attendeur, validInput(), { store });
        expect((await ligne(attendeur)).status).toBe('liste d’attente');
        await sql`UPDATE edition SET capacite = 2`;
        const t = new Date();
        await attribuer(attendeur, t);
        expect((await ligne(attendeur)).preuve_due_at?.getTime()).toBe(t.getTime() + 4 * MINUTE_MS);
      });

      it('critère d’acceptation : inscrit, échéances lancées 4 minutes plus tard → expiré, email d’expiration enfilé, puis reprise à + 4 min', async () => {
        vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, '4');
        vi.stubEnv('NODE_ENV', 'development');
        const session = await createSession();
        await submitInscription(session, validInput(), { store });

        // Ce que fait inscriptions:echeances, à l'instant « 4 minutes plus tard ».
        const plusTard = new Date(Date.now() + 4 * MINUTE_MS + 1000);
        await store.enfilerRappelsPreuve(plusTard);
        const bilan = await store.expirerInscriptionsEchues(plusTard);

        expect(bilan.expirees).toBe(1);
        expect(bilan.emailsEnfiles).toBe(1);
        expect((await ligne(session)).status).toBe('expirée');
        expect(await emailsExpiration()).toBe(1);

        // Reprise après expiration : nouvelle échéance à + 4 min aussi.
        const avant = Date.now();
        await submitInscription(session, validInput(), { store });
        const apres = Date.now();
        const reprise = await ligne(session);
        expect(reprise.status).toBe('en constitution');
        expect((reprise.preuve_due_at as Date).getTime()).toBeGreaterThanOrEqual(avant + 4 * MINUTE_MS);
        expect((reprise.preuve_due_at as Date).getTime()).toBeLessThanOrEqual(apres + 4 * MINUTE_MS);
      });

      it('en production : ignorée, le délai en heures s’applique', async () => {
        vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, '4');
        vi.stubEnv('NODE_ENV', 'production');
        const session = await createSession();
        const avant = Date.now();
        await submitInscription(session, validInput(), { store });
        const apres = Date.now();
        const echeance = ((await ligne(session)).preuve_due_at as Date).getTime();
        expect(echeance).toBeGreaterThanOrEqual(avant + 48 * HEURE_MS);
        expect(echeance).toBeLessThanOrEqual(apres + 48 * HEURE_MS);
      });

      it('valeur invalide (abc, 0, -3, énorme) : ignorée', async () => {
        vi.stubEnv('NODE_ENV', 'development');
        for (const valeur of ['abc', '0', '-3', '99999999999999999999']) {
          vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, valeur);
          const session = await createSession();
          const avant = Date.now();
          await submitInscription(session, validInput(), { store });
          const apres = Date.now();
          const echeance = ((await ligne(session)).preuve_due_at as Date).getTime();
          expect(echeance, valeur).toBeGreaterThanOrEqual(avant + 48 * HEURE_MS);
          expect(echeance, valeur).toBeLessThanOrEqual(apres + 48 * HEURE_MS);
        }
      });

      it('sans NODE_ENV (script tsx : seed, seed:reset) : ignorée', async () => {
        vi.stubEnv(ENV_DELAI_PREUVE_MINUTES, '4');
        vi.stubEnv('NODE_ENV', '');
        const session = await createSession();
        const avant = Date.now();
        await submitInscription(session, validInput(), { store });
        const apres = Date.now();
        const echeance = ((await ligne(session)).preuve_due_at as Date).getTime();
        expect(echeance).toBeGreaterThanOrEqual(avant + 48 * HEURE_MS);
        expect(echeance).toBeLessThanOrEqual(apres + 48 * HEURE_MS);
      });
    });
  });

  describe('balayage des échéances dépassées', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, delai_preuve_heures = 48`;
      await sql`DELETE FROM email_outbox`;
      await sql`DELETE FROM preuve`;
      await sql`DELETE FROM coureur`;
    });

    /** Inscrit, puis force l'échéance dans le passé. */
    async function inscritEchu(decalageMs: number): Promise<SessionRecord> {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await sql`
        UPDATE coureur
        SET preuve_due_at = ${new Date(Date.now() + decalageMs)}
        WHERE account_id = ${session.accountId}
      `;
      return session;
    }

    async function statutDe(session: SessionRecord): Promise<string | null> {
      const rows = await sql<{ status: string }[]>`
        SELECT status FROM coureur WHERE account_id = ${session.accountId}
      `;
      return rows[0]?.status ?? null;
    }

    it('échéance dépassée sans preuve : expirée, et la place est rendue', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const retardataire = await inscritEchu(-1000);

      const bilan = await store.expirerInscriptionsEchues(new Date());
      expect(bilan.expirees).toBe(1);
      expect(await statutDe(retardataire)).toBe('expirée');

      // La place libérée profite au suivant : c'est tout l'intérêt.
      const suivant = await createSession();
      await submitInscription(suivant, validInput(), { store });
      expect(await statutDe(suivant)).toBe('en constitution');
    });

    it('échéance à venir : intouchée', async () => {
      const aLheure = await inscritEchu(60_000);
      const bilan = await store.expirerInscriptionsEchues(new Date());
      expect(bilan.expirees).toBe(0);
      expect(await statutDe(aLheure)).toBe('en constitution');
    });

    it('preuve déposée : jamais expirée, même après l’échéance', async () => {
      // La règle porte sur le DÉPÔT de la preuve, pas sur sa validation par
      // l'équipe : un dossier déposé à temps ne doit pas sauter parce que
      // personne ne l'a encore regardé.
      const session = await inscritEchu(-1000);
      const coureurs = await sql<{ id: string; organisation_id: string }[]>`
        SELECT id, organisation_id FROM coureur WHERE account_id = ${session.accountId}
      `;
      const coureur = coureurs[0];
      await sql`
        INSERT INTO preuve (organisation_id, coureur_id, storage_key, mime, size_bytes, sha256, status)
        VALUES (${coureur!.organisation_id}, ${coureur!.id}, 'k', 'image/jpeg', 1024, 'abc', 'active')
      `;
      const bilan = await store.expirerInscriptionsEchues(new Date());
      expect(bilan.expirees).toBe(0);
      expect(await statutDe(session)).toBe('en constitution');
    });

    it('rejeu du balayage : aucun doublon, aucun second email', async () => {
      await inscritEchu(-1000);
      const premier = await store.expirerInscriptionsEchues(new Date());
      const second = await store.expirerInscriptionsEchues(new Date());
      expect(premier.expirees).toBe(1);
      expect(second.expirees).toBe(0);

      const emails = await sql<{ count: number }[]>`
        SELECT count(*)::int AS count FROM email_outbox WHERE type = 'inscription_expiree'
      `;
      expect(emails[0]?.count).toBe(1);
    });

    it('un dossier en liste d’attente n’expire jamais : il n’a pas d’échéance', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      const bilan = await store.expirerInscriptionsEchues(new Date());
      expect(bilan.expirees).toBe(0);
      expect(await statutDe(session)).toBe('liste d’attente');
    });

    it('la date du constat est enregistrée — sinon impossible de répondre à qui conteste', async () => {
      const session = await inscritEchu(-1000);
      const instant = new Date('2027-04-01T10:00:00Z');
      await store.expirerInscriptionsEchues(instant);
      const rows = await sql<{ expired_at: Date | null }[]>`
        SELECT expired_at FROM coureur WHERE account_id = ${session.accountId}
      `;
      expect(rows[0]?.expired_at?.toISOString()).toBe(instant.toISOString());
    });
  });

  describe('rappel de la veille', () => {
    afterEach(async () => {
      await sql`DELETE FROM email_outbox`;
      await sql`DELETE FROM preuve`;
      await sql`DELETE FROM coureur`;
    });

    async function inscritAvecEcheance(dansMs: number): Promise<SessionRecord> {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await sql`
        UPDATE coureur SET preuve_due_at = ${new Date(Date.now() + dansMs)}
        WHERE account_id = ${session.accountId}
      `;
      return session;
    }

    async function rappels(): Promise<number> {
      const rows = await sql<{ count: number }[]>`
        SELECT count(*)::int AS count FROM email_outbox WHERE type = 'rappel_preuve'
      `;
      return rows[0]?.count ?? 0;
    }

    it('échéance dans 20 heures : rappel enfilé', async () => {
      await inscritAvecEcheance(20 * 3600 * 1000);
      expect(await store.enfilerRappelsPreuve(new Date())).toBe(1);
      expect(await rappels()).toBe(1);
    });

    it('échéance dans 40 heures : trop tôt, aucun rappel', async () => {
      await inscritAvecEcheance(40 * 3600 * 1000);
      expect(await store.enfilerRappelsPreuve(new Date())).toBe(0);
    });

    it('échéance déjà passée : plus un rappel mais une expiration', async () => {
      await inscritAvecEcheance(-3600 * 1000);
      expect(await store.enfilerRappelsPreuve(new Date())).toBe(0);
    });

    it('un cron horaire ne doit pas envoyer vingt-quatre emails : un seul rappel', async () => {
      await inscritAvecEcheance(20 * 3600 * 1000);
      for (let passage = 0; passage < 5; passage += 1) {
        await store.enfilerRappelsPreuve(new Date());
      }
      expect(await rappels()).toBe(1);
    });

    it('preuve déjà déposée : aucun rappel — il n’y a plus rien à rappeler', async () => {
      const session = await inscritAvecEcheance(20 * 3600 * 1000);
      const coureurs = await sql<{ id: string; organisation_id: string }[]>`
        SELECT id, organisation_id FROM coureur WHERE account_id = ${session.accountId}
      `;
      const coureur = coureurs[0];
      await sql`
        INSERT INTO preuve (organisation_id, coureur_id, storage_key, mime, size_bytes, sha256, status)
        VALUES (${coureur!.organisation_id}, ${coureur!.id}, 'k', 'image/jpeg', 1024, 'abc', 'active')
      `;
      expect(await store.enfilerRappelsPreuve(new Date())).toBe(0);
    });
  });

  describe('contingent d’hébergement', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, capacite_hebergement = 200`;
      await sql`DELETE FROM coureur`;
    });

    async function hebergementDe(session: SessionRecord): Promise<boolean | null> {
      const rows = await sql<{ hebergement: boolean }[]>`
        SELECT hebergement FROM coureur WHERE account_id = ${session.accountId}
      `;
      return rows[0]?.hebergement ?? null;
    }

    it('option demandée, lit disponible : accordée', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(session)).toBe(true);
    });

    it('option non demandée : pas d’hébergement', async () => {
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      expect(await hebergementDe(session)).toBe(false);
    });

    it('le dernier lit n’est attribué QU’UNE fois sur dix demandes simultanées', async () => {
      await sql`UPDATE edition SET capacite_hebergement = 1`;
      const sessions = await Promise.all(Array.from({ length: 10 }, () => createSession()));
      await Promise.all(
        sessions.map((session) =>
          submitInscription(session, validInput({ hebergement: 'oui' }), { store }),
        ),
      );
      const accordes = await Promise.all(sessions.map(hebergementDe));
      expect(accordes.filter(Boolean)).toHaveLength(1);
    });

    it('hébergement complet : l’inscription passe quand même, sans le lit', async () => {
      await sql`UPDATE edition SET capacite_hebergement = 0`;
      const session = await createSession();
      await submitInscription(session, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(session)).toBe(false);
      const rows = await sql<{ status: string }[]>`
        SELECT status FROM coureur WHERE account_id = ${session.accountId}
      `;
      expect(rows[0]?.status).toBe('en constitution');
    });

    it('un dossier expiré rend son lit', async () => {
      await sql`UPDATE edition SET capacite_hebergement = 1`;
      const premier = await createSession();
      await submitInscription(premier, validInput({ hebergement: 'oui' }), { store });
      await sql`
        UPDATE coureur SET status = 'expirée', expired_at = now()
        WHERE account_id = ${premier.accountId}
      `;
      const suivant = await createSession();
      await submitInscription(suivant, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(suivant)).toBe(true);
    });

    it('contingent abaissé à zéro : le détenteur perd son lit à son prochain envoi', async () => {
      // Comportement vérifié pour la recette (étape 6.9) : le contingent fait
      // autorité à CHAQUE enregistrement, il n'est pas acquis une fois pour
      // toutes. À connaître avant d'abaisser le contingent en cours de route.
      await sql`UPDATE edition SET capacite_hebergement = 1`;
      const session = await createSession();
      await submitInscription(session, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(session)).toBe(true);

      await sql`UPDATE edition SET capacite_hebergement = 0`;
      await submitInscription(session, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(session)).toBe(false);
    });

    it('renoncer à l’hébergement libère le lit pour un autre', async () => {
      await sql`UPDATE edition SET capacite_hebergement = 1`;
      const session = await createSession();
      await submitInscription(session, validInput({ hebergement: 'oui' }), { store });
      await submitInscription(session, validInput(), { store });
      expect(await hebergementDe(session)).toBe(false);

      const autre = await createSession();
      await submitInscription(autre, validInput({ hebergement: 'oui' }), { store });
      expect(await hebergementDe(autre)).toBe(true);
    });
  });

  describe('provenance et hébergement hors Tizi Ouzou', () => {
    afterEach(async () => {
      await sql`DELETE FROM coureur`;
    });

    async function provenanceDe(
      session: SessionRecord,
    ): Promise<{ wilaya: string | null; pays: string | null; hebergement: boolean } | null> {
      const rows = await sql<{ wilaya: string | null; pays: string | null; hebergement: boolean }[]>`
        SELECT wilaya, pays, hebergement FROM coureur WHERE account_id = ${session.accountId}
      `;
      return rows[0] ?? null;
    }

    it('hors Tizi Ouzou + hébergement : inscrit avec hébergement, wilaya enregistrée', async () => {
      const session = await createSession();
      const summary = await submitInscription(
        session,
        validInput({ wilaya: '16', hebergement: 'oui' }),
        { store },
      );
      expect(summary.wilaya).toBe('16');
      expect(summary.pays).toBeNull();
      expect(await provenanceDe(session)).toEqual({ wilaya: '16', pays: null, hebergement: true });
    });

    it('Tizi Ouzou + hébergement : refus nommé sur hebergement, aucun coureur créé', async () => {
      const session = await createSession();
      const error = await submitInscription(
        session,
        validInput({ wilaya: '15', hebergement: 'oui' }),
        { store },
      ).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(InvalidFieldsError);
      expect(Object.keys((error as InvalidFieldsError).fields)).toEqual(['hebergement']);
      expect(await provenanceDe(session)).toBeNull();
    });

    it('Tizi Ouzou sans hébergement : inscrit', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ wilaya: '15' }), { store });
      expect(await provenanceDe(session)).toEqual({ wilaya: '15', pays: null, hebergement: false });
    });

    it('« Étranger » (ETR) : refus nommé sur wilaya, aucun coureur créé (édition nationale)', async () => {
      const session = await createSession();
      const error = await submitInscription(
        session,
        validInput({ wilaya: 'ETR', pays: 'FR' }),
        { store },
      ).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(InvalidFieldsError);
      expect(Object.keys((error as InvalidFieldsError).fields)).toEqual(['wilaya']);
      expect(await provenanceDe(session)).toBeNull();
    });

    it('pays envoyé hors étranger : inscrit, pays NULL', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ wilaya: '16', pays: 'FR' }), { store });
      expect(await provenanceDe(session)).toEqual({ wilaya: '16', pays: null, hebergement: false });
    });

    it('dossier « Étranger » antérieur : choisir une wilaya à la modification efface le pays', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ wilaya: '06' }), { store });
      // Dossier saisi quand « Étranger » était encore proposé.
      await sql`UPDATE coureur SET wilaya = 'ETR', pays = 'CA' WHERE account_id = ${session.accountId}`;
      await submitInscription(session, validInput({ wilaya: '06', pays: 'CA' }), { store });
      expect(await provenanceDe(session)).toEqual({ wilaya: '06', pays: null, hebergement: false });
    });

    it('dossier antérieur avec hébergement et sans wilaya : intact, puis Tizi Ouzou sans hébergement à la modification', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ wilaya: '16', hebergement: 'oui' }), { store });
      // Dossier saisi avant la question : aucune remise en cause automatique.
      await sql`UPDATE coureur SET wilaya = NULL WHERE account_id = ${session.accountId}`;
      expect(await provenanceDe(session)).toEqual({ wilaya: null, pays: null, hebergement: true });
      const relu = await getInscriptionState(session, { store });
      expect(relu.coureur?.wilaya).toBeNull();

      await submitInscription(session, validInput({ wilaya: '15', hebergement: '' }), { store });
      expect(await provenanceDe(session)).toEqual({ wilaya: '15', pays: null, hebergement: false });
    });

    it('la base refuse ce que le domaine refuse (CHECK 0044)', async () => {
      const session = await createSession();
      await submitInscription(session, validInput({ wilaya: '16', hebergement: 'oui' }), { store });
      const tenter = (requete: Promise<unknown>) =>
        requete.then(
          () => null,
          (caught: { code?: string; constraint_name?: string }) => caught.constraint_name ?? caught.code,
        );
      const compte = session.accountId;
      expect(await tenter(sql`UPDATE coureur SET wilaya = '15' WHERE account_id = ${compte}`)).toBe(
        'coureur_hebergement_hors_tizi_check',
      );
      expect(await tenter(sql`UPDATE coureur SET wilaya = '70' WHERE account_id = ${compte}`)).toBe(
        'coureur_wilaya_check',
      );
      expect(await tenter(sql`UPDATE coureur SET pays = 'FR' WHERE account_id = ${compte}`)).toBe(
        'coureur_pays_etranger_check',
      );
      expect(await tenter(sql`UPDATE coureur SET wilaya = 'ETR' WHERE account_id = ${compte}`)).toBe(
        'coureur_pays_etranger_check',
      );
      expect(
        await tenter(sql`UPDATE coureur SET wilaya = 'ETR', pays = 'DZ' WHERE account_id = ${compte}`),
      ).toBe('coureur_pays_check');
      expect(
        await tenter(sql`UPDATE coureur SET wilaya = NULL, pays = 'FR' WHERE account_id = ${compte}`),
      ).toBe('coureur_pays_etranger_check');
      // Les cas permis passent.
      expect(
        await tenter(sql`UPDATE coureur SET wilaya = 'ETR', pays = 'FR' WHERE account_id = ${compte}`),
      ).toBeNull();
      expect(
        await tenter(sql`UPDATE coureur SET wilaya = NULL, pays = NULL WHERE account_id = ${compte}`),
      ).toBeNull();
    });

    it('migration 0044 rejouée telle quelle : sans erreur (idempotente)', async () => {
      const fichier = path.join(
        MIGRATION_DIRS.find((dir) => dir.endsWith(path.join('inscriptions', 'migrations'))) ?? '',
        '0044_wilaya_pays.sql',
      );
      const contenu = await readFile(fichier, 'utf8');
      await sql.unsafe(contenu);
      await sql.unsafe(contenu);
      const contraintes = await sql<{ conname: string }[]>`
        SELECT conname FROM pg_constraint
        WHERE conrelid = 'coureur'::regclass AND conname IN (
          'coureur_wilaya_check', 'coureur_pays_check',
          'coureur_pays_etranger_check', 'coureur_hebergement_hors_tizi_check'
        ) ORDER BY conname
      `;
      expect(contraintes.map((row) => row.conname)).toEqual([
        'coureur_hebergement_hors_tizi_check',
        'coureur_pays_check',
        'coureur_pays_etranger_check',
        'coureur_wilaya_check',
      ]);
    });
  });

  describe('réglages d’édition et liste d’attente (administration)', () => {
    afterEach(async () => {
      await sql`UPDATE edition SET capacite = 600, seuil_affichage_places = 200, capacite_hebergement = 200, prix_dossard_da = 2000, prix_hebergement_da = 1500, delai_preuve_heures = 48, date_course_publique = 0`;
      await sql`DELETE FROM edition_reglage_journal`;
      await sql`DELETE FROM coureur`;
    });

    async function editionId(): Promise<string> {
      const rows = await sql<{ id: string }[]>`SELECT id FROM edition LIMIT 1`;
      return rows[0]!.id;
    }

    async function organisationId(): Promise<string> {
      const rows = await sql<{ id: string }[]>`SELECT id FROM organisation WHERE slug = 'ait-aissi'`;
      return rows[0]!.id;
    }

    it('relever la capacité : valeur appliquée et changement journalisé', async () => {
      const session = await createSession();
      await store.updateReglagesEdition({
        organisationId: await organisationId(),
        editionId: await editionId(),
        accountId: session.accountId,
        reglages: { capacite: 1000 },
      });
      const rows = await sql<{ capacite: number }[]>`SELECT capacite FROM edition LIMIT 1`;
      expect(rows[0]?.capacite).toBe(1000);

      const journal = await sql<
        { champ: string; ancienne_valeur: number; nouvelle_valeur: number }[]
      >`SELECT champ, ancienne_valeur, nouvelle_valeur FROM edition_reglage_journal`;
      expect(journal).toEqual([
        { champ: 'capacite', ancienne_valeur: 600, nouvelle_valeur: 1000 },
      ]);
    });

    it('la date de course est cachée par défaut : une édition neuve ne divulgue rien', async () => {
      const rows = await sql<{ date_course_publique: number }[]>`
        SELECT date_course_publique FROM edition LIMIT 1
      `;
      expect(rows[0]?.date_course_publique).toBe(0);
    });

    it('publier la date : appliqué, journalisé, et la contrainte refuse tout autre entier', async () => {
      const session = await createSession();
      const edition = await store.updateReglagesEdition({
        organisationId: await organisationId(),
        editionId: await editionId(),
        accountId: session.accountId,
        reglages: { dateCoursePublique: 1 },
      });
      expect(edition.dateCoursePublique).toBe(true);

      const journal = await sql<{ champ: string; ancienne_valeur: number; nouvelle_valeur: number }[]>`
        SELECT champ, ancienne_valeur, nouvelle_valeur FROM edition_reglage_journal
      `;
      expect(journal).toEqual([
        { champ: 'dateCoursePublique', ancienne_valeur: 0, nouvelle_valeur: 1 },
      ]);

      await expect(sql`UPDATE edition SET date_course_publique = 2`).rejects.toThrow();
    });

    it('la lecture publique de l’accueil suit le réglage', async () => {
      const lecture = await store.readDefaultOrgDateCourse();
      expect(lecture?.publique).toBe(false);
      await sql`UPDATE edition SET date_course_publique = 1`;
      expect((await store.readDefaultOrgDateCourse())?.publique).toBe(true);
    });

    it('une ligne PAR CHAMP modifié : un champ inchangé ne laisse aucune trace', async () => {
      const session = await createSession();
      await store.updateReglagesEdition({
        organisationId: await organisationId(),
        editionId: await editionId(),
        accountId: session.accountId,
        // capacite inchangée, seuil modifié : une seule ligne attendue.
        reglages: { capacite: 600, seuilAffichagePlaces: 150 },
      });
      const journal = await sql<{ champ: string }[]>`
        SELECT champ FROM edition_reglage_journal
      `;
      expect(journal.map((l) => l.champ)).toEqual(['seuilAffichagePlaces']);
    });

    it('délai de preuve à 72 heures : appliqué, journalisé, et la base refuse 0 comme 721', async () => {
      const session = await createSession();
      const edition = await store.updateReglagesEdition({
        organisationId: await organisationId(),
        editionId: await editionId(),
        accountId: session.accountId,
        reglages: { delaiPreuveHeures: 72 },
      });
      expect(edition.delaiPreuveHeures).toBe(72);
      expect((await store.findCurrentEdition(await organisationId()))?.delaiPreuveHeures).toBe(72);

      const journal = await sql<{ champ: string; ancienne_valeur: number; nouvelle_valeur: number }[]>`
        SELECT champ, ancienne_valeur, nouvelle_valeur FROM edition_reglage_journal
      `;
      expect(journal).toEqual([
        { champ: 'delaiPreuveHeures', ancienne_valeur: 48, nouvelle_valeur: 72 },
      ]);

      // Défense en profondeur (CHECK 0045), au-delà de la validation du service.
      await expect(sql`UPDATE edition SET delai_preuve_heures = 0`).rejects.toThrow();
      await expect(sql`UPDATE edition SET delai_preuve_heures = 721`).rejects.toThrow();
      // La contrainte commune des réglages a survécu à la suppression de la colonne en jours.
      await expect(sql`UPDATE edition SET capacite = -1`).rejects.toThrow();
    });

    it('message de clôture : écrit, relu par findCurrentEdition, vidé en null, et la base refuse 161 caractères', async () => {
      const organisationIdValue = await organisationId();
      const edition = await editionId();
      expect((await store.findCurrentEdition(organisationIdValue))?.messageCloture).toBeNull();

      await store.updateMessageCloture({
        organisationId: organisationIdValue,
        editionId: edition,
        message: 'Clôture prévue en février, date à confirmer.',
      });
      expect((await store.findCurrentEdition(organisationIdValue))?.messageCloture).toBe(
        'Clôture prévue en février, date à confirmer.',
      );

      await store.updateMessageCloture({
        organisationId: organisationIdValue,
        editionId: edition,
        message: null,
      });
      expect((await store.findCurrentEdition(organisationIdValue))?.messageCloture).toBeNull();

      // Défense en profondeur (CHECK 0047), au-delà de la validation du service.
      await expect(
        sql`UPDATE edition SET message_cloture = ${'x'.repeat(161)}`,
      ).rejects.toThrow();
      await sql`UPDATE edition SET message_cloture = ${'x'.repeat(160)}`;
    });

    it('téléphone d’assistance : écrit, relu (session et lecture publique), vidé en null, et la base refuse 33 caractères', async () => {
      const organisationIdValue = await organisationId();
      const edition = await editionId();
      expect((await store.findCurrentEdition(organisationIdValue))?.telephoneAssistance).toBeNull();
      expect(await store.readDefaultOrgTelephoneAssistance()).toBeNull();

      await store.updateTelephoneAssistance({
        organisationId: organisationIdValue,
        editionId: edition,
        telephone: '+213 555 111 222',
      });
      expect((await store.findCurrentEdition(organisationIdValue))?.telephoneAssistance).toBe(
        '+213 555 111 222',
      );
      expect(await store.readDefaultOrgTelephoneAssistance()).toBe('+213 555 111 222');

      await store.updateTelephoneAssistance({
        organisationId: organisationIdValue,
        editionId: edition,
        telephone: null,
      });
      expect((await store.findCurrentEdition(organisationIdValue))?.telephoneAssistance).toBeNull();

      // Défense en profondeur (CHECK 0050), au-delà de la validation du service.
      await expect(
        sql`UPDATE edition SET telephone_assistance = ${'1'.repeat(33)}`,
      ).rejects.toThrow();
      await sql`UPDATE edition SET telephone_assistance = ${'1'.repeat(32)}`;
    });

    it('réglage hors bornes envoyé par l’écran : refus nommé, rien ne change', async () => {
      const organisateur = { ...(await createSession()), role: 'organisateur' as const };
      for (const valeur of [0, 721]) {
        const error = await updateReglagesAdmin(
          organisateur,
          { delaiPreuveHeures: valeur, capacite: 900 },
          { store },
        ).catch((caught: unknown) => caught);
        expect(error, String(valeur)).toBeInstanceOf(ReglagesInvalidesError);
        expect((error as ReglagesInvalidesError).fields).toHaveProperty('delaiPreuveHeures');
      }
      const rows = await sql<{ capacite: number; delai_preuve_heures: number }[]>`
        SELECT capacite, delai_preuve_heures FROM edition LIMIT 1
      `;
      expect(rows[0]).toEqual({ capacite: 600, delai_preuve_heures: 48 });
      const journal = await sql`SELECT 1 FROM edition_reglage_journal`;
      expect(journal).toHaveLength(0);
    });

    it('historique : une ligne de l’ancien délai en jours reste lisible, valeurs non converties', async () => {
      const organisateur = await createSession();
      await sql`
        INSERT INTO edition_reglage_journal (
          organisation_id, edition_id, champ, ancienne_valeur, nouvelle_valeur, modifie_par
        )
        VALUES (
          ${await organisationId()}, ${await editionId()}, 'delaiPreuveJours', 2, 3,
          ${organisateur.accountId}
        )
      `;
      const etat = await getReglagesAdmin(organisateur, { store });
      expect(etat.journal).toHaveLength(1);
      expect(etat.journal[0]).toMatchObject({
        champ: 'delaiPreuveJours',
        libelle: 'Délai de dépôt de la preuve (jours, ancien réglage)',
        ancienneValeur: 2,
        nouvelleValeur: 3,
      });
      expect(etat.reglages.delaiPreuveHeures).toBe(48);
    });

    it('liste d’attente : ordonnée par ancienneté d’inscription', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const premier = await createSession();
      await submitInscription(premier, validInput({ prenom: 'Premier' }), { store });
      const second = await createSession();
      await submitInscription(second, validInput({ prenom: 'Second' }), { store });

      const attente = await store.listListeAttente(await editionId(), await organisationId());
      expect(attente.map((c) => c.prenom)).toEqual(['Premier', 'Second']);
    });

    it('attribuer une place : le coureur passe en constitution avec une échéance neuve', async () => {
      await sql`UPDATE edition SET capacite = 0`;
      const session = await createSession();
      await submitInscription(session, validInput(), { store });
      await sql`UPDATE edition SET capacite = 1`;

      const attente = await store.listListeAttente(await editionId(), await organisationId());
      const resultat = await store.attribuerPlace({
        organisationId: await organisationId(),
        coureurId: attente[0]!.id,
        maintenant: new Date(),
      });
      expect(resultat).toBe('attribuee');

      const rows = await sql<{ status: string; preuve_due_at: Date | null }[]>`
        SELECT status, preuve_due_at FROM coureur WHERE account_id = ${session.accountId}
      `;
      expect(rows[0]?.status).toBe('en constitution');
      // Le délai repart de l'attribution : le coureur n'est pas puni de son attente.
      expect(rows[0]?.preuve_due_at).not.toBeNull();
    });

    it('attribuer sans place libre : refusé, le coureur reste en attente', async () => {
      await sql`UPDATE edition SET capacite = 1`;
      const occupant = await createSession();
      await submitInscription(occupant, validInput(), { store });
      const attendeur = await createSession();
      await submitInscription(attendeur, validInput(), { store });

      const attente = await store.listListeAttente(await editionId(), await organisationId());
      const resultat = await store.attribuerPlace({
        organisationId: await organisationId(),
        coureurId: attente[0]!.id,
        maintenant: new Date(),
      });
      expect(resultat).toBe('complet');

      const rows = await sql<{ status: string }[]>`
        SELECT status FROM coureur WHERE account_id = ${attendeur.accountId}
      `;
      expect(rows[0]?.status).toBe('liste d’attente');
    });
  });

  it('migrations : toutes appliquées avec les seeds attendus', async () => {
    const rows =
      await sql`SELECT name FROM schema_migrations ORDER BY name`;
    // Liste dérivée des fichiers plutôt qu'écrite en dur : chaque story ajoute une
    // migration, et une liste figée ici fait échouer la suite pour une raison sans rapport.
    expect(rows.map((row) => row.name)).toEqual(await listMigrationFiles());

    const editions = await sql`
      SELECT name, race_date::text AS race_date, registration_closes_at
      FROM edition WHERE slug = '2027'
    `;
    const edition = editions[0];
    expect(edition?.name).toBe('Édition 2027');
    expect(edition?.race_date).toBe(RACE_DATE);
    expect(edition?.registration_closes_at.toISOString()).toBe('2027-03-16T22:59:59.000Z');

    const epreuves = await sql`
      SELECT slug, distance_km::float8 AS distance_km FROM epreuve ORDER BY distance_km DESC
    `;
    // Migrations 0040 et 0052 : chaque épreuve s'aligne sur SON relevé GPX —
    // la longue 28,0 km, la moyenne 13,0 km depuis qu'elle a son propre tracé
    // (0040 l'avait laissée à 12,0, faute de relevé court). Les noms ne portent
    // plus la distance.
    expect(epreuves).toEqual([
      { slug: 'longue', distance_km: 28 },
      { slug: 'moyenne', distance_km: 13 },
    ]);

    const documents = await sql`
      SELECT slug, version, content FROM document ORDER BY slug
    `;
    expect(documents.map((row) => row.slug)).toEqual(['decharge', 'reglement']);
    // Migrations 0048 et 0049 : les textes définitifs du comité d'organisation
    // remplacent les textes provisoires de 0003, version v2. 0055 ajoute au
    // règlement l'article « Changement de parcours » : v3.
    for (const document of documents) {
      expect(document.version).toBe(document.slug === 'reglement' ? 'v3' : 'v2');
      expect(document.content).not.toContain('TEXTE PROVISOIRE');
      expect(document.content).toContain('TRAIL AÏT AÏSSI – 2ᵉ ÉDITION 2027');
    }
    const reglement = documents.find((row) => row.slug === 'reglement');
    expect(reglement?.content).toContain('ARTICLE 5 – CHANGEMENT DE PARCOURS');
    expect(reglement?.content).toContain('ARTICLE 15 – ACCEPTATION DU RÈGLEMENT');

    const colonnes = await sql`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'coureur' AND column_name IN (
        'decharge_accepted_at', 'decharge_version',
        'reglement_accepted_at', 'reglement_version'
      ) ORDER BY column_name
    `;
    expect(colonnes.map((row) => row.column_name)).toEqual([
      'decharge_accepted_at',
      'decharge_version',
      'reglement_accepted_at',
      'reglement_version',
    ]);
  });

  it('migration 0045 : jours × 24 en heures (bornés à 1 et 720), colonne en jours supprimée, échéances intactes, rejouable', async () => {
    const fichier = path.join(
      MIGRATION_DIRS.find((dir) => dir.endsWith(path.join('inscriptions', 'migrations'))) ?? '',
      '0045_delai_preuve_heures.sql',
    );
    const contenu = await readFile(fichier, 'utf8');
    const session = await createSession();
    await submitInscription(session, validInput(), { store });
    const posee = new Date('2027-01-01T22:59:59.999Z');
    await sql`UPDATE coureur SET preuve_due_at = ${posee} WHERE account_id = ${session.accountId}`;

    // [jours d'avant 0045, heures attendues] : cas courant, 0 jour (0 h que
    // la contrainte refuse → 1 h), 40 jours (960 h → plafond 720 h).
    const cas: [number, number][] = [
      [2, 48],
      [0, 1],
      [40, 720],
    ];
    try {
      for (const [jours, heures] of cas) {
        // Situation d'avant 0045 : l'édition réglée en jours. Le `try` couvre
        // dès l'ajout de la colonne, pour qu'un échec ne la laisse pas en base.
        await sql.unsafe(
          `ALTER TABLE edition ADD COLUMN delai_preuve_jours integer NOT NULL DEFAULT ${jours}`,
        );
        await sql`UPDATE edition SET delai_preuve_heures = 5`;

        await sql.unsafe(contenu);
        await sql.unsafe(contenu);

        const editions = await sql<{ delai_preuve_heures: number }[]>`
          SELECT delai_preuve_heures FROM edition
        `;
        expect(editions.map((row) => row.delai_preuve_heures), `${jours} jours`).toEqual([heures]);
        const colonnes = await sql`
          SELECT column_name FROM information_schema.columns
          WHERE table_name = 'edition' AND column_name = 'delai_preuve_jours'
        `;
        expect(colonnes, `${jours} jours`).toHaveLength(0);
      }
      const contraintes = await sql<{ conname: string }[]>`
        SELECT conname FROM pg_constraint
        WHERE conrelid = 'edition'::regclass
          AND conname IN ('edition_reglages_check', 'edition_delai_preuve_heures_check')
        ORDER BY conname
      `;
      expect(contraintes.map((row) => row.conname)).toEqual([
        'edition_delai_preuve_heures_check',
        'edition_reglages_check',
      ]);
      const coureurs = await sql<{ preuve_due_at: Date }[]>`
        SELECT preuve_due_at FROM coureur WHERE account_id = ${session.accountId}
      `;
      expect(coureurs[0]?.preuve_due_at.toISOString()).toBe(posee.toISOString());
    } finally {
      await sql`ALTER TABLE edition DROP COLUMN IF EXISTS delai_preuve_jours`;
      await sql`UPDATE edition SET delai_preuve_heures = 48`;
      await sql`DELETE FROM coureur`;
    }
  });

  it('migrations idempotentes : re-exécution sans erreur ni doublon', async () => {
    const applied = await applyAllMigrations(sql);
    expect(applied).toEqual([]);
    const rows = await sql`SELECT count(*)::int AS count FROM schema_migrations`;
    expect(rows[0]?.count).toBe((await listMigrationFiles()).length);
  });

  it('inscription complète : coureur créé, rattaché édition/épreuve/organisation', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });

    expect(summary.epreuve).toBe('longue');
    expect(summary.age).toBe(36);
    expect(summary.categorie).toBe('Senior');
    expect(summary.status).toBe('en constitution');

    const rows = await sql`
      SELECT organisation_id, edition_id, epreuve_id, first_name, phone, tshirt_size
      FROM coureur WHERE account_id = ${session.accountId}
    `;
    const row = rows[0];
    expect(row?.organisation_id).toBe(session.organisationId);
    expect(row?.first_name).toBe('Yani');
    expect(row?.phone).toBe('+213555010203');
    expect(row?.tshirt_size).toBe('M');
  });

  it('formulaire incomplet : chaque champ nommé, aucun coureur créé', async () => {
    const session = await createSession();
    const error = await submitInscription(session, { prenom: 'Yani' }, { store }).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(InvalidFieldsError);
    expect(Object.keys((error as InvalidFieldsError).fields).sort()).toEqual(
      ['epreuve', 'nom', 'telephone', 'contactUrgenceNom', 'contactUrgenceTelephone', 'dateNaissance', 'tailleTshirt', 'genre', 'wilaya'].sort(),
    );
    const rows = await sql`SELECT count(*)::int AS count FROM coureur WHERE account_id = ${session.accountId}`;
    expect(rows[0]?.count).toBe(0);
  });

  it('date de naissance absurde : moins de 18 ans ou plus de 100 ans refusés', async () => {
    const jeune = await createSession();
    await expect(
      submitInscription(jeune, validInput({ dateNaissance: '2020-06-01' }), { store }),
    ).rejects.toBeInstanceOf(InvalidFieldsError);

    const doyen = await createSession();
    await expect(
      submitInscription(doyen, validInput({ dateNaissance: '1910-06-01' }), { store }),
    ).rejects.toBeInstanceOf(InvalidFieldsError);
  });

  it('après clôture : refus avec message explicite, aucun coureur créé', async () => {
    const session = await createSession();
    await sql`UPDATE edition SET registration_closes_at = now() - interval '1 day'`;
    await expect(submitInscription(session, validInput(), { store })).rejects.toBeInstanceOf(
      RegistrationClosedError,
    );
    const rows =
      await sql`SELECT count(*)::int AS count FROM coureur WHERE account_id = ${session.accountId}`;
    expect(rows[0]?.count).toBe(0);
  });

  it('double soumission non validée : mise à jour sans doublon', async () => {
    const session = await createSession();
    await submitInscription(session, validInput(), { store });
    const updated = await submitInscription(
      session,
      validInput({ epreuve: 'moyenne', tailleTshirt: 'XL' }),
      { store },
    );

    expect(updated.epreuve).toBe('moyenne');
    expect(updated.tailleTshirt).toBe('XL');

    const rows = await sql`
      SELECT count(*)::int AS count FROM coureur WHERE account_id = ${session.accountId}
    `;
    expect(rows[0]?.count).toBe(1);
  });

  it('dossier déjà validé : modification refusée, ligne inchangée', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    await sql`UPDATE coureur SET status = 'validé' WHERE id = ${summary.id}`;

    await expect(
      submitInscription(session, validInput({ epreuve: 'moyenne' }), { store }),
    ).rejects.toBeInstanceOf(DossierValidatedError);

    const rows = await sql`
      SELECT e.slug FROM coureur c JOIN epreuve e ON e.id = c.epreuve_id WHERE c.account_id = ${session.accountId}
    `;
    expect(rows[0]?.slug).toBe('longue');
  });

  it('dossier refusé : submitInscription le reprend (en constitution, motif effacé, saisie appliquée)', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    await sql`UPDATE coureur SET status = 'refusé', refusal_reason = 'dossier incomplet' WHERE id = ${summary.id}`;

    const repris = await submitInscription(session, validInput({ epreuve: 'moyenne' }), { store });

    expect(repris.status).toBe('en constitution');
    const rows = await sql`
      SELECT e.slug, c.status, c.refusal_reason
      FROM coureur c JOIN epreuve e ON e.id = c.epreuve_id
      WHERE c.account_id = ${session.accountId}
    `;
    expect(rows[0]?.slug).toBe('moyenne');
    expect(rows[0]?.status).toBe('en constitution');
    expect(rows[0]?.refusal_reason).toBeNull();
  });

  it('dossier refusé : acceptDocuments rejeté, acceptations inchangées', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    const snapshot = await acceptDocuments(
      session,
      { decharge: true, reglement: true },
      { store },
    );
    await sql`UPDATE coureur SET status = 'refusé', refusal_reason = 'dossier incomplet' WHERE id = ${summary.id}`;

    // Refusé : rien ne bouge tant que le dossier n'est pas repris par
    // « Modifier mon inscription ».
    await expect(
      acceptDocuments(session, { decharge: true, reglement: true }, { store }),
    ).rejects.toBeInstanceOf(DossierAReprendreError);

    const rows = await sql`
      SELECT decharge_accepted_at, reglement_accepted_at, refusal_reason
      FROM coureur WHERE id = ${summary.id}
    `;
    expect(rows[0]?.decharge_accepted_at?.toISOString()).toBe(snapshot.decharge.acceptedAt);
    expect(rows[0]?.reglement_accepted_at?.toISOString()).toBe(snapshot.reglement.acceptedAt);
    expect(rows[0]?.refusal_reason).toBe('dossier incomplet');
  });

  it('getInscriptionState : édition ouverte, épreuves et récap coureur', async () => {
    const session = await createSession();
    await submitInscription(session, validInput({ dateNaissance: '2007-03-26' }), { store });

    const state = await getInscriptionState(session, { store });
    expect(state.edition).not.toBeNull();
    expect(state.edition?.registrationOpen).toBe(true);
    expect(state.epreuves.map((epreuve) => epreuve.slug).sort()).toEqual(['longue', 'moyenne']);
    expect(state.coureur?.age).toBe(20);
    expect(state.coureur?.categorie).toBe('Senior');
  });

  it('acceptations : les deux cases → horodatage serveur et versions résolues côté serveur', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    await sql`UPDATE document SET version = 'v3' WHERE slug = 'decharge'`;

    const before = new Date();
    const result = await acceptDocuments(session, { decharge: true, reglement: true }, { store });
    const after = new Date();

    expect(result.decharge.version).toBe('v3');
    expect(result.reglement.version).toBe('v3');

    const rows = await sql`
      SELECT decharge_accepted_at, decharge_version, reglement_accepted_at, reglement_version
      FROM coureur WHERE id = ${summary.id}
    `;
    const row = rows[0];
    expect(row?.decharge_version).toBe('v3');
    expect(row?.reglement_version).toBe('v3');
    const dechargeAt = row?.decharge_accepted_at as Date;
    const reglementAt = row?.reglement_accepted_at as Date;
    // Marge d'horloge ±1 s : l'horodatage vient de now() côté Postgres (VM Docker),
    // dont l'horloge peut dériver de quelques dizaines de ms de celle de l'hôte.
    // L'invariant protégé : horodatage serveur DANS la fenêtre de la requête, et
    // décharge/règlement frappées du même now() (transaction commune).
    expect(dechargeAt.getTime()).toBeGreaterThanOrEqual(before.getTime() - 1000);
    expect(dechargeAt.getTime()).toBeLessThanOrEqual(after.getTime() + 1000);
    expect(reglementAt.getTime()).toBe(dechargeAt.getTime());
  });

  it('acceptations : une seule case → refus atomique, rien n’est écrit en base', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });

    await expect(
      acceptDocuments(session, { decharge: true, reglement: false }, { store }),
    ).rejects.toBeInstanceOf(BothAcceptancesRequiredError);

    const rows = await sql`
      SELECT decharge_accepted_at, reglement_accepted_at
      FROM coureur WHERE id = ${summary.id}
    `;
    expect(rows[0]?.decharge_accepted_at).toBeNull();
    expect(rows[0]?.reglement_accepted_at).toBeNull();
  });

  it('acceptations : session sans coureur → NoCoureurError, aucune ligne ni acceptation écrite', async () => {
    const session = await createSession();
    await expect(
      acceptDocuments(session, { decharge: true, reglement: true }, { store }),
    ).rejects.toBeInstanceOf(NoCoureurError);

    const rows = await sql`
      SELECT decharge_accepted_at, reglement_accepted_at
      FROM coureur WHERE account_id = ${session.accountId}
    `;
    expect(rows).toEqual([]);
  });

  it('acceptations : après clôture → refus, acceptations inchangées', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    await acceptDocuments(session, { decharge: true, reglement: true }, { store });
    await sql`UPDATE edition SET registration_closes_at = now() - interval '1 day'`;

    await expect(
      acceptDocuments(session, { decharge: true, reglement: true }, { store }),
    ).rejects.toBeInstanceOf(RegistrationClosedError);

    const rows =
      await sql`SELECT decharge_version FROM coureur WHERE id = ${summary.id}`;
    expect(rows[0]?.decharge_version).toBe('v2');
  });

  it('acceptations : dossier validé → refus immuable sans modification', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    await acceptDocuments(session, { decharge: true, reglement: true }, { store });
    const avant = await sql`
      SELECT decharge_accepted_at, decharge_version FROM coureur WHERE id = ${summary.id}
    `;
    await sql`UPDATE coureur SET status = 'validé' WHERE id = ${summary.id}`;

    await expect(
      acceptDocuments(session, { decharge: true, reglement: true }, { store }),
    ).rejects.toBeInstanceOf(DossierValidatedError);

    const apres = await sql`
      SELECT decharge_accepted_at, decharge_version FROM coureur WHERE id = ${summary.id}
    `;
    expect(apres[0]?.decharge_accepted_at?.toISOString()).toBe(
      (avant[0]?.decharge_accepted_at as Date).toISOString(),
    );
    expect(apres[0]?.decharge_version).toBe(avant[0]?.decharge_version);
  });

  it('acceptations : ré-acceptation met à jour horodatage et version', async () => {
    const session = await createSession();
    const summary = await submitInscription(session, validInput(), { store });
    const premiere = await acceptDocuments(
      session,
      { decharge: true, reglement: true },
      { store },
    );

    await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
    await sql`UPDATE coureur SET decharge_accepted_at = now() - interval '2 hours' WHERE id = ${summary.id}`;

    const seconde = await acceptDocuments(
      session,
      { decharge: true, reglement: true },
      { store },
    );

    expect(seconde.reglement.version).toBe('v4');
    expect(seconde.decharge.version).toBe('v2');
    expect(seconde.decharge.acceptedAt).not.toBe(premiere.decharge.acceptedAt);
  });

  it('getAcceptancesState : documents avec version, état null puis horodaté', async () => {
    const session = await createSession();
    const avant = await getAcceptancesState(session, { store });
    expect(avant.edition).not.toBeNull();
    expect(avant.coureurStatus).toBeNull();
    expect(avant.acceptances.decharge).toBeNull();
    expect(avant.documents.map((document) => document.slug)).toEqual(['decharge', 'reglement']);
    expect(avant.documents[0]?.version).toBe('v2');

    await submitInscription(session, validInput(), { store });
    await acceptDocuments(session, { decharge: true, reglement: true }, { store });

    const apres = await getAcceptancesState(session, { store });
    expect(apres.coureurStatus).toBe('en constitution');
    expect(apres.acceptances.decharge).toMatchObject({ version: 'v2' });
    expect(apres.acceptances.reglement).toMatchObject({ version: 'v3' });
    expect(apres.acceptances.decharge?.acceptedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  // Story 13.6 — décharge et règlement traduits à titre indicatif. Seule la
  // version française fait foi : les versions enregistrées restent françaises,
  // la langue d'affichage se déduit côté serveur.
  describe('documents traduits (story 13.6, anglais en 13.8, amazigh en 13.10)', () => {
    async function rejouerMigration(nom: string): Promise<void> {
      const fichier = path.join(
        MIGRATION_DIRS.find((dir) => dir.endsWith(path.join('inscriptions', 'migrations'))) ?? '',
        nom,
      );
      await sql.unsafe(await readFile(fichier, 'utf8'));
    }

    async function acceptationLocales(coureurId: string) {
      const rows = await sql`
        SELECT decharge_version, decharge_locale, reglement_version, reglement_locale
        FROM coureur WHERE id = ${coureurId}
      `;
      return rows[0];
    }

    it('migrations 0059, 0060 et 0061 : traductions arabes, anglaises et amazighes semées pour la version française en vigueur, RLS forcée', async () => {
      const rows = await sql`
        SELECT t.slug, t.locale, t.titre, t.source_version, d.version, length(t.content) AS taille
        FROM document_traduction t
        JOIN document d ON d.organisation_id = t.organisation_id AND d.slug = t.slug
        ORDER BY t.slug, t.locale
      `;
      expect(rows.map((row) => [row.slug, row.locale, row.source_version, row.version])).toEqual([
        ['decharge', 'ar', 'v2', 'v2'],
        ['decharge', 'en', 'v2', 'v2'],
        ['decharge', 'ta', 'v2', 'v2'],
        ['reglement', 'ar', 'v3', 'v3'],
        ['reglement', 'en', 'v3', 'v3'],
        ['reglement', 'ta', 'v3', 'v3'],
      ]);
      for (const row of rows) {
        expect(row.titre).toMatch(row.locale === 'ar' ? /[\u0600-\u06FF]/ : /^[\p{L} ]+$/u);
        expect(Number(row.taille)).toBeGreaterThan(1000);
      }
      const rls = await sql`
        SELECT relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'document_traduction'
      `;
      expect(rls[0]).toEqual({ relrowsecurity: true, relforcerowsecurity: true });
      // Rôle applicatif sans organisation courante : aucune ligne visible.
      const sansOrganisation = await app`SELECT count(*)::int AS n FROM document_traduction`;
      expect(sansOrganisation[0]?.n).toBe(0);
    });

    it('migration 0060 : textes anglais exacts, rejouable, et non semée si le français a changé', async () => {
      const lire = () => sql`
        SELECT slug, titre, content FROM document_traduction WHERE locale = 'en' ORDER BY slug
      `;
      const [decharge, reglement] = await lire();
      expect(decharge?.slug).toBe('decharge');
      expect(decharge?.titre).toBe('Health Waiver and Acceptance of Risks');
      expect(decharge?.content).toContain('HEALTH WAIVER AND ACCEPTANCE OF RISKS');
      expect(decharge?.content).not.toMatch(/[\u0600-\u06FF]/);
      expect(reglement?.titre).toBe('Internal Rules');
      expect(reglement?.content).toContain('INTERNAL RULES');
      expect(reglement?.content).not.toMatch(/[\u0600-\u06FF]/);
      // Rejouée : rien n'est dupliqué ni réécrit.
      await rejouerMigration('0060_documents_traductions_en.sql');
      expect(await lire()).toEqual([decharge, reglement]);
      // Français retouché depuis : la traduction n'est pas semée à tort.
      await sql`DELETE FROM document_traduction WHERE locale = 'en'`;
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      try {
        await rejouerMigration('0060_documents_traductions_en.sql');
        expect((await lire()).map((row) => row.slug)).toEqual(['decharge']);
      } finally {
        await sql`UPDATE document SET version = 'v3' WHERE slug = 'reglement'`;
        await rejouerMigration('0060_documents_traductions_en.sql');
      }
      expect((await lire()).map((row) => row.slug)).toEqual(['decharge', 'reglement']);
    });

    it('migration 0061 : textes amazighs exacts, rejouable, et non semée si le français a changé', async () => {
      const lire = () => sql`
        SELECT slug, titre, content, source_version FROM document_traduction
        WHERE locale = 'ta' ORDER BY slug
      `;
      const [decharge, reglement] = await lire();
      expect(decharge?.slug).toBe('decharge');
      expect(decharge?.titre).toBe('Tasekkrut n tmesbeddit n ssaḥa');
      expect(decharge?.source_version).toBe('v2');
      expect(decharge?.content).toContain('TASEKKRUT N TMESBEDDIT N SSAḤA D UQBAL N LEXṬAṚ');
      expect(reglement?.titre).toBe('Alugen n daxel');
      expect(reglement?.source_version).toBe('v3');
      expect(reglement?.content).toContain('ARTICLE 15 – ');
      // Même découpage en paragraphes que le français et que les autres langues.
      const paragraphes = async (locale: string, slug: string) => {
        const rows = await sql`
          SELECT content FROM document_traduction WHERE locale = ${locale} AND slug = ${slug}
        `;
        return String(rows[0]?.content).split('\n\n').length;
      };
      expect(await paragraphes('ta', 'reglement')).toBe(await paragraphes('en', 'reglement'));
      expect(await paragraphes('ta', 'decharge')).toBe(await paragraphes('en', 'decharge'));
      for (const row of [decharge, reglement]) {
        expect(row?.content).not.toMatch(/[\u0600-\u06FF]/);
      }
      // Rejouée : rien n'est dupliqué ni réécrit.
      await rejouerMigration('0061_langue_amazighe.sql');
      expect(await lire()).toEqual([decharge, reglement]);
      // Français retouché depuis : la traduction n'est pas semée à tort.
      await sql`DELETE FROM document_traduction WHERE locale = 'ta'`;
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      try {
        await rejouerMigration('0061_langue_amazighe.sql');
        expect((await lire()).map((row) => row.slug)).toEqual(['decharge']);
      } finally {
        await sql`UPDATE document SET version = 'v3' WHERE slug = 'reglement'`;
        await rejouerMigration('0061_langue_amazighe.sql');
      }
      expect((await lire()).map((row) => row.slug)).toEqual(['decharge', 'reglement']);
    });

    it('migration 0061 : la langue ta est acceptée partout, une langue inconnue reste refusée', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await sql`UPDATE coureur SET decharge_locale = 'ta', reglement_locale = 'ta' WHERE id = ${summary.id}`;
      expect(await acceptationLocales(summary.id)).toMatchObject({
        decharge_locale: 'ta',
        reglement_locale: 'ta',
      });
      await expect(
        sql`UPDATE coureur SET reglement_locale = 'xx' WHERE id = ${summary.id}`,
      ).rejects.toThrow(/check/i);
      await sql`UPDATE account SET locale = 'ta' WHERE id = ${session.accountId}`;
      await expect(
        sql`UPDATE account SET locale = 'xx' WHERE id = ${session.accountId}`,
      ).rejects.toThrow(/check/i);
      const contraintes = await sql`
        SELECT conrelid::regclass::text AS table_name, pg_get_constraintdef(oid) AS def
        FROM pg_constraint
        WHERE contype = 'c' AND pg_get_constraintdef(oid) LIKE '%locale%'
          AND conrelid::regclass::text IN
            ('account', 'email_outbox', 'contenu_vitrine_traduction', 'document_traduction', 'coureur')
      `;
      expect(contraintes).toHaveLength(6);
      for (const contrainte of contraintes) {
        expect(contrainte.def).toContain("'ta'");
      }
    });

    it('migration 0059 : langues et slugs contraints, une traduction par (organisation, slug, langue)', async () => {
      const [organisation] = await sql`SELECT id FROM organisation WHERE slug = 'ait-aissi'`;
      const inserer = (slug: string, locale: string) => sql`
        INSERT INTO document_traduction (organisation_id, slug, locale, titre, content, source_version)
        VALUES (${organisation?.id}, ${slug}, ${locale}, 't', 'c', 'v1')
      `;
      await expect(inserer('decharge', 'fr')).rejects.toThrow(/check/i);
      await expect(inserer('decharge', 'xx')).rejects.toThrow(/check/i);
      await expect(inserer('autre', 'ar')).rejects.toThrow(/check/i);
      await expect(inserer('decharge', 'ar')).rejects.toThrow(/unique|duplicate/i);
    });

    it('migration 0059 : acceptations existantes rattachées au français, rejouable', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await sql`
        UPDATE coureur SET
          decharge_accepted_at = now(), decharge_version = 'v1',
          reglement_accepted_at = now(), reglement_version = 'v1'
        WHERE id = ${summary.id}
      `;
      expect((await acceptationLocales(summary.id))?.decharge_locale).toBeNull();

      await rejouerMigration('0059_documents_traductions.sql');

      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v1',
        decharge_locale: 'fr',
        reglement_version: 'v1',
        reglement_locale: 'fr',
      });
      // Rejouée : toujours une traduction par document, aucune dupliquée.
      await rejouerMigration('0060_documents_traductions_en.sql');
      await rejouerMigration('0061_langue_amazighe.sql');
      const total = await sql`SELECT count(*)::int AS n FROM document_traduction`;
      expect(total[0]?.n).toBe(6);
      // Dossier non accepté : langue vide.
      const autre = await submitInscription(await createSession(), validInput(), { store });
      expect((await acceptationLocales(autre.id))?.reglement_locale).toBeNull();
      await expect(
        sql`UPDATE coureur SET decharge_locale = 'xx' WHERE id = ${summary.id}`,
      ).rejects.toThrow(/check/i);
    });

    it('page ar, traductions à jour : traduction jointe, texte français conservé', async () => {
      const session = await createSession();
      const state = await getAcceptancesState(session, { store }, 'ar');
      expect(state.documents.map((d) => [d.slug, d.version, d.traduction?.langue])).toEqual([
        ['decharge', 'v2', 'ar'],
        ['reglement', 'v3', 'ar'],
      ]);
      expect(state.documents[0]?.content).toContain('TRAIL AÏT AÏSSI');
      expect(state.documents[0]?.traduction?.content).toMatch(/[\u0600-\u06FF]/);
    });

    it('page ar, traduction périmée : français seul pour ce document', async () => {
      const session = await createSession();
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      const state = await getAcceptancesState(session, { store }, 'ar');
      expect(state.documents.find((d) => d.slug === 'decharge')?.traduction).toBeDefined();
      const reglement = state.documents.find((d) => d.slug === 'reglement');
      expect(reglement?.version).toBe('v4');
      expect(reglement?.traduction).toBeUndefined();
    });

    it('page fr : aucune traduction, état inchangé', async () => {
      const session = await createSession();
      const state = await getAcceptancesState(session, { store });
      expect(state.documents.every((d) => d.traduction === undefined)).toBe(true);
    });

    it('acceptation sous ar, traductions à jour : versions françaises, langue ar', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      const result = await acceptDocuments(
        session,
        { decharge: true, reglement: true, langue: 'ar' },
        { store },
      );
      expect(result.decharge.version).toBe('v2');
      expect(result.reglement.version).toBe('v3');
      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v2',
        decharge_locale: 'ar',
        reglement_version: 'v3',
        reglement_locale: 'ar',
      });
    });

    it('acceptation sous ar, traduction périmée : français pour ce document seulement', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      await acceptDocuments(session, { decharge: true, reglement: true, langue: 'ar' }, { store });
      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v2',
        decharge_locale: 'ar',
        reglement_version: 'v4',
        reglement_locale: 'fr',
      });
    });

    it('acceptation sous ar, aucune traduction : fr / fr', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await sql`DELETE FROM document_traduction`;
      try {
        await acceptDocuments(session, { decharge: true, reglement: true, langue: 'ar' }, { store });
        expect(await acceptationLocales(summary.id)).toMatchObject({
          decharge_locale: 'fr',
          reglement_locale: 'fr',
        });
      } finally {
        await rejouerMigration('0059_documents_traductions.sql');
        await rejouerMigration('0060_documents_traductions_en.sql');
      }
    });

    it('page en, traductions à jour : traduction anglaise jointe, texte français conservé', async () => {
      const session = await createSession();
      const state = await getAcceptancesState(session, { store }, 'en');
      expect(state.documents.map((d) => [d.slug, d.version, d.traduction?.langue])).toEqual([
        ['decharge', 'v2', 'en'],
        ['reglement', 'v3', 'en'],
      ]);
      expect(state.documents[0]?.content).toContain('TRAIL AÏT AÏSSI');
      expect(state.documents[0]?.traduction?.titre).toBe('Health Waiver and Acceptance of Risks');
      expect(state.documents[0]?.traduction?.content).toContain('I acknowledge and accept');
    });

    it('page en, traduction périmée : français seul pour ce document', async () => {
      const session = await createSession();
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      const state = await getAcceptancesState(session, { store }, 'en');
      expect(state.documents.find((d) => d.slug === 'decharge')?.traduction?.langue).toBe('en');
      expect(state.documents.find((d) => d.slug === 'reglement')?.traduction).toBeUndefined();
    });

    it('acceptation sous en, traductions à jour : versions françaises, langue en', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      const result = await acceptDocuments(
        session,
        { decharge: true, reglement: true, langue: 'en' },
        { store },
      );
      expect(result.decharge.version).toBe('v2');
      expect(result.reglement.version).toBe('v3');
      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v2',
        decharge_locale: 'en',
        reglement_version: 'v3',
        reglement_locale: 'en',
      });
    });

    it('acceptation sous en, traduction périmée : français pour ce document seulement', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await sql`UPDATE document SET version = 'v4' WHERE slug = 'reglement'`;
      await acceptDocuments(session, { decharge: true, reglement: true, langue: 'en' }, { store });
      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v2',
        decharge_locale: 'en',
        reglement_version: 'v4',
        reglement_locale: 'fr',
      });
    });

    it('langue falsifiée ou champ locale du client : traités comme fr', async () => {
      for (const corps of [{ langue: 'xx' }, { locale: 'ar', decharge_locale: 'ar' }]) {
        const session = await createSession();
        const summary = await submitInscription(session, validInput(), { store });
        await acceptDocuments(session, { decharge: true, reglement: true, ...corps }, { store });
        expect(await acceptationLocales(summary.id)).toMatchObject({
          decharge_version: 'v2',
          decharge_locale: 'fr',
          reglement_version: 'v3',
          reglement_locale: 'fr',
        });
      }
    });

    it('acceptation sous fr : identique à l’existant, langue fr', async () => {
      const session = await createSession();
      const summary = await submitInscription(session, validInput(), { store });
      await acceptDocuments(session, { decharge: true, reglement: true, langue: 'fr' }, { store });
      expect(await acceptationLocales(summary.id)).toEqual({
        decharge_version: 'v2',
        decharge_locale: 'fr',
        reglement_version: 'v3',
        reglement_locale: 'fr',
      });
    });
  });
});
