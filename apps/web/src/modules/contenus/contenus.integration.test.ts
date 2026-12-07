import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import type { SessionRecord } from '@/modules/iam/store';
import {
  closeAzzelTestDb,
  recreateAzzelTestDb,
  resolveTestDatabaseUrls,
  type AzzelTestConnections,
} from '@/test/integration-db';

import { CONTENU_SLUGS } from './domain';
import {
  ContenuConflitError,
  ContenuNotFoundError,
  EpreuveAbsenteError,
  LocaleInvalideError,
} from './errors';
import {
  deleteContenuTraduction,
  getContenusAdminState,
  getParcoursPage,
  getRegionPage,
  updateContenu,
  updateContenuTraduction,
} from './service';
import { createContenusStore, type ContenusStore } from './store';

// Story 2.4 — intégration contenus (base azzel_test, rôle azzel_app) :
// seeds présents, CRUD org-scopé (RLS), verrou optimiste, upsert, URL GPX par
// épreuve et lecture publique dynamique des pages /parcours et /region.

const testUrls = resolveTestDatabaseUrls('contenus');

function session(organisationId: string, email: string): SessionRecord {
  return {
    accountId: randomUUID(),
    organisationId,
    email,
    role: 'organisateur',
    createdAt: new Date(),
  };
}

describe.skipIf(testUrls === null)(
  'contenus — intégration Postgres (base azzel_test)',
  () => {
    const { appUrl, ownerUrl } = testUrls as NonNullable<typeof testUrls>;
    let connections: AzzelTestConnections | undefined;
    let sql: postgres.Sql;
    let app: postgres.Sql;
    let store: ContenusStore;
    let orgAId = '';
    let orgBId = '';
    let sessionA: SessionRecord;
    let sessionB: SessionRecord;

    beforeAll(async () => {
      connections = await recreateAzzelTestDb(ownerUrl, appUrl);
      ({ owner: sql, app } = connections);
      store = createContenusStore(app);

      const organisations =
        await sql<{ id: string }[]>`SELECT id FROM organisation WHERE slug = 'ait-aissi'`;
      orgAId = organisations[0]?.id ?? '';
      if (!orgAId) {
        throw new Error('Seed « ait-aissi » absente : lance pnpm -F @azzel/web db:migrate');
      }
      orgBId = randomUUID();
      await sql`
        INSERT INTO organisation (id, slug, name)
        VALUES (${orgBId}, ${`org-b-${orgBId.slice(0, 8)}`}, 'Autre Trail')
      `;
      sessionA = session(orgAId, 'organisateur-a@test.azzel');
      sessionB = session(orgBId, 'organisateur-b@test.azzel');
    }, 60_000);

    afterAll(async () => {
      if (connections) {
        await closeAzzelTestDb(connections);
      }
    });

    it('seeds : les 7 blocs balisés présents pour l’organisation par défaut, aucun pour B', async () => {
      const state = await getContenusAdminState(sessionA, { store });
      expect(state.blocs.map((bloc) => bloc.slug)).toEqual([...CONTENU_SLUGS]);
      expect(state.blocs.every((bloc) => bloc.titre.length > 0)).toBe(true);
      // Les seeds 2027 sont balisés « à confirmer » (region/consignes : faits stables).
      expect(state.blocs.find((bloc) => bloc.slug === 'parcours-longue')?.aConfirmer).toBe(true);

      const stateB = await getContenusAdminState(sessionB, { store });
      expect(stateB.blocs).toEqual([]);
    });

    it('migration 0058 : les 7 contenus fr intacts, table de traductions vide, RLS et droits posés', async () => {
      const fr = await sql<{ slug: string; titre: string }[]>`
        SELECT slug, titre FROM contenu_vitrine WHERE organisation_id = ${orgAId}
      `;
      expect(fr.map((row) => row.slug).sort()).toEqual([...CONTENU_SLUGS].sort());
      expect(fr.find((row) => row.slug === 'parcours-longue')?.titre).toBe('Le 28 km');

      const traductions = await sql<{ n: number }[]>`
        SELECT count(*)::int AS n FROM contenu_vitrine_traduction
      `;
      expect(traductions[0]?.n).toBe(0);

      // La migration n'écrit jamais dans contenu_vitrine (contrôle sur le texte,
      // commentaires exclus).
      const sqlMigration = readFileSync(
        join(__dirname, 'migrations', '0058_contenus_traductions.sql'),
        'utf8',
      )
        .split('\n')
        .filter((ligne) => !ligne.trimStart().startsWith('--'))
        .join('\n');
      expect(sqlMigration).not.toMatch(
        /(INSERT\s+INTO|UPDATE|DELETE\s+FROM|TRUNCATE|ALTER\s+TABLE)\s+contenu_vitrine\b(?!_traduction)/i,
      );

      const rls = await sql<{ relrowsecurity: boolean; relforcerowsecurity: boolean }[]>`
        SELECT relrowsecurity, relforcerowsecurity FROM pg_class
        WHERE relname = 'contenu_vitrine_traduction'
      `;
      expect(rls[0]).toEqual({ relrowsecurity: true, relforcerowsecurity: true });
      const policies = await sql<{ policyname: string }[]>`
        SELECT policyname FROM pg_policies WHERE tablename = 'contenu_vitrine_traduction'
      `;
      expect(policies).toHaveLength(1);
      const droits = await sql<{ privilege_type: string }[]>`
        SELECT privilege_type FROM information_schema.role_table_grants
        WHERE table_name = 'contenu_vitrine_traduction' AND grantee = 'azzel_app'
      `;
      expect(droits.map((row) => row.privilege_type).sort()).toEqual([
        'DELETE',
        'INSERT',
        'SELECT',
        'UPDATE',
      ]);
    });

    it('/region sans traduction : français de repli (traduit: false) dans toutes les langues', async () => {
      for (const langue of ['fr', 'ar', 'en'] as const) {
        const page = await getRegionPage({ store }, langue);
        expect(page.blocs).toHaveLength(5);
        expect(page.blocs.every((bloc) => !bloc.traduit)).toBe(true);
      }
    });

    it('mise à jour org-scopée : A modifie un bloc, la lecture publique reflète au rechargement', async () => {
      const avant = await store.findContenuBySlug(orgAId, 'region');
      expect(avant).not.toBeNull();
      const modifie = await updateContenu(
        sessionA,
        'region',
        {
          titre: 'Aït Aïssi, porte du Jurjura',
          corps: 'Le village vous accueille au pied du massif.\n\nVenez préparer votre week-end.',
          updatedAt: avant!.updatedAt.toISOString(),
        },
        { store },
      );
      expect(modifie.titre).toBe('Aït Aïssi, porte du Jurjura');
      expect(modifie.aConfirmer).toBe(false);

      const page = await getRegionPage({ store });
      const bloc = page.blocs.find((candidate) => candidate.slug === 'region');
      expect(bloc?.titre).toBe('Aït Aïssi, porte du Jurjura');
      expect(bloc?.corps).toContain('préparer votre week-end');
    });

    it('verrou optimiste : version obsolète ou absente → 409, rien d’écrasé', async () => {
      const avant = await store.findContenuBySlug(orgAId, 'region');
      expect(avant).not.toBeNull();
      const versionLue = avant!.updatedAt.toISOString();

      // Édition concurrente entre deux lectures : la seconde écrit d'abord.
      await updateContenu(
        sessionA,
        'region',
        { titre: 'Premier rédacteur', corps: avant!.corps, updatedAt: versionLue },
        { store },
      );

      // La version lue est désormais obsolète : refus, contenu intact.
      await expect(
        updateContenu(
          sessionA,
          'region',
          { titre: 'Second rédacteur', corps: 'Écrasé ?', updatedAt: versionLue },
          { store },
        ),
      ).rejects.toBeInstanceOf(ContenuConflitError);
      await expect(
        updateContenu(sessionA, 'region', { titre: 'Sans version', corps: 'X' }, { store }),
      ).rejects.toBeInstanceOf(ContenuConflitError);
      const intact = await store.findContenuBySlug(orgAId, 'region');
      expect(intact?.titre).toBe('Premier rédacteur');

      // La version fraîche passe.
      const fraiche = await updateContenu(
        sessionA,
        'region',
        { titre: 'Aït Aïssi, porte du Jurjura', corps: intact!.corps, updatedAt: intact!.updatedAt.toISOString() },
        { store },
      );
      expect(fraiche.titre).toBe('Aït Aïssi, porte du Jurjura');
    });

    it('upsert : un bloc absent (organisation non seedée) est créé par édition', async () => {
      await expect(store.findContenuBySlug(orgBId, 'hebergement')).resolves.toBeNull();
      const cree = await updateContenu(
        sessionB,
        'hebergement',
        { titre: 'Hébergement', corps: 'Gîtes à Yakouren : liste à venir.' },
        { store },
      );
      expect(cree.titre).toBe('Hébergement');
      const stateB = await getContenusAdminState(sessionB, { store });
      expect(stateB.blocs.map((bloc) => bloc.slug)).toEqual(['hebergement']);
    });

    it('cross-org invisible : l’édition de B crée le sien, le bloc de A reste intact (RLS)', async () => {
      const blocA = await store.findContenuBySlug(orgAId, 'region');
      expect(blocA).not.toBeNull();

      // B ne voit pas le bloc de A : son édition upsert un bloc scopé B.
      const creeB = await updateContenu(
        sessionB,
        'region',
        { titre: 'Région de B', corps: 'Autre organisation.' },
        { store },
      );
      expect(creeB.titre).toBe('Région de B');

      const intact = await store.findContenuBySlug(orgAId, 'region');
      expect(intact?.titre).not.toBe('Région de B');
      expect(intact?.id).toBe(blocA!.id);
      const stateB = await getContenusAdminState(sessionB, { store });
      expect(stateB.blocs.find((bloc) => bloc.slug === 'region')?.titre).toBe('Région de B');
    });

    it('gpx_url : écriture et effacement par bloc parcours, CHECK https + 2048 en défense', async () => {
      const avant = await store.findContenuBySlug(orgAId, 'parcours-longue');
      expect(avant).not.toBeNull();
      const version = avant!.updatedAt.toISOString();
      const avecGpx = await updateContenu(
        sessionA,
        'parcours-longue',
        { titre: 'Trail long', corps: 'Corps longue.', gpxUrl: 'https://files.exemple.dz/longue.gpx', updatedAt: version },
        { store },
      );
      expect(avecGpx.epreuve).toMatchObject({
        slug: 'longue',
        gpxUrl: 'https://files.exemple.dz/longue.gpx',
      });

      // Reflété côté page publique.
      const page = await getParcoursPage({ store });
      const longue = page.blocs.find((bloc) => bloc.slug === 'parcours-longue');
      expect(longue?.epreuve?.gpxUrl).toBe('https://files.exemple.dz/longue.gpx');
      // Migration 0040 : la longue s'aligne sur le relevé GPX.
    expect(longue?.epreuve?.distanceKm).toBe(28);

      // Effacement : chaîne vide → null (« Tracé à venir » côté vitrine).
      const apresGpx = await store.findContenuBySlug(orgAId, 'parcours-longue');
      const sansGpx = await updateContenu(
        sessionA,
        'parcours-longue',
        { titre: 'Trail long', corps: 'Corps longue.', gpxUrl: '', updatedAt: apresGpx!.updatedAt.toISOString() },
        { store },
      );
      expect(sansGpx.epreuve?.gpxUrl).toBeNull();

      // Défense en profondeur : la contrainte SQL refuse le non-https ET le > 2048,
      // même en écriture directe (XSS stocké impossible côté base).
      await expect(sql`
        UPDATE epreuve SET gpx_url = ${'http://files.exemple.dz/longue.gpx'}
        WHERE organisation_id = ${orgAId} AND slug = 'longue'
      `).rejects.toThrow(/epreuve_gpx_url_valide/);
      await expect(sql`
        UPDATE epreuve SET gpx_url = ${'javascript:alert(document.domain)'}
        WHERE organisation_id = ${orgAId} AND slug = 'longue'
      `).rejects.toThrow(/epreuve_gpx_url_valide/);
      await expect(sql`
        UPDATE epreuve SET gpx_url = ${`https://x.dz/${'a'.repeat(2100)}`}
        WHERE organisation_id = ${orgAId} AND slug = 'longue'
      `).rejects.toThrow(/epreuve_gpx_url_valide/);
    });

    it('gpx sans épreuve (organisation sans épreuves) : 400 dédié, pas un 500', async () => {
      // B n'a aucune épreuve : le GPX de son bloc parcours n'a nulle part où vivre.
      await expect(
        updateContenu(
          sessionB,
          'parcours-moyenne',
          { titre: 'Trail moyen', corps: 'Corps.', gpxUrl: 'https://x.dz/m.gpx' },
          { store },
        ),
      ).rejects.toBeInstanceOf(EpreuveAbsenteError);
    });

    it('lecture publique : /parcours ordonne longue puis moyenne, /region ordonne les 5 blocs', async () => {
      const parcours = await getParcoursPage({ store });
      expect(parcours.blocs.map((bloc) => bloc.slug)).toEqual([
        'parcours-longue',
        'parcours-moyenne',
      ]);
      expect(parcours.blocs.every((bloc) => bloc.epreuve !== null)).toBe(true);

      const region = await getRegionPage({ store });
      expect(region.blocs.map((bloc) => bloc.slug)).toEqual([
        'region',
        'hebergement',
        'restauration',
        'annexes',
        'consignes-securite',
      ]);
    });

    it('traductions : PUT ar sert /ar/region, repli fr ailleurs, suppression → repli', async () => {
      const francais = await store.findContenuBySlug(orgAId, 'region');
      expect(francais).not.toBeNull();

      // Création : aucune version requise.
      const creee = await updateContenuTraduction(
        sessionA,
        'region',
        'ar',
        { titre: 'آيت عيسي والغابة', corps: 'تقع القرية في أسفل الجبل.' },
        { store },
      );
      expect(creee).toMatchObject({ slug: 'region', locale: 'ar', titre: 'آيت عيسي والغابة' });

      const pageAr = await getRegionPage({ store }, 'ar');
      const blocAr = pageAr.blocs.find((bloc) => bloc.slug === 'region');
      expect(blocAr).toMatchObject({
        titre: 'آيت عيسي والغابة',
        corps: 'تقع القرية في أسفل الجبل.',
        traduit: true,
      });
      // Les autres blocs, sans traduction, restent en français.
      expect(pageAr.blocs.filter((bloc) => bloc.traduit)).toHaveLength(1);

      // Autre langue et français : inchangés.
      const pageEn = await getRegionPage({ store }, 'en');
      expect(pageEn.blocs.find((bloc) => bloc.slug === 'region')?.traduit).toBe(false);
      const pageFr = await getRegionPage({ store });
      expect(pageFr.blocs.find((bloc) => bloc.slug === 'region')).toMatchObject({
        titre: francais!.titre,
        corps: francais!.corps,
        traduit: false,
      });
      // L'écriture n'a pas touché le français.
      const intact = await store.findContenuBySlug(orgAId, 'region');
      expect(intact?.updatedAt.toISOString()).toBe(francais!.updatedAt.toISOString());

      // L'admin voit la traduction ar et l'absence de en.
      const state = await getContenusAdminState(sessionA, { store });
      const bloc = state.blocs.find((candidate) => candidate.slug === 'region');
      expect(bloc?.traductions.ar?.updatedAt).toBe(creee.updatedAt);
      expect(bloc?.traductions.en).toBeNull();

      // Suppression (version lue) → repli français.
      await deleteContenuTraduction(sessionA, 'region', 'ar', { updatedAt: creee.updatedAt }, { store });
      const apres = await getRegionPage({ store }, 'ar');
      expect(apres.blocs.find((candidate) => candidate.slug === 'region')).toMatchObject({
        titre: francais!.titre,
        traduit: false,
      });
      expect(await store.findTraduction(orgAId, 'region', 'ar')).toBeNull();
    });

    it('traductions (13.8) : PUT en sert /en/region, repli fr marqué non traduit ailleurs et sans traduction', async () => {
      const francais = await store.findContenuBySlug(orgAId, 'region');
      const creee = await updateContenuTraduction(
        sessionA,
        'region',
        'en',
        { titre: 'Aït Aïssi and the Yakouren forest', corps: 'The village lies at the foot of the mountain.' },
        { store },
      );
      expect(creee).toMatchObject({ slug: 'region', locale: 'en' });

      const pageEn = await getRegionPage({ store }, 'en');
      expect(pageEn.blocs.find((bloc) => bloc.slug === 'region')).toMatchObject({
        titre: 'Aït Aïssi and the Yakouren forest',
        corps: 'The village lies at the foot of the mountain.',
        traduit: true,
      });
      // Les blocs sans traduction anglaise restent en français, marqués non traduits.
      expect(pageEn.blocs.filter((bloc) => bloc.traduit)).toHaveLength(1);
      expect(pageEn.blocs.find((bloc) => bloc.slug === 'hebergement')?.traduit).toBe(false);
      // Arabe et français : inchangés.
      expect((await getRegionPage({ store }, 'ar')).blocs.every((bloc) => !bloc.traduit)).toBe(true);
      expect((await getRegionPage({ store })).blocs.find((bloc) => bloc.slug === 'region')).toMatchObject({
        titre: francais!.titre,
        traduit: false,
      });

      await deleteContenuTraduction(sessionA, 'region', 'en', { updatedAt: creee.updatedAt }, { store });
      expect((await getRegionPage({ store }, 'en')).blocs.every((bloc) => !bloc.traduit)).toBe(true);
    });

    it('traductions : verrou optimiste (409) à l’écriture et à la suppression', async () => {
      const v1 = await updateContenuTraduction(
        sessionA,
        'hebergement',
        'en',
        { titre: 'Accommodation', corps: 'Where to sleep.' },
        { store },
      );
      // Création concurrente : la traduction existe déjà, aucune version fournie.
      await expect(
        updateContenuTraduction(
          sessionA,
          'hebergement',
          'en',
          { titre: 'Autre', corps: 'Autre corps.' },
          { store },
        ),
      ).rejects.toBeInstanceOf(ContenuConflitError);

      const v2 = await updateContenuTraduction(
        sessionA,
        'hebergement',
        'en',
        { titre: 'Accommodation 2', corps: 'Where to sleep.', updatedAt: v1.updatedAt },
        { store },
      );
      expect(v2.updatedAt).not.toBe(v1.updatedAt);

      // v1 est périmée : écriture et suppression refusées, traduction intacte.
      await expect(
        updateContenuTraduction(
          sessionA,
          'hebergement',
          'en',
          { titre: 'Écrasé', corps: 'Écrasé.', updatedAt: v1.updatedAt },
          { store },
        ),
      ).rejects.toBeInstanceOf(ContenuConflitError);
      await expect(
        deleteContenuTraduction(sessionA, 'hebergement', 'en', { updatedAt: v1.updatedAt }, { store }),
      ).rejects.toBeInstanceOf(ContenuConflitError);
      expect((await store.findTraduction(orgAId, 'hebergement', 'en'))?.titre).toBe('Accommodation 2');

      await deleteContenuTraduction(sessionA, 'hebergement', 'en', { updatedAt: v2.updatedAt }, { store });
      await expect(
        deleteContenuTraduction(sessionA, 'hebergement', 'en', { updatedAt: v2.updatedAt }, { store }),
      ).rejects.toBeInstanceOf(ContenuNotFoundError);
    });

    it('traductions : langue fr ou inconnue refusée, titre et corps tous deux requis', async () => {
      await expect(
        updateContenuTraduction(sessionA, 'region', 'fr', { titre: 'T', corps: 'C' }, { store }),
      ).rejects.toBeInstanceOf(LocaleInvalideError);
      await expect(
        updateContenuTraduction(sessionA, 'region', 'xx', { titre: 'T', corps: 'C' }, { store }),
      ).rejects.toBeInstanceOf(LocaleInvalideError);
      await expect(
        updateContenuTraduction(sessionA, 'region', 'ar', { titre: 'T' }, { store }),
      ).rejects.toThrow(/invalides/);
      expect(await store.findTraduction(orgAId, 'region', 'ar')).toBeNull();
    });

    it('traductions : contraintes SQL (langue, bornes, unicité) et isolation par organisation (RLS)', async () => {
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'annexes', 'fr', 'Titre', 'Corps')
      `).rejects.toThrow(/check/i);
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'annexes', 'ar', '', 'Corps')
      `).rejects.toThrow(/check/i);
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'annexes', 'ar', ${'t'.repeat(121)}, 'Corps')
      `).rejects.toThrow(/check/i);
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'annexes', 'ar', 'Titre', ${'x'.repeat(20001)})
      `).rejects.toThrow(/check/i);
      // Sans bloc français : refusé par la clé étrangère.
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'bloc-sans-francais', 'ar', 'Titre', 'Corps')
      `).rejects.toThrow(/foreign key|violates/i);

      await updateContenuTraduction(
        sessionA,
        'annexes',
        'ar',
        { titre: 'فعاليات', corps: 'فعاليات موازية.' },
        { store },
      );
      await expect(sql`
        INSERT INTO contenu_vitrine_traduction (organisation_id, slug, locale, titre, corps)
        VALUES (${orgAId}, 'annexes', 'ar', 'Doublon', 'Doublon')
      `).rejects.toThrow(/unique|duplicate/i);

      // L'organisation B ne voit rien de A, et ne peut pas traduire un bloc qu'elle n'a pas.
      expect(await store.listTraductionsBySlugs(orgBId, CONTENU_SLUGS)).toEqual([]);
      expect(await store.findTraduction(orgBId, 'annexes', 'ar')).toBeNull();
      await expect(
        updateContenuTraduction(sessionB, 'annexes', 'ar', { titre: 'T', corps: 'C' }, { store }),
      ).rejects.toBeInstanceOf(ContenuNotFoundError);
      // Écriture directe pour B sur un slug qu'elle n'a pas en français : refusée (clé étrangère).
      await expect(
        store.saveTraduction({
          organisationId: orgBId,
          slug: 'annexes',
          locale: 'ar',
          titre: 'T',
          corps: 'C',
          ancienUpdatedAt: null,
        }),
      ).rejects.toThrow();

      // Le pied de page des parcours : la langue transmise ne casse pas la lecture.
      const parcours = await getParcoursPage({ store }, 'ar');
      expect(parcours.blocs.every((bloc) => !bloc.traduit)).toBe(true);
    });

    it('validation en base : corps > 20 000 caractères refusé par le CHECK (défense en profondeur)', async () => {
      await expect(sql`
        INSERT INTO contenu_vitrine (organisation_id, slug, titre, corps)
        VALUES (${orgAId}, 'bloc-trop-long', 'Titre', ${'x'.repeat(20001)})
      `).rejects.toThrow(/contenu_vitrine_corps_check|check/);
    });
  },
);
