# Cadrage 13.6 et 13.7 (éclaireur, 2026-12-02), résumé fidèle

Les chemins sont relatifs à `apps/web/src/`.

## 13.6 : décharge et règlement
- Table `document` (`modules/inscriptions/migrations/0003_documents.sql:1-11`) :
  - colonnes `organisation_id`, `slug`, `version text`, `content`, `updated_at` ;
  - contrainte `UNIQUE(org, slug)`, et `CHECK slug IN ('decharge','reglement')` ;
  - aucune langue.
- Versions : posées à la main par migration, par exemple `UPDATE document SET version='v2', content=…` dans `0048_reglement_interieur_2027.sql` et `0049_decharge_sante_2027.sql`. Il n'y a pas de hash et aucune admin n'édite `document`.
- `modules/inscriptions/domain.ts:517-527` : `DOCUMENT_SLUGS` et `DOCUMENT_TITLES`, titres français codés en dur.
- Acceptation : `modules/inscriptions/store.ts:1597-1700`, fonction `acceptDocuments`.
  - Relit `slug, version` (l.1640-1649).
  - Écrit sur `coureur` : `decharge_accepted_at`, `decharge_version`, `reglement_accepted_at`, `reglement_version` (l.1654-1666).
  - Une seule ligne par coureur, sans historique.
  - Contrainte de paire dans `0004_coureur_checks.sql:1-2`.
- Lectures :
  - documents : `store.ts:1360-1375` ;
  - colonnes du coureur : l.607-609, 701-703, 717-718.
- Page :
  - `app/[lang]/acceptations/page.tsx:158` (complétude des documents) ;
  - `acceptances-form.tsx:21-24, 162-175` (affiche la version).
- Forme recommandée :
  - table `document_traduction (organisation_id, slug, locale, titre, content, source_version, updated_at)` sous RLS ;
  - langue d'affichage de l'acceptation sur `coureur`, avec `CHECK IN ('fr','ar','en')`, recalculée côté serveur : `fr` si la traduction est absente ou périmée ;
  - traduction périmée = `source_version` différent de `document.version`.
- Le texte arabe des documents est à rédiger (brouillon), puis à faire relire par le comité.

## 13.7 : contenus éditables
- Les 7 slugs, définis par `CONTENU_SLUGS` (`modules/contenus/domain.ts:6-14`) : parcours-longue, parcours-moyenne, consignes-securite, region, hebergement, restauration, annexes. `PARCOURS_SLUGS` et `REGION_SLUGS` aux l.19-30.
- Table `contenu_vitrine` (`modules/contenus/migrations/0014_contenus_vitrine.sql:12-22, 38-40, 49-112`) :
  - `titre` CHECK 1..120, `corps` CHECK 1..20000 ;
  - contrainte `UNIQUE(org, slug)` ;
  - RLS et seed des 7 slugs.
- `modules/contenus/service.ts` :
  - `getContenusAdminState` (l.103), `getContenu` (l.123) ;
  - `updateContenu` (l.157-223), avec verrou optimiste sur `updatedAt` et 409 en cas de conflit ;
  - `getParcoursPage` (l.226), `getRegionPage` (l.258) ;
  - types de vue l.52-69.
- `modules/contenus/store.ts` : l.179, 195, 213, 278, 310.
- Admin : `app/admin/contenus/{page.tsx,contenus-manager.tsx}`, API `app/api/admin/contenus/[slug]/{route.ts,body.ts}`. Tests : `modules/contenus/contenus.integration.test.ts`.
- Forme recommandée : table `contenu_vitrine_traduction (organisation_id, slug, locale IN ('ar','en'), titre, corps, updated_at, UNIQUE(org, slug, locale))`, avec les mêmes contraintes CHECK. `contenu_vitrine` reste inchangée.

## Ordre et migrations
- Aucun recoupement de slug entre les deux stories. Ordre retenu : 13.7, puis 13.6.
- Numéros de migration :
  - `main` : `inscriptions/0051` à `0055`, `contenus/0054` ;
  - branche : `iam/0056` (renommée depuis 0052 à la fusion du 07/12) ;
  - à venir : 13.5 en 0057, 13.7 en 0058, 13.6 en 0059.
