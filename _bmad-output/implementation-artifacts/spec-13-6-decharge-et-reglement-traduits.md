---
title: 'Story 13.6 — Décharge et règlement traduits à titre indicatif'
type: 'feature'
created: '2026-12-02'
status: 'review'
baseline_commit: '9346251'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/cadrage-13-6-13-7.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-4-3-acceptations-preuve-fil-etapes.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, la décharge et le règlement s'affichent en français, marqués `lang="fr"` depuis la 13.4.3. Le coureur arabophone accepte donc un texte qu'il ne lit pas. Par ailleurs, l'acceptation enregistre la version du document, mais pas la langue dans laquelle il a été lu.

**Approach :** Une migration `0055` crée la table `document_traduction` (organisation, slug, locale, titre, contenu, `source_version`, `updated_at`), avec RLS. Elle ajoute aussi au coureur la langue d'affichage de chaque acceptation. Elle sème la traduction arabe des documents en vigueur, rédigée en brouillon et à relire par le comité en 13.9, avec `source_version` égale à la version française en vigueur.

Sous `/ar`, la page d'acceptations affiche la traduction quand `source_version` vaut `document.version`. Elle l'accompagne de la mention « seule la version française fait foi » et d'un accès direct au texte français. Sinon, elle affiche le français seul.

L'acceptation enregistre toujours la version française. La langue d'affichage est recalculée côté serveur : `ar` seulement si la traduction présentée était à jour, `fr` sinon.

## Boundaries & Constraints

**Always :**
- `decharge_version` et `reglement_version` portent toujours la version française. Le format des données existantes ne change pas. Les acceptations antérieures prennent `fr` comme langue d'affichage.
- La langue d'affichage enregistrée ne dépend jamais d'un champ envoyé par le client. Le serveur la déduit de la langue de la page transmise, validée, et de la fraîcheur de la traduction.
- Mention « seule la version française fait foi » visible avant les cases à cocher, dans la langue de la page, avec un lien ou un dépliant vers le texte français complet. Ce texte français est marqué `lang="fr" dir="ltr"`.
- Traduction périmée ou absente : le français seul est affiché, sans mention, comme aujourd'hui, mais marqué `lang="fr"`.
- RLS sur `document_traduction`, alignée sur `document`.
- En `fr`, la page et l'enregistrement sont identiques. Les assertions existantes ne changent pas.

**Never :**
- Ne pas créer d'admin des documents.
- Ne pas modifier le texte français ni sa version.
- Ne pas modifier les migrations existantes.
- Ne pas traduire en anglais ici (13.8).

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Traduction à jour | `/ar/acceptations` | texte arabe, mention « seule la version française fait foi », accès au français |
| Traduction périmée | `document.version` ≠ `source_version` | français seul (marqué `lang="fr"`) |
| Acceptation sous ar, traduction à jour | POST acceptation, langue `ar` | `*_version` = version fr ; langue d'affichage `ar` |
| Acceptation sous ar, traduction périmée | idem | langue d'affichage `fr` |
| Langue falsifiée | corps `langue='xx'` | traitée comme `fr` |
| Acceptation sous fr | POST | identique à aujourd'hui ; langue d'affichage `fr` |
| Données existantes | migration | acceptations antérieures en `fr` ; contraintes respectées |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-6-13-7.md` § 13.6.

## Tasks & Acceptance

**Execution :**
- [x] Migration `modules/inscriptions/migrations/0055_documents_traductions.sql` : table, RLS, colonnes de langue sur `coureur`, seed des traductions arabes.
- [x] Store et service : lecture de la traduction à jour ; `acceptDocuments` enregistre la langue d'affichage.
- [x] Page et formulaire d'acceptations : traduction, mention, accès au français, repli.
- [x] Tests : matrice complète, intégration comprise.

**Acceptance Criteria :**
- Given la page d'acceptations sous `/ar`, when elle s'affiche, then la traduction arabe est présentée avec la mention « seule la version française fait foi » et un accès direct à la version française.
- Given une acceptation faite sous `/ar`, when elle est horodatée, then l'enregistrement référence la version française du document et note la langue d'affichage.
- Given une modification de la version française, when la traduction n'a pas été mise à jour, then la page affiche la version française seule.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck`
- `pnpm test`

## Implementation Notes

- Implémenteur Sonnet, relu par la session. Migration `0059_documents_traductions.sql` : table `document_traduction` (RLS FORCE alignée sur `document`), colonnes `coureur.decharge_locale` / `reglement_locale` nullables (CHECK fr/ar/en ; NULL se lit `fr`, pas de contrainte de paire avec l'horodatage de 0004 pour ne pas casser les écritures directes), acceptations existantes passées à `fr`, seed arabe (brouillon, relecture 13.9) conditionné au règlement v3 et à la décharge v2.
- Fraîcheur évaluée par document, dans la transaction d'acceptation ; la langue vient de `langueDuCorps` (page), jamais d'un champ client. Accès au français par un `<details>` imbriqué en `lang="fr" dir="ltr"`, qui ne déverrouille pas la case.
- `document_traduction` classée dans `TABLES_PRESERVEES` du reset (peuplée par la migration).
- Suite complète : 1 échec par délai dépassé (5 s) dans `rapports.integration.test.ts`, sous charge, hors périmètre ; le fichier relancé seul passe (8/8).
- Non vérifié : rendu navigateur de la page d'acceptations sous /ar.

## Spec Change Log

- 2026-12-07 (session) : numéro de migration seulement, intention inchangée. `main` occupe déjà 0055 (`inscriptions/0055_reglement_changement_parcours.sql`). La migration de cette story devient `0059_documents_traductions.sql`. La mention « 0055 » de la section figée se lit 0059.
- Le règlement en vigueur est celui modifié par `0055_reglement_changement_parcours.sql` (main). La traduction semée doit partir de ce texte, et `source_version` doit valoir la version posée par cette migration.

## Review Triage Log
