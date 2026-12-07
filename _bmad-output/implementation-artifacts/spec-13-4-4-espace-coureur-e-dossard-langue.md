---
title: 'Story 13.4.4 — Espace coureur, e-dossard, checklist et choix de la langue'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: 'df7d534'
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
- [x] `AssistanceButton` des pages de la story : `libelle` et `mention` passés depuis le dictionnaire `assistance` (13.4.1) ; style de `.assistance-mention` (une seule fois, en 13.4.2).
- [x] Codes d'état et de motif sur les pièces de la checklist. Affichage par dictionnaire.
- [x] Dictionnaires `espaceCoureur`, `eDossard`, `checklist`, `statuts`.
- [x] `etapesEdossard(langue)` (`app/[lang]/espace-coureur/e-dossard/page.tsx:~168`) : étapes du e-dossard tirées du dictionnaire (reporté de la revue 13.4.3).
- [x] Route et réglage de la langue des e-mails, avec tests de la matrice (intégration).
- [x] `LogoutButton` des pages coureur : `destination` localisée et `libelleEnCours` traduit (revue 13.4.1).
- [x] Test transverse « aucun français sous /ar » sur les six pages coureur.

**Acceptance Criteria :**
- Given les écrans coureur sous `/ar`, when on les parcourt, then libellés, aides, validations et erreurs sont en arabe.
- Given un coureur connecté, when il choisit l'arabe pour ses e-mails, then `account.locale='ar'` est enregistré.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ;
- `pnpm test`.

## Implementation Notes

- Implémentation confiée à l'implémenteur (Sonnet), relue par la session.
- Checklist : chaque pièce porte `etat` (fait, refuse, expiree, en-attente-validation, apres-preuve, indisponible, a-faire) et `actionCode`, optionnels et additifs dans `packages/shared/src/dossier.ts`. Les textes fr (`texteSecondaire`, `actionLabel`) restent produits pour apps/runners et l'admin. `checklist-view.ts` affiche par code ; repli sur les textes fr seulement pour une pièce sans code (cache ancien).
- Langue des e-mails : `POST /api/coureur/langue` (`guardCoureur`, compte de la session seul, `estLangue`, `iam.langue_invalide` en 400). Formulaire `langue-emails-form.tsx` (fieldset/legend, région `role="status"` toujours montée). Langue actuelle lue dans `session.locale` (SELECT existant de `findSessionByTokenHash`).
- Inscription : la locale n'est plus écrite qu'à la création du dossier (`cree`, tiré de la lecture sous verrou d'`upsertCoureur`, retiré de la réponse JSON). Le réglage explicite du coureur prime ensuite. Choix par défaut de la session, à confirmer par le PO.
- Catégorie d'âge retrouvée par son libellé fr (`categorieDansLaLangue`), verrouillée par un test sur les quatre `AGE_CATEGORY_LABELS` ; plage de chiffres isolée en `ValeurLtr`.
- Test transverse `app/[lang]/aucun-francais-ar.test.tsx` sur les six pages coureur, avec garde non vide en fr.
- À traiter en 13.5 : un compte réglé sur `en` doit recevoir les e-mails en français tant que les gabarits anglais n'existent pas (13.8).
- Vérifications de la session : `pnpm typecheck` OK ; suite complète verte, 4046 tests (288 fichiers), intégration comprise, rejouée par la session après corrections de revue.

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-07) : relecteur unique (Sonnet). Tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | Distance arabe marquée `lang="fr"` dans le récapitulatif | medium | patch : nom seul marqué, test sans « km » |
| 2 | `letter-spacing` sur du texte arabe | rejeté | `tokens-css.ts` : `html[lang='ar'] * { letter-spacing: 0 !important }` |
| 3 | Locale des e-mails écrasée à chaque soumission d'inscription | medium | patch : écriture à la création seulement (choix par défaut, PO informé) |
| 4 | Catégorie par libellé fr ; plage « 18–39 » inversée en RTL | low | patch : test des 4 catégories, `ValeurLtr` |
| 5 | « Race: » en double (en) | low | patch : `Race date:` |
| 6 | Réglage de langue annoncé deux fois ; région live montée au succès | low | patch |
| 7 | Repli `a-faire` pour un texte secondaire inconnu | info | inatteignable, aucune action |
