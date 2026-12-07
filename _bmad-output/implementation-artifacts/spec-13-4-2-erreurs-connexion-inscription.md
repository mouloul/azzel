---
title: 'Story 13.4.2 — Erreurs par code, connexion et inscription en arabe'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '756de60'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/cadrage-13-4.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-4-1-socle-coureur-locale-chemins-sw.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, la connexion (formulaire, guide d'inscription) et l'inscription (page et formulaire) affichent leurs libellés, aides et validations en français. Les erreurs de domaine montrées au coureur sont des chaînes françaises produites par le serveur (`error.message` et `error.action` de l'enveloppe, messages de `fields`), alors que le critère 13.4 exige des codes traduits côté interface.

**Approach :** Ajouter aux dictionnaires une section `erreurs`, indexée par le code de l'enveloppe. En `fr`, elle reprend mot pour mot les chaînes actuelles. Un helper `libelleErreur(textes, code)` replie sur `<préfixe>.internal_error` pour un code inconnu. Les validations de champs passent par des codes de règle avec paramètres. Le serveur continue d'envoyer ses messages français, pour `apps/runners` et les tests, mais l'interface web ne les affiche plus. Traduire ensuite la connexion et l'inscription.

## Boundaries & Constraints

**Always :**
- L'enveloppe d'API ne change pas de forme. Le champ `fields` peut porter, en plus du message, un code de règle et ses paramètres (ajout rétrocompatible).
- Les formulaires client reçoivent leurs libellés et leur table d'erreurs en props depuis la page serveur. Un code inconnu affiche le repli générique de la langue, jamais une chaîne française du serveur, sauf en `fr` où le message serveur reste le repli historique.
- En `fr`, le rendu est identique : textes, messages d'erreur, validations. Les assertions existantes ne changent pas.
- Les nombres des messages (tentatives, délais) passent par des gabarits `{n}` (`interpoler`).
- `CompteurPlaces` et `AssistanceButton` reçoivent la langue (13.3.2 et 13.4.1).

**Never :**
- Ne pas toucher aux acceptations, à la preuve, au fil d'étapes ni à l'espace coureur (13.4.3 et 13.4.4), sauf pour la table `erreurs` partagée.
- Ne pas traduire `edition.messageCloture` (contenu éditable, 13.7) : sous `ar` et `en`, l'envelopper dans `lang="fr" dir="ltr"`.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Code invalide sous ar | réponse `iam.code_invalid` | message et action en arabe, issus du dictionnaire |
| Code inconnu sous ar | `iam.zzz` | repli générique arabe |
| Champ invalide sous ar | `fields.telephone` règle `format` | message arabe |
| Délai entre bornes | règle avec `{min}`, `{max}` | nombres interpolés, chiffres occidentaux |
| Connexion fr | toute erreur | texte identique à aujourd'hui |
| Pages ar | `/ar/connexion`, `/ar/inscription` | aucun texte d'interface français (hors noms propres et contenus en base marqués) |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-4.md` §1, §2 :
- `app/[lang]/connexion/*` ;
- `app/[lang]/inscription/*` ;
- `modules/inscriptions/{errors,domain,numero-transaction}.ts` ;
- `modules/iam/errors.ts` ;
- `packages/shared/src/error-envelope.ts`.

## Tasks & Acceptance

**Execution :**
- [ ] `AssistanceButton` des pages de la story : `libelle` et `mention` passés depuis le dictionnaire `assistance` (13.4.1) ; style de `.assistance-mention` (une seule fois, en 13.4.2).
- [ ] Section `erreurs` (tous les codes iam et inscriptions exposés au coureur, codes de règle des champs) et `libelleErreur`.
- [ ] Codes de règle et paramètres dans `fields`, sans retirer les messages.
- [ ] Connexion et inscription traduites. Formulaires branchés sur les codes.
- [ ] Tests : matrice ; « aucun français sous ar » pour les deux pages (avec garde non vide) ; parité des clés `erreurs` avec les codes émis (liste extraite des `toApiError`).

**Acceptance Criteria :**
- Given une erreur de domaine sous `/ar`, when elle s'affiche, then elle vient du dictionnaire arabe par son code.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ;
- `pnpm test`.

## Implementation Notes

- Implémentation confiée à l'implémenteur (Sonnet), relue par la session.
- Erreurs :
  - section `erreurs` (`iam`, `inscriptions`, `champs`) et helpers `libelleErreur` / `libelleRegle` (`packages/shared/src/dictionnaires/erreurs.ts`) ;
  - affichage par `apps/web/src/lib/erreur-affichee.ts` : en fr, le message serveur reste le repli historique ; ailleurs, seul le dictionnaire est affiché.
- Champs :
  - `checkInscriptionInput` produit des codes de règle et leurs paramètres ; `validateInscriptionInput` en dérive les messages fr inchangés ;
  - `fields.regles` est ajouté sur le fil seulement. `apps/runners` ne lit jamais `fields` (vérifié par le relecteur).
- Écarts acceptés :
  - les codes à plusieurs variantes de texte côté serveur (`dossier_valide`, `dossier_a_reprendre`) ont un texte unique hors fr ;
  - pays localisés côté serveur par `Intl.DisplayNames` ;
  - fil d'étapes encore en français sur `/ar/inscription` (13.4.3) ;
  - noms de wilayas en latin (noms propres).
- Vérifications de la session : `pnpm typecheck` OK ; suite complète verte (3932 tests, 279 fichiers) ; après corrections de revue, 3935 tests verts (rejoués par la session). Compromis « المدة: {n} دقيقة » et « . لا يزال بإمكانك تصحيحه » à revoir à la relecture 13.9.

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-02) : relecteur unique (Sonnet). Tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | Formulaires client non testés sur leurs chemins d'erreur (429, réseau, `closed`, 401) | medium | aucun environnement DOM dans le projet → reporté en recette manuelle 13.9 |
| 2 | Parité codes ↔ clés tenue par une liste écrite à la main | low | patch : extraction automatique |
| 3 | Pluriel arabe agrammatical (places, durée) | low | patch : formulations indépendantes du nombre |
| 4 | Placeholder email et distance du récapitulatif en dur hors fr | low | patch |
| 5 | `epreuve.inconnue` affiche les slugs hors fr | low | patch |
| 6 | « Cinq » tentatives non relié à `MAX_CODE_ATTEMPTS` | low | patch : test de cohérence |
| 7 | Typographie arabe (`echeance.apres`, `attente.apres`) | low | patch |
| 8 | `libelleErreur` peut renvoyer un message vide | low | patch |
