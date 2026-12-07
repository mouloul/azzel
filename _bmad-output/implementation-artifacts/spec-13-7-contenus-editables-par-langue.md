---
title: 'Story 13.7 — Contenus éditables par langue'
type: 'feature'
created: '2026-12-02'
status: 'review'
baseline_commit: '9346251'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/cadrage-13-6-13-7.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Les 7 contenus éditables de la vitrine n'existent qu'en français. Ils sont stockés dans `contenu_vitrine` (parcours, consignes de sécurité, région, hébergement, restauration, annexes). Sous `/ar`, ils s'affichent donc en français, marqués `lang="fr"` depuis la 13.3. L'organisatrice n'a aucun moyen de saisir leur version arabe ou anglaise.

**Approach :**
- Créer une table `contenu_vitrine_traduction` (organisation, slug, locale `ar`|`en`, titre, corps, `updated_at`), avec les mêmes contraintes et la même RLS que `contenu_vitrine`. Cette dernière reste intacte. Migration `0054`.
- À la lecture, servir la traduction de la langue de la page si elle existe. Sinon, servir le français, marqué `lang="fr" dir="ltr"` (mécanisme de la 13.3).
- Dans l'admin des contenus (en français), proposer un onglet par langue : Français, العربية, English. Chaque traduction s'enregistre avec son propre verrou optimiste et peut être supprimée pour revenir au repli.

## Boundaries & Constraints

**Always :**
- Les contenus français existants restent tels quels, octet pour octet. La migration n'écrit rien dans `contenu_vitrine`.
- Une traduction est complète ou absente : titre et corps sont renseignés tous les deux, avec les mêmes bornes que le français.
- RLS sur la nouvelle table, alignée sur `contenu_vitrine`. Seuls les rôles d'organisation peuvent écrire. Lecture publique comme pour le français.
- Admin : l'interface reste en français (libellés en dur autorisés, hors périmètre des dictionnaires). L'onglet d'une langue indique si la traduction existe. L'édition arabe se fait dans un champ `dir="rtl" lang="ar"`.
- API admin : même enveloppe d'erreur et même contrôle de rôle que l'édition française. Verrou optimiste : 409 si `updatedAt` est dépassé.
- Sous `/ar`, une traduction présente s'affiche sans marque `lang="fr"`. Sans traduction, la marque `lang="fr" dir="ltr"` reste.
- En `fr`, rendu identique. Les assertions existantes ne changent pas.

**Never :**
- Ne pas toucher à la décharge ni au règlement (13.6).
- Ne pas traduire l'admin.
- Ne pas modifier les migrations existantes.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Migration | base existante | 7 contenus fr intacts ; table de traductions vide |
| Traduction ar présente | `/ar/region` | titre et corps arabes, sans `lang="fr"` |
| Traduction absente | `/ar/region` | français marqué `lang="fr" dir="ltr"` |
| Admin enregistre ar | PUT slug `region`, locale `ar` | traduction écrite ; `/ar/region` la sert |
| Conflit | `updatedAt` périmé | 409 |
| Locale invalide | `locale='fr'` ou `'xx'` sur la route de traduction | 400 |
| Rôle non organisateur | coureur | 403 |
| Suppression | DELETE traduction | repli français |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-6-13-7.md` § 13.7.

## Tasks & Acceptance

**Execution :**
- [x] Migration `modules/contenus/migrations/0054_contenus_traductions.sql`, avec RLS et droits.
- [x] Store et service : lecture par langue avec repli ; écriture et suppression avec verrou.
- [x] Pages de la vitrine (`region` et parcours) : contenu traduit ou repli marqué.
- [x] Admin : onglets de langue et routes.
- [x] Tests : matrice complète, intégration comprise.

**Acceptance Criteria :**
- Given les 7 slugs, when la migration passe, then chaque contenu peut avoir un titre et un corps par langue, et les contenus français actuels sont conservés tels quels.
- Given l'admin des contenus, when l'organisatrice édite un slug, then elle dispose d'un onglet par langue.
- Given un contenu sans version arabe, when il est affiché sous `/ar`, then la version française s'affiche, marquée `lang="fr"` et `dir="ltr"`.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck`
- `pnpm test`

## Implementation Notes

- Implémenteur Sonnet, relu par la session. Table `contenu_vitrine_traduction` (0058) avec FK composite vers `contenu_vitrine` (ON DELETE CASCADE) et RLS FORCE alignée sur 0014. `getRegionPage(deps, langue)` / `getParcoursPage(deps, langue)` : chaque bloc porte `traduit`. Route `api/admin/contenus/[slug]/traductions/[locale]` (PUT, DELETE ; version en corps ou `?updatedAt=`) ; DELETE d'une traduction absente → 404.
- Page parcours inchangée : elle n'affiche que les épreuves, jamais le titre ni le corps des blocs `parcours-*` ; seule `/region` affiche des blocs éditables (dont les consignes de sécurité).
- Session : la table est ajoutée aux `TABLES_PURGEES` du reset de recette (saisie dans l'admin, aucune migration ne la peuple ; le test exige qu'une table préservée soit non vide après reset).
- Écart mineur relevé : les onglets de langue de l'admin se parcourent à la touche Tab, sans navigation aux flèches (motif ARIA tabs). Admin hors périmètre des contraintes UX publiques ; à reprendre si besoin.

## Spec Change Log

- 2026-12-07 (session) : numéro de migration seulement, intention inchangée. `main` occupe déjà 0051 à 0055 (`contenus/0054_parcours_28_km_13_km.sql`). La migration de cette story devient `modules/contenus/migrations/0058_contenus_traductions.sql`. La mention « 0054 » de la section figée se lit 0058.

## Review Triage Log
