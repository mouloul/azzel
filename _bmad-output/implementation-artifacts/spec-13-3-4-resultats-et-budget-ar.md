---
title: 'Story 13.3.4 — Résultats en arabe et budget /ar rebloquant'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: 'a655d54'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-3-3-parcours-carte-et-profil.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** La page résultats (classements en direct, carte de la course, fraîcheur des données) est en français sous `/ar`. `classements.ts` et `fraicheur-course.ts` produisent des chaînes françaises (libellés de catégories, « il y a 2 min », « Abandon »…). Depuis la 13.2, le budget de `/ar` n'est mesuré qu'en avertissement, en attendant que le contenu arabe soit en place.

**Approach :** Traduire la page et ses composants dans les dictionnaires. Paramétrer `classements.ts` et `fraicheur-course.ts` par la langue, avec `fr` par défaut et une sortie `fr` inchangée. Mesurer `/ar` une fois la vitrine traduite, refixer ses seuils et rendre la mesure de nouveau bloquante (report 13.2). Dernière sous-story de la 13.3, qui clôt la story 13.3.

## Boundaries & Constraints

**Always :**
- En `fr`, sortie identique. Les signatures existantes de `classements.ts` et `fraicheur-course.ts` restent valides, la langue étant un paramètre optionnel qui vaut `'fr'` par défaut. Les appelants hors vitrine (admin, volontaires, `apps/runners`) ne changent pas.
- Temps, dossards, rangs, écarts : chiffres occidentaux, de gauche à droite (`dir="ltr"` sur la cellule ou le nombre seul).
- Composants client : libellés en props.
- Budget `/ar` : viser d'abord les seuils NFR-2 (300 Kio de chemin critique, 350 Kio de poids réel). Pour y arriver, deux leviers :
  - resserrer le sous-ensemble Plex Arabic aux lettres de l'arabe utilisées en Algérie (retirer les lettres persanes, ourdoues et étendues ainsi que les chiffres arabo-indiens, inutiles avec des chiffres occidentaux) ;
  - éviter de charger des graisses latines inutiles sous `/ar`.

  Si la mesure reste au-dessus, fixer des seuils `/ar` propres à cette page : mesure réelle plus 5 % au maximum, consignée, et signalée au PO comme écart NFR-2 à confirmer. Dans les deux cas, la mesure redevient bloquante (`AR_SEUILS_OK` supprimé). Les seuils de `/` ne changent pas.

**Never :**
- Ne pas modifier les calculs de classement ni la logique de fraîcheur.
- Ne pas traduire l'admin chrono ni la PWA volontaires.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Résultats ar | `/ar/resultats` | aucun texte d'interface français, temps en chiffres occidentaux |
| Fraîcheur ar | données vieilles de 2 min | libellé arabe |
| Appel existant | `classements.ts` sans langue | sortie française identique |
| Budget | `AZZEL_LANGUES_ACTIVES=fr,ar pnpm budget` | `/ar` mesurée et bloquante, `/` inchangée |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/[lang]/resultats/page.tsx`, `resultats-live.tsx`, `carte-course.tsx`.
- `packages/shared/src/classements.ts`, `apps/web/src/lib/course/fraicheur-course.ts`.
- `scripts/check-budget.sh` (`AR_SEUILS_OK`, seuils /ar), `.github/workflows/ci.yml`.

## Tasks & Acceptance

**Execution :**
- [ ] Dictionnaires : espace `resultats` (+ libellés de classements et de fraîcheur).
- [ ] Page et composants traduits ; `classements.ts`/`fraicheur-course.ts` paramétrés par la langue.
- [ ] Tests ar (page, fraîcheur, classements) ; tests fr existants inchangés.
- [ ] Budget `/ar` remesuré, seuils refixés, mesure bloquante ; mesures consignées.

**Acceptance Criteria :**
- Given `/ar/resultats`, when on la lit, then tout le texte d'interface est en arabe.
- Given `pnpm budget` avec `fr,ar`, when il tourne, then `/ar` est contrôlée de façon bloquante et `/` ne régresse pas.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ; `pnpm test` ; `AZZEL_LANGUES_ACTIVES=fr,ar pnpm budget`.

## Implementation Notes

- Implémentation déléguée (`implementeur`, Sonnet), relue par la session.
  - Espace `resultats` ajouté aux dictionnaires.
  - Nouveau module partagé `packages/shared/src/libelles-course.ts` (unités, catégories d'âge, fraîcheur, état vide), utilisé par `classements.ts`, `carte.ts` et `fraicheur-course.ts`. La langue y est un paramètre optionnel, `fr` par défaut.
  - Aucun appelant hors vitrine ne change (vérifié par grep).
  - `remplirModele` duplique `interpoler`. C'est volontaire : importer les dictionnaires et les formats faisait entrer environ 739 o gzip dans un chunk de `/`.
- Budget `/ar` : levier (a) seul. Plex Arabic est élagué aux lettres arabes de base, voyelles brèves, tatweel et ponctuation arabe. La forme arabe a été comparée sous harfbuzz sur 860 mots du dictionnaire : aucun écart.
  - Plex 400 : 38 764 o → 14 220 o.
  - Plex 700 : 39 980 o → 14 504 o.
- Mesures `/ar` :

  | Mesure | Avant | Après | Seuil NFR-2 |
  |---|---|---|---|
  | Chemin critique | 331 972 o | 306 374 o | 300 Kio |
  | Poids réel | 397 879 o | 347 612 o | 350 Kio |

  `/ar` tient les seuils NFR-2, sans seuil dérogatoire. La mesure est de nouveau bloquante (`AR_SEUILS_OK` supprimé). La marge du chemin critique n'est que de 826 o.
- `/` reste en échec sur ses seuils absolus, déjà dépassés sur `main`. Sa mesure est stable : 312 152 / 359 342 o contre 312 263 / 359 417 o pour un HEAD propre construit avec les mêmes données.
- Après corrections de revue : `pnpm typecheck` OK, suite complète verte (3863 tests, 275 fichiers) rejouée par la session.
- Les noms d'épreuve saisis en base (« La Grande Boucle — 35 km ») restent en latin sous `/ar` : ce sont des contenus éditoriaux, traités en 13.7.

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-01) : relecteur unique (Sonnet), tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | Marge du chemin critique /ar de 826 o, mesure « environ » | low | patch : octets exacts consignés ; marge signalée au PO |
| 2 | Plage de police dupliquée, sans garde « caractères ar ⊂ plage » | medium | patch : constante unique et test ; plage non élargie (budget) |
| 3 | Ligne de position : dossard, nom latin et arabe sans isolation bidi | medium | patch : `<bdi>` hors fr |
| 4 | `join(', ')` dans une phrase arabe | low | patch : « ، » |
| 5 | Noms d'épreuve en latin sous /ar | false (décision) | contenu éditorial, 13.7 |
| 6 | Test « aucun français » sans `LIBELLES_COURSE.fr` ni `vitrine` | low | patch |
| 7 | Parité `heureLocaleCourse`/`formaterHeure` non testée | low | patch (+ test de `remplirModele`) |
| 8 | Zoom Leaflet à 30 px | low (pré-existant) | reporté (deferred-work) |
| 9 | Tables ar/en de `libelles-course` dans le client fr (< 1 Ko) | low | mesure de `/` stable → accepté |
| 10 | Commentaire recollé dans `sous-ensemble-polices.sh` | low | patch |
| 11 | Traductions de l'échantillon correctes | — | — |
| 12 | (session) Zoom Leaflet passé de l'anglais à « Zoomer » en fr : contraire à « fr identique » | medium | patch : titres traduits seulement hors fr |
