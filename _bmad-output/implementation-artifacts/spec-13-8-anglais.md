---
title: 'Story 13.8 — Anglais (lot 2)'
type: 'feature'
created: '2026-12-07'
status: 'review'
baseline_commit: 'b4640ce'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-5-e-mails-coureurs-en-arabe.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-6-decharge-et-reglement-traduits.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-7-contenus-editables-par-langue.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Le dictionnaire anglais du site existe depuis la 13.1, mais le parcours anglophone s'arrête aux pages. Un compte réglé sur `en` reçoit ses e-mails en français, car les gabarits anglais n'existent pas (13.5). La décharge et le règlement n'ont pas de traduction anglaise (13.6). Les contenus éditables acceptent déjà une traduction `en` (13.7), sans test qui le prouve sous `/en`.

**Approach :** La story s'appuie sur la branche qui réunit 13.5, 13.6 et 13.7, décidée par la session sous l'autorité « toute l'épopée » du PO (01/12/2026), relancée le 07/12/2026 (« il faut en terminer »).
- E-mails : `en` devient une langue d'e-mail à part entière. L'espace `emails` du dictionnaire anglais est traduit, le logo PNG anglais est créé, les liens sont préfixés `/en`, et la prévisualisation couvre `en`.
- Documents : une migration `0060` sème la traduction anglaise (brouillon, relue en 13.9) du règlement v3 et de la décharge v2, aux mêmes conditions que l'arabe en 0059.
- Contenus et activation : des tests prouvent le repli et la traduction sous `/en`, ainsi que le service de `/en` quand `en` figure dans `AZZEL_LANGUES_ACTIVES`.

## Boundaries & Constraints

**Always :**
- En `fr` et en `ar`, sorties identiques à avant la story (e-mails, pages, enregistrements). Les assertions existantes ne changent pas, sauf celles qui affirmaient « un compte `en` reçoit le français », remplacées par l'anglais.
- E-mails `en` : `<html lang="en">`, sans `dir`, police latine du gabarit. Ponctuation anglaise (« : » sans espace). Liens `/en/espace-coureur` et `/en/connexion` ; jamais de préfixe pour l'app coureurs.
- Code de connexion : langue de la page, sinon `account.locale`, sinon `fr`, `en` compris.
- Documents `en` : même règle de fraîcheur que l'arabe ; mention « seule la version française fait foi » en anglais (clé existante) ; `*_version` toujours française ; langue d'affichage `en` seulement si la traduction présentée était à jour.
- Noms propres en latin, mots génériques traduits (Agni Lhoudh stadium, Yakouren forest) ; marque « Aït Aïssi Sports Weekend » ; épreuves « The Aït Aïssi Grand Trail », « 28 km race ».
- Pas de nouvelle dépendance. Aucune migration existante modifiée.

**Never :**
- Ne pas traduire l'admin ni la PWA volontaires, ni l'e-mail d'invitation volontaire.
- Ne pas activer `en` en production (variable d'environnement, hors code).

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Notification en | `buildNotificationEmail(type, payload, {langue:'en'})`, 6 types | objet, texte, HTML en anglais ; `lang="en"` ; aucun fragment du dictionnaire fr |
| Code de connexion en | page `en` | e-mail anglais |
| File en | ligne `locale='en'` | envoi en anglais, lien `/en/espace-coureur` |
| Notification fr / ar | idem | identique à avant |
| Documents en à jour | `/en/acceptations` | texte anglais, mention, accès au français |
| Acceptation en | POST langue `en`, traduction à jour | version fr ; langue d'affichage `en` |
| Contenus en | `/en/region` avec et sans traduction `en` | anglais sans marque / français marqué `lang="fr"` |
| Activation | `AZZEL_LANGUES_ACTIVES=fr,ar,en` | `/en` servi, `en` proposé dans le sélecteur |
| Prévisualisation | script | 7 e-mails × {fr, ar, en} dans Mailpit |

</frozen-after-approval>

## Code Map

- E-mails : `lib/email-gabarit.ts` (`LangueEmail`, `langueEmail`, logo), `modules/notifications/email-contents.ts`, `modules/iam/email.ts`, `modules/notifications/preview-cli.ts`, dictionnaire `emails` de `packages/shared/src/dictionnaires/en.ts`.
- Documents : `modules/inscriptions/migrations/0059_documents_traductions.sql` (modèle), brouillons `scratchpad/trad/{reglement,decharge}-en.txt` et `titres-en.txt`.
- Contenus : `app/[lang]/region/page.test.tsx`, `modules/contenus/contenus.integration.test.ts`.
- Activation : `packages/shared/src/langues.ts`, `proxy.ts`, sélecteur de langue.

## Tasks & Acceptance

**Execution :**
- [x] E-mails anglais (gabarit, dictionnaire, logo, liens, code de connexion, prévisualisation) et leurs tests.
- [x] Migration `0060_documents_traductions_en.sql` et tests (page `/en/acceptations`, acceptation `en`).
- [x] Tests `/en/region` (traduction et repli) et activation de `en`.

**Acceptance Criteria :**
- Given un compte `en`, when un e-mail coureur part, then il est en anglais, avec des liens `/en`.
- Given `/en/acceptations` et une traduction anglaise à jour, when la page s'affiche, then le texte anglais est accompagné de la mention et de l'accès au français.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck`
- `pnpm test`
- `pnpm --filter web emails:preview`

## Implementation Notes

- Implémenteur Sonnet, relu par la session. `LangueEmail` = fr | ar | en ; `langueEmail()` ne ramène plus `en` au français. Gabarit `en` : `lang="en"` sans `dir`, police latine, deux-points collés, aucune espace insécable ni isolat. Logo `aitaissi-logo-email-en.png` rendu depuis `aitaissi-logo-negatif-en.svg`. Prévisualisation : 21 messages (7 × fr, ar, en).
- Migration `0060_documents_traductions_en.sql` : seed anglais (brouillon, relecture 13.9) du règlement v3 et de la décharge v2, même forme que 0059 (`source_version` lu dans `document.version`).
- Tests ajoutés : `/en/region` (traduction et repli), activation `fr,ar,en` et `fr,en`, page `/en/acceptations`, acceptation `en`, file d'envoi `en`. Assertions modifiées : seulement celles qui affirmaient qu'un compte `en` reçoit le français.
- Suite complète verte (4356 tests, 5 ignorés) sur la branche qui réunit 13.5, 13.6, 13.7 et 13.8.

## Spec Change Log

## Review Triage Log
