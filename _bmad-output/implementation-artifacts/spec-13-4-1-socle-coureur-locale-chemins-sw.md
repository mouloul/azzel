---
title: 'Story 13.4.1 — Socle du parcours coureur : account.locale, chemins par langue, service worker, assistance'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '91ec4f4'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, le parcours coureur retombe en français dès qu'il passe par le serveur. Les redirections de session (`requireRolePage`), le `redirectTo` de `/api/auth/verify` et la prochaine étape de la checklist renvoient des chemins sans préfixe de langue. Rien n'enregistre la langue du coureur, alors que la 13.5 en a besoin pour ses e-mails. Le service worker de l'e-dossard hors ligne n'a pour portée que `/espace-coureur` (report 13.1, bloquant NFR-6 avant activation). Enfin, le bouton d'assistance est en français.

**Approach :** Première des quatre sous-stories de la 13.4. Le découpage est décidé par la session sous l'autorité « toute l'épopée » donnée par le PO le 2026-12-01 ; il est calqué sur la 13.3 :
- 13.4.1 : socle ;
- 13.4.2 : erreurs par code, connexion et inscription ;
- 13.4.3 : acceptations, preuve et fil d'étapes ;
- 13.4.4 : espace coureur, e-dossard, checklist et changement de langue.

Cette sous-story fait cinq choses :
- elle ajoute `account.locale` ;
- elle fait passer la langue de la page à la demande de code, à la vérification et à la soumission d'inscription ;
- elle localise les chemins coureur côté serveur ;
- elle enregistre un service worker par langue ;
- elle traduit `AssistanceButton` et ajoute la mention trilingue.

## Boundaries & Constraints

**Always :**
- Migration SQL (runner maison de `modules/inscriptions/migrate.ts`). `account.locale text NOT NULL DEFAULT 'fr' CHECK (locale IN ('fr','ar','en'))`. Les tests qui insèrent un `account` sans `locale` restent verts.
- Écriture de la locale :
  - à la création du compte (vérification du code), elle prend la langue de la page ;
  - une connexion ultérieure n'écrase pas une locale existante ;
  - une inscription soumise sous `/ar` écrit `locale='ar'` (critère 13.4).
- La langue reçue par les API est validée par `estLangue`. Valeur absente ou invalide : `fr`. Les clients natifs (`apps/runners`), qui n'envoient rien, gardent le comportement actuel.
- Chemins : `requireRolePage(role, langue?)` et les redirections coureur passent par `cheminLocalise`. `/admin` et `/volontaires` ne sont jamais préfixés. Sans langue, la sortie est identique à aujourd'hui.
- Service worker :
  - un enregistrement par langue (scope `/espace-coureur`, `/ar/espace-coureur`, `/en/espace-coureur`) ;
  - le SW connaît son préfixe (paramètre d'URL `lang`) ;
  - shell e-dossard et page hors ligne propres à la langue, avec `lang` et `dir` corrects et textes passés en paramètres ou en table interne ;
  - les caches d'une langue n'effacent pas ceux d'une autre ;
  - `Service-Worker-Allowed` est ajusté.
- `AssistanceButton` : libellé en prop, avec le français par défaut (les écrans volontaires ne changent pas). Sous `ar`/`en`, une mention indique que l'assistance répond en français, en arabe et en anglais.
- En `fr`, toute sortie est identique. Les assertions existantes ne changent pas.

**Never :**
- Ne pas traduire les textes des pages coureur (13.4.2 à 13.4.4), ni les e-mails (13.5).
- Ne pas changer le format de l'enveloppe d'erreur des API.
- Ne pas toucher au SW des volontaires.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Nouveau compte sous ar | vérification du code avec `langue=ar` | `account.locale='ar'` |
| Compte existant fr, connexion sous ar | vérification du code | `locale` reste `fr` |
| Inscription soumise sous ar | POST inscription avec `langue=ar` | `locale='ar'` |
| Langue invalide | `langue=xx` | traitée comme `fr` |
| Session absente sous ar | `requireRolePage('coureur','ar')` | redirect `/ar/connexion` |
| Redirection admin | `homePathForRole('admin')` sous ar | `/admin` (non préfixé) |
| verify sous ar | `redirectTo` | préfixé `/ar` |
| SW ar | navigation `/ar/espace-coureur/e-dossard` hors ligne | shell arabe servi, page hors ligne `lang="ar" dir="rtl"` |
| SW fr | comportement actuel | inchangé (tests existants verts) |
| Assistance ar | `AssistanceButton` | libellé arabe et mention trilingue |

</frozen-after-approval>

## Code Map

Voir `_bmad-output/implementation-artifacts/cadrage-13-4.md` (éclaireur, 2026-12-01), sections « Redirections », « account.locale », « Service worker ». Fichiers principaux :
- `modules/iam/{session.ts,constants.ts,store.ts:315-325,service.ts}` ;
- `app/api/auth/{code,verify}/route.ts` ;
- `modules/inscriptions/prochaine-etape.ts` ;
- route POST d'inscription ;
- `public/sw-coureur.js`, `components/pwa-register-coureur.tsx`, `next.config.ts`, `app/[lang]/espace-coureur/layout.tsx` ;
- `components/assistance-button.tsx` ;
- les formulaires client de connexion et d'inscription, qui envoient seulement la langue.

## Tasks & Acceptance

**Execution :**
- [ ] Migration `account.locale` (+ test d'intégration).
- [ ] Langue transmise et validée : code, verify, inscription. Écriture de la locale selon la matrice.
- [ ] Chemins coureur localisés côté serveur.
- [ ] SW par langue (+ tests SW, `next.config`).
- [ ] `AssistanceButton` traduit et mention trilingue (dictionnaires `assistance`).

**Acceptance Criteria :**
- Given la matrice, when les tests tournent, then chaque ligne est couverte.
- Given la suite complète (intégration comprise), when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ; `pnpm test` (Postgres local, migrations appliquées).

## Implementation Notes

- Implémentation déléguée à l'implémenteur (Sonnet), relue par la session.
- Migration `modules/iam/migrations/0056_account_locale.sql`. D'abord numérotée 0051, puis 0052, elle est renommée 0056 à la fusion de `main` du 07/12/2026 (main occupe 0051 à 0055), avec `ADD COLUMN IF NOT EXISTS`.
- Lecture de la langue : `lib/langue-requete.ts` (`langueDuCorps`). Si le champ est absent, la langue vaut `undefined` : les appels restent ceux d'avant, pour `apps/runners` et les tests. Si la valeur est invalide, elle vaut `fr`.
- Écriture de la locale :
  - à l'INSERT du compte, lors de la vérification du code ; jamais dans l'`ON CONFLICT` ;
  - après le succès de la soumission d'inscription (`setAccountLocale`, sous RLS `withOrg`) ;
  - une inscription sans langue n'écrit rien.
- Service worker :
  - paramètre `lang` présent seulement hors fr : URL et noms de cache fr inchangés ;
  - caches `az-coureur-<lang>-…` disjoints ;
  - table de textes hors ligne interne au SW, confrontée au dictionnaire ;
  - `Service-Worker-Allowed` posé par trois règles, selon le paramètre `lang`.
- `AssistanceButton` : composant traduisible, avec `libelle` et `mention`. Les pages coureur sont branchées avec leur traduction (13.4.2 à 13.4.4).
- Vérifications de la session : `pnpm typecheck` OK ; suite complète verte (3895 tests, 276 fichiers) ; après compléments de revue, suite complète 3898 tests (implémenteur), tests SW et `iam.integration` rejoués par la session (61 verts).

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-01) : relecteur unique (Sonnet), sur la sécurité, le SW, la non-régression fr et la matrice. Tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | Assistance traduite au niveau du composant seulement ; aucun appelant ne passe `libelle`/`mention` ; mention sans style | low | branchement et style avec la traduction des pages (13.4.2 à 13.4.4) |
| 2 | `horsLigne.texte`/`reouvrir` du SW non confrontés au dictionnaire | low | patch |
| 3 | Cas littéral « compte fr, connexion sous ar » non testé | low | patch |
| 4 | Comptes volontaires créés avant connexion : locale toujours fr | low | conforme ; à noter pour la 13.5 |
| 5 | Pas de `Service-Worker-Allowed` pour `?lang=fr` ou `?lang=xx` | low | URL jamais émise ; vérifier les en-têtes en recette |
| 6 | Collision de numéro 0051 avec `main` | low | patch : renommée 0052 |
| 7 | Numéro d'assistance non échappé dans `tel:` du SW | low (pré-existant) | même origine → reporté |
| 8 | `LogoutButton` non localisé depuis les pages coureur | low | 13.4.4 |
