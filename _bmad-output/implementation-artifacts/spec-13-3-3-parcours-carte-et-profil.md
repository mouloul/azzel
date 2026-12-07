---
title: 'Story 13.3.3 — Parcours, carte 3D, profil et ravitaillements en arabe'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '61f8706'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-3-2-accueil-region-retour-en-images.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** La page parcours et ses composants (section parcours, vue parcours, carte 3D, profil altimétrique, curseur, liste et données des ravitaillements) affichent leur texte en français sous `/ar`. Ils formatent aussi distances, dénivelés et heures avec des `Intl` `fr-FR` codés en dur. Deux reports de la 13.2 attendent du vrai texte arabe : l'interligne des titres serrés, et des `dir="ltr"` posés sur des conteneurs entiers alors qu'ils contiendront des libellés arabes.

**Approach :** Extraire les textes dans les dictionnaires, y compris les noms et descriptions des ravitaillements de `ravitaillements-parcours.ts` (décision PO). Formater via `formats.ts` selon la langue. Limiter `dir="ltr"` à l'axe et aux graphiques (axes, échelles, SVG) : les libellés suivent la langue de la page. Relever l'interligne des titres serrés sous `html[lang='ar']`. Troisième sous-story de la 13.3.

## Boundaries & Constraints

**Always :**
- En `fr`, sortie identique : textes, formats, attributs. Les assertions existantes ne changent pas ; seuls les appels de rendu peuvent recevoir `langue` ou des libellés.
- Composants client : libellés et langue en props depuis un parent serveur. Aucun `dictionnaire()` côté client (garde `dictionnaire-hors-client`).
- Nombres, distances, altitudes, heures : chiffres occidentaux, via `formaterNombre` / `formaterHeure`. Le sens du profil et de la carte reste de gauche à droite (départ à gauche).
- `dir="ltr"` gardé seulement sur l'axe, le SVG du profil, la carte et la piste graphique. Les libellés (noms de ravitos, infobulles, légendes) prennent la direction de la page.
- Titres serrés (`.aa-hero__title`, citations) : interligne relevé sous `html[lang='ar']` uniquement, sans changer `fr`.
- Noms de lieux propres non traduits (translittérés seulement s'ils sont déjà en arabe dans la donnée).

**Never :**
- Ne pas toucher aux résultats (13.3.4) ni au parcours coureur (13.4).
- Ne pas changer le tracé, le GPX ni la logique du profil et de la carte.
- Pas de nouvelle dépendance ni de nouvelle police.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Parcours ar | `/ar/parcours` rendue | aucun texte d'interface français (hors noms propres) |
| Distance ar | 28,4 km | chiffres occidentaux, unité traduite |
| Ravitos ar | liste des ravitaillements | noms et descriptions en arabe, issus du dictionnaire |
| Profil ar | SVG du profil | axe de gauche à droite (`dir="ltr"` sur le graphique seul), légende en `dir` de la page |
| Parcours fr | `/parcours` | HTML inchangé (tests existants verts) |
| Titre hero ar | `.aa-hero__title` sous `html[lang='ar']` | interligne au moins 1.25, `fr` inchangé |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/[lang]/parcours/page.tsx` -- page, metadata.
- `apps/web/src/components/section-parcours.tsx` (serveur, reçoit déjà `langue`), `vue-parcours.tsx`, `carte-parcours.tsx`, `carte-maplibre.ts`, `profil-altimetrique.tsx`, `profil-curseur.tsx`, `profil-curseur-montage.tsx`, `ravitaillements-liste.tsx`, `ravitaillements-parcours.ts`.
- `packages/shared/src/dictionnaires/{fr,ar,en}.ts`, `packages/shared/src/formats.ts`.
- CSS des titres : `apps/web/src/lib/tokens-css.ts` (`arabicDeclarations`) ou la feuille de la vitrine ; garde `app/css-proprietes-logiques.test.ts`.

## Tasks & Acceptance

**Execution :**
- [ ] Dictionnaires : espaces `parcours`, `carte`, `profil`, `ravitaillements`.
- [ ] Composants paramétrés par la langue et les libellés ; `Intl` codés en dur remplacés par `formats.ts`.
- [ ] `dir="ltr"` limité aux graphiques ; libellés en direction de la page.
- [ ] Interligne arabe des titres serrés.
- [ ] Tests : page parcours sous `ar`, sans texte d'interface français ; ravitos en arabe ; `dir="ltr"` absent des conteneurs de libellés.

**Acceptance Criteria :**
- Given `/ar/parcours`, when on lit la page, la carte et le profil, then tout le texte d'interface est en arabe, avec des chiffres occidentaux et des graphiques de gauche à droite.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ; `pnpm test`.

## Implementation Notes

- Implémentation déléguée (`implementeur`, Sonnet), relue par la session.
  - Nouveaux espaces : `unites`, `parcours`, `carte`, `profil`, `ravitaillements`.
  - Noms de points de passage et services traduits par id (`modules/contenus/parcours/libelles-points.ts`).
  - Repères de la carte rédigés côté serveur par langue : l'API trace lit `?lang=`, l'URL fr est inchangée (`?v=N`).
  - Interligne arabe des titres serrés sous `html[lang='ar']`.
- `dir="ltr"` : sur `vp__toile` et `vp__zone`, il est aussi présent en fr. C'est sans effet visuel, comme les îlots de la 13.2.
- Correction de la session, budget :
  - Les composants client recevaient les espaces `carte`, `profil` et `unites` entiers, une fois par épreuve. Résultat : poids réel de `/` à 360 359 o, au-dessus de 350 Kio.
  - Correctif : constructeurs de libellés élagués (`components/libelles-client.ts`) et contexte client unique par section (`contexte-libelles-vue.tsx`).
  - Mesure après correction (`fr,ar`) :

    | Page | Poids réel | Chemin critique |
    |---|---|---|
    | `/` | 358 581 o (+702 o par rapport à `61f8706`) | 312 252 o (+850 o) |
    | `/ar` | 397 879 o | 331 972 o |

    Sur `/ar`, ce n'est qu'un avertissement non bloquant : le budget est traité en 13.3.4.
- Après corrections de revue : `pnpm typecheck` OK, suite complète verte (3837 tests, 274 fichiers) rejouée par la session. MapLibre : locale passée seulement hors fr (fr inchangé, commandes natives comme avant).
- Composants `CarteParcours` et `ProfilAltimetrique` : aucun appelant en dehors de leurs tests. Ils sont traduits malgré tout. Leur suppression sort du périmètre.

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-01) : un seul relecteur (Sonnet), sur trois angles. Tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 0 | (session) Budget de `/` dépassé par les libellés client | high | patch : libellés élagués et contexte unique |
| 1 | Bulles et bouton « Recentrer » héritent de `dir="ltr"` | medium | `carte-maplibre.ts:150` → patch |
| 2 | Contrôles natifs MapLibre en anglais sous `/ar` | medium | aucune `locale` passée à `Map` → patch |
| 3 | Test « aucun français » aveugle aux ids et services inconnus, sans `unites` | medium | patch |
| 4 | Tests sur des composants orphelins | false | hors périmètre, consigné |
| 5 | Route trace non testée | low | patch |
| 6 | `lang` invalide mis en cache immuable | low | patch : cache court |
| 7 | Lignes « distance » et « titre hero » de la matrice testées indirectement | low | cascade vérifiée par le relecteur → rejeté |
| 8 | D+ traduit par trois termes différents | low | patch |
| 9 | Pastille départ « ن » | low | patch : « ا » |
| 10 | « Barrière horaire » | low | patch : « الحدّ الزمني للمرور » |
| 11 | Glissements de sens sur `ravito-3`, `moyenne-ravito-2` | low | patch |
| 12 | Typographie (espace avant « : »), « قمر صناعي » | low | patch |
| 13 | Libellés arabes dans la piste ltr | low | piste = axe, conforme → recette visuelle 13.9 |
| 14 | Conseil fr du ravito 4 contradictoire (« Inutile de remplir complètement : il n'y a plus de point d'eau après ») | low | source française hors périmètre → signalé au PO |
