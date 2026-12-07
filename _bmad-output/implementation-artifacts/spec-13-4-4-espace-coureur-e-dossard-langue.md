---
title: 'Story 13.4.4 — Espace coureur, e-dossard, checklist et choix de la langue'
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

**Problem :** Sous `/ar`, l'espace coureur, l'e-dossard et la checklist sont en français. La checklist compare des chaînes françaises (`texteSecondaire`, `CHECKLIST_VALIDATION_EXPIREE`) pour déduire l'état d'une pièce, ce qui empêche de la traduire. Le statut affiché et le libellé d'épreuve viennent de `domain.ts` en français. Enfin, le coureur ne peut pas changer la langue de ses e-mails (`account.locale`, créé en 13.4.1). Dernière sous-story de la 13.4.

**Approach :**
- Faire porter aux pièces de la checklist un code d'état et de motif, en plus des textes actuels, et en déduire l'affichage par le dictionnaire.
- Traduire l'espace coureur et l'e-dossard.
- Ajouter dans l'espace un réglage « langue des e-mails » (fr, ar, en) qui écrit `account.locale` : route API authentifiée, limitée au compte de la session.
- Clore la 13.4 par un test transverse : aucune page coureur sous `/ar` ne contient de texte d'interface français.

## Boundaries & Constraints

**Always :**
- En `fr`, le rendu est identique. Les assertions existantes ne changent pas. Les textes français de la checklist restent produits pour les appelants existants (`apps/runners`, admin).
- Le réglage de langue :
  - n'accepte que `fr`, `ar` ou `en` (`estLangue`) ;
  - n'écrit que le compte de la session ;
  - répond par l'enveloppe d'erreur standard (code traduit côté interface) ;
  - est accessible : groupe de boutons radio étiqueté, cible de 48 px ou plus.
- Le dossard, le QR et les numéros restent en chiffres occidentaux, de gauche à droite.
- Le test transverse couvre `/ar/connexion`, `/ar/inscription`, `/ar/acceptations`, `/ar/preuve`, `/ar/espace-coureur` et `/ar/espace-coureur/e-dossard`.

**Never :**
- Ne pas envoyer d'e-mail dans la langue choisie : c'est la 13.5. Ce réglage ne fait qu'enregistrer.
- Ne pas changer la langue de navigation quand la langue des e-mails change. Les deux réglages sont indépendants.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Espace ar | `/ar/espace-coureur` | interface en arabe, checklist traduite (états fait, refusé, expiré, à faire) |
| Pièce expirée | code d'état `expiree` | libellé arabe, sans comparaison de chaîne française |
| E-dossard ar | `/ar/espace-coureur/e-dossard` | arabe, dossard en chiffres occidentaux |
| Changer la langue | POST `{locale:'ar'}` authentifié | `account.locale='ar'` |
| Langue invalide | `{locale:'xx'}` | 400, enveloppe standard, rien n'est écrit |
| Sans session | POST | 401 |
| fr | espace et e-dossard | identiques |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-4.md` §1, §4 et §7 :
- `app/[lang]/espace-coureur/*` (`checklist-view.ts`, `e-dossard/page.tsx`) ;
- `modules/inscriptions/{service,domain}.ts` (checklist, `statutAffiche`, `libelleEpreuve`) ;
- `modules/iam/store.ts` (écriture de `locale`).

## Tasks & Acceptance

**Execution :**
- [ ] `AssistanceButton` des pages de la story : `libelle` et `mention` passés depuis le dictionnaire `assistance` (13.4.1) ; style de `.assistance-mention` (une seule fois, en 13.4.2).
- [ ] Codes d'état et de motif sur les pièces de la checklist. Affichage par dictionnaire.
- [ ] Dictionnaires `espaceCoureur`, `eDossard`, `checklist`, `statuts`.
- [ ] `etapesEdossard(langue)` (`app/[lang]/espace-coureur/e-dossard/page.tsx:~168`) : étapes du e-dossard tirées du dictionnaire (reporté de la revue 13.4.3).
- [ ] Route et réglage de la langue des e-mails, avec tests de la matrice (intégration).
- [ ] `LogoutButton` des pages coureur : `destination` localisée et `libelleEnCours` traduit (revue 13.4.1).
- [ ] Test transverse « aucun français sous /ar » sur les six pages coureur.

**Acceptance Criteria :**
- Given les écrans coureur sous `/ar`, when on les parcourt, then libellés, aides, validations et erreurs sont en arabe.
- Given un coureur connecté, when il choisit l'arabe pour ses e-mails, then `account.locale='ar'` est enregistré.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ;
- `pnpm test`.

## Implementation Notes

## Spec Change Log

## Review Triage Log
