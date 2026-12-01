---
title: 'Story 13.4.2 — Erreurs par code, connexion et inscription en arabe'
type: 'feature'
created: '2026-12-01'
status: 'in-progress'
baseline_commit: ''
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

## Spec Change Log

## Review Triage Log
