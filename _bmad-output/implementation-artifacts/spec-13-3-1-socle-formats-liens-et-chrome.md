---
title: 'Story 13.3.1 — Formats par langue, liens localisés et chrome de la coquille'
type: 'feature'
created: '2026-12-01'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-1-socle-de-langues-et-routage.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, la coquille garde encore des textes français : bascule de thème, onglet et encart « Mon trail », lien « Administration ». Les liens internes des pages de la vitrine ramènent vers les URL françaises. Et aucun outil ne formate dates et nombres selon la langue, alors que les sous-stories 13.3.2 à 13.3.4 en ont besoin.

**Approach :** Ajouter dans `packages/shared` des fonctions de formatage paramétrées par la langue (arabe : `ar-DZ`, chiffres occidentaux, fuseau d'Alger ; français : sortie identique à aujourd'hui). Passer tous les liens internes des pages de la vitrine par `cheminLocalise`. Traduire le chrome client par des libellés résolus côté serveur et passés en props. Première des quatre sous-stories de la 13.3 (découpage décidé par le PO le 2026-12-01).

## Boundaries & Constraints

**Always :**
- En `fr`, toute sortie est identique à aujourd'hui (texte, formats de date et de nombre, href). Les assertions des tests existants ne changent pas ; seuls leurs appels de rendu peuvent recevoir les nouvelles props.
- Formats `ar` : `Intl` en `ar-DZ` avec `numberingSystem: 'latn'`, `timeZone: 'Africa/Algiers'`. `en` : `en-GB`, mêmes options. Les fonctions existantes de `datetime.ts` gardent leur signature et leur sortie.
- Composants client : aucun n'importe `dictionnaire()`. Leurs libellés, et les href qu'ils affichent, arrivent en props depuis la coquille (serveur). Le garde `dictionnaire-hors-client` reste vert.
- Liens internes des pages de la vitrine (accueil, parcours, région, résultats, retour en images, `section-parcours`) et de « Mon trail » : `cheminLocalise(langue, …)`, requête conservée (`/connexion?parcours=inscription` → `/ar/connexion?parcours=inscription`).
- `AdminHeaderLink` : libellé traduit, href `ADMIN_HOME_PATH` jamais préfixé (l'admin reste en français).
- Traductions arabes = brouillons, relues en 13.9 ; `en` complété (le typecheck l'exige).

**Never :**
- Ne pas traduire le contenu des pages ni leurs metadata (13.3.2 à 13.3.4). Ne pas remplacer les `Intl` codés en dur dans les composants de parcours et de résultats (ils le seront dans leur sous-story).
- Ne pas localiser `session.espace` dans « Mon trail » ni les redirections de `modules/iam` (13.4).
- Pas de bibliothèque tierce.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Nombre fr | `formaterNombre('fr', 1186)` | identique à `new Intl.NumberFormat('fr-FR').format(1186)` |
| Nombre ar | `formaterNombre('ar', 1186.5, { maximumFractionDigits: 1 })` | chiffres occidentaux uniquement (aucun caractère U+0660–U+0669) |
| Date ar | date ISO UTC du jour de course, `ar` | chiffres occidentaux, fuseau d'Alger (pas de décalage de jour à minuit UTC) |
| Lien | page sous `/ar`, lien « Participer » | `href="/ar/connexion?parcours=inscription"` |
| Lien fr | page sous `/` | href inchangés |
| Admin | lien « Administration » sous `/ar` | libellé arabe, `href` = `ADMIN_HOME_PATH` |

</frozen-after-approval>

## Code Map

- `packages/shared/src/datetime.ts:1-50` -- `DEFAULT_LOCALE = 'fr-FR'`, `FUSEAU_PRODUIT`, `formatLocal{Date,Time,Heure,DateTime}(iso, locale)`. Ne pas changer leur sortie ; ajouter à côté (ou dans un nouveau `packages/shared/src/formats.ts`, réexporté) `localeDe(langue)`, `formaterNombre`, `formaterDate`, `formaterHeure` paramétrés par `Langue`.
- `packages/shared/src/langues.ts` -- `Langue`, `cheminLocalise` (normalise les `//`, conserve `?…`).
- `packages/shared/src/dictionnaires/{fr,ar,en}.ts` -- ajouter les clés `chrome` (thème : groupe, clair, sombre ; Mon trail : onglet, titre, textes, boutons, chargement, fermer ; administration).
- `apps/web/src/components/coquille-site.tsx:63-123` -- rend `AdminHeaderLink`, `ThemeToggle`, `MonTrail` : leur passer libellés et href résolus.
- `apps/web/src/components/theme-toggle.tsx:20-21,105` -- libellés « Thème clair », « Thème sombre », `aria-label="Thème"`.
- `apps/web/src/components/mon-trail.tsx:24-25,135-260` -- `LIEN_ME_CONNECTER`, `LIEN_M_INSCRIRE` (exportés, utilisés par des tests), textes de l'encart et de l'onglet. `session.espace` reste tel quel.
- `apps/web/src/components/admin-header-link.tsx:62-64` -- « Administration ».
- Liens en dur à localiser : `apps/web/src/app/[lang]/page.tsx:197,272,293,314`, `parcours/page.tsx:92,95`, `region/page.tsx:65,68`, `resultats/page.tsx:108,111`, `retour-en-images/page.tsx:146,149`, `apps/web/src/components/section-parcours.tsx:282,332` (composant serveur : recevoir `langue`). Rechercher aussi les `redirect(` de ces pages.
- Tests : `mon-trail.test.tsx`, `theme-toggle` (s'il existe), `coquille-site.test.tsx`, `section-parcours.test.tsx`, `page.test.tsx` des pages ; `scripts/check-budget.sh:217-219` vérifie `href="/connexion"` et `href="/connexion?parcours=inscription"` sur `/` (doit rester vrai).

## Tasks & Acceptance

**Execution :**
- [ ] `packages/shared/src/formats.ts` (+ test, export dans `index.ts`) -- `localeDe`, `formaterNombre`, `formaterDate`, `formaterHeure` couvrant la matrice.
- [ ] `packages/shared/src/dictionnaires/{fr,ar,en}.ts` -- clés `chrome`.
- [ ] `apps/web/src/components/{theme-toggle,mon-trail,admin-header-link}.tsx` (+ tests) -- props de libellés (et href pour Mon trail) ; plus aucun texte français en dur dans leurs rendus.
- [ ] `apps/web/src/components/coquille-site.tsx` (+ test) -- résout et transmet libellés et href selon `langue` ; test `ar` : aucun des anciens libellés français dans le chrome.
- [ ] Pages de la vitrine et `section-parcours.tsx` -- liens via `cheminLocalise(langue, …)` ; test par page (ou paramétré) : sous `ar`, tous les liens internes rendus commencent par `/ar`.

**Acceptance Criteria :**
- Given `/ar/parcours` servie, when on lit l'en-tête, l'onglet « Mon trail » et la bascule de thème, then aucun texte français n'y figure (hors noms propres).
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.
- Given `pnpm budget` avec `fr,ar`, when il tourne, then `/` ne régresse pas de plus de 1 Kio par rapport à `4e2f999` (mesure consignée).

## Verification

**Commands :**
- `pnpm typecheck` -- 0 erreur.
- `pnpm test` (Postgres local ; s'assurer qu'aucune autre suite ne tourne sur `azzel_test`) -- vert.
- `AZZEL_LANGUES_ACTIVES=fr,ar pnpm budget` -- mesures de `/` et `/ar` consignées.

## Implementation Notes

## Spec Change Log

## Review Triage Log
