---
title: 'Story 13.2 — Écriture de droite à gauche et typographie arabe'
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

**Problem:** Depuis la 13.1, `/ar` pose `dir="rtl"`. Mais la feuille de style est écrite en gauche/droite (environ 45 déclarations physiques sur les surfaces publiques), et aucune police du site ne contient de glyphes arabes. La page n'est donc pas mise en miroir, et l'arabe tomberait sur une police système quelconque.

**Approach:** Les surfaces publiques et coureur passent en propriétés CSS logiques, et un test interdit le retour des propriétés physiques. Les éléments qui représentent un axe de distance ou une carte restent explicitement de gauche à droite. IBM Plex Sans Arabic (OFL), en deux graisses (400, 700) et en sous-ensemble arabe, est servie localement et ne s'applique que sous `html[lang="ar"]`.

## Boundaries & Constraints

**Always :**
- La version française à `/` ne change pas visuellement. Les propriétés logiques sont équivalentes en `ltr`, et les tests existants restent verts sans modification de leurs assertions, hors chemins et compteurs.
- La police arabe n'est téléchargée **jamais** sur une page française, y compris quand le sélecteur y affiche « العربية ». Pour cela, le changement de famille est porté par `html[lang='ar']`, jamais par `:lang(ar)`.
- Sous `/ar` : les familles de titre et de texte passent à IBM Plex Sans Arabic, avec Inter en repli pour le latin. Barlow Condensed n'est pas chargée. Le préchargement porte sur Plex Arabic 400 et Inter 400, et non sur Barlow 800.
- Sous `/ar` : `letter-spacing: 0` et `text-transform: none` partout. L'espacement des lettres casse la liaison des lettres arabes, et les capitales n'existent pas en arabe. L'interligne du texte courant est relevé. La taille de frappe de 15 px minimum est conservée (NFR-11).
- Restent de gauche à droite (`dir="ltr"` sur le conteneur) : cartes Leaflet et MapLibre, profil altimétrique et son curseur, piste des ravitaillements (échelle de distance). Dossards, temps et distances restent en chiffres occidentaux.
- Icônes et dégradés directionnels mis en miroir sous `[dir='rtl']` : chevron de `.vp__chevron`, voile `.aa-hero__veil`. L'onglet « Mon trail » passe au bord gauche.
- Budget NFR-2 mesuré sur `/` **et** sur `/ar`, mêmes seuils (300 Kio de chemin critique, 350 Kio de poids réel). La CI sert `ar`.
- Fichiers de police auto-hébergés, OFL versionnée à côté, sources conservées dans `docs/polices-source/` et élaguées par `scripts/sous-ensemble-polices.sh`.

**Never :**
- Ne pas convertir les CSS de l'admin ni des volontaires (en français, `ltr`).
- Pas de police par CDN. Pas d'autre graisse arabe que 400 et 700. Pas de police arabe dans les e-mails (13.5).
- Ne pas traduire de contenu (13.3, 13.4). Ne pas modifier la logique des cartes.

## I/O & Edge-Case Matrix

| Scénario | Entrée / état | Comportement attendu |
|---|---|---|
| Page française | `GET /` avec `fr,ar` actives (sélecteur visible) | aucun téléchargement de `ibm-plex-sans-arabic-*`, rendu identique |
| Page arabe | `GET /ar` | mise en page en miroir, Plex Arabic 400 préchargée, aucun fichier Barlow téléchargé |
| Axe de distance | `/ar/parcours`, profil, ravitos | profil, curseur et bornes ordonnés de gauche à droite comme en français |
| Surtitre | élément en capitales espacées sous `/ar` | `letter-spacing: 0`, `text-transform: none` |
| Garde CSS | une déclaration `margin-left` ajoutée dans `globals.css` | le test de propriétés logiques échoue |
| Admin | `/admin/*` | rendu inchangé, propriétés physiques conservées |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/{globals,dossier,vitrine-textes,vue-parcours,socle}.css`, `apps/web/src/app/[lang]/resultats/resultats.css` -- déclarations physiques à convertir (inventaire de l'éclaireur : globals 14, dossier 13, vitrine-textes 8, vue-parcours 3, resultats 4, socle 2). `border-left` d'encart → `border-inline-start` ; `text-align: right` (colonne de temps) → `end` ; rayons dissymétriques → `border-start-*-radius`.
- `apps/web/src/app/dossier.css:900-903` -- chevron fait de bordures et de `rotate(45deg)` pointant vers le bas : ne dépend pas du sens, exception épinglée.
- `apps/web/src/app/vitrine-textes.css:36-37` -- piste des ravitos (`left:var(--pos)` + `translateX(-50%)`) : garder en physique, conteneur `dir="ltr"`, exception épinglée.
- `apps/web/src/components/carte-maplibre.css:112-121` -- popup de carte : exception (carte LTR).
- `apps/web/src/components/profil-curseur.tsx:193` -- `style={{ left: % }}` : conteneur du profil en `dir="ltr"`.
- `apps/web/src/app/[lang]/resultats/carte-course.tsx`, `apps/web/src/components/carte-parcours.tsx`, `apps/web/src/components/profil-altimetrique.tsx` -- conteneurs à marquer `dir="ltr"`.
- `apps/web/src/app/globals.css:1950-1995` -- onglet et encart « Mon trail » (`right`, rayon `md 0 0 md`) ; `:1005` voile du hero (`linear-gradient(90deg…)`) ; `apps/web/src/app/vue-parcours.css:282` `.vp__chevron` (`rotate(-90deg)`).
- `apps/web/src/app/css-sans-litteraux.test.ts` -- modèle du nouveau garde (parcours récursif, fichier généré exclu, commentaires retirés, `EXCEPTIONS` à nombre épinglé).
- `apps/web/src/lib/tokens-css.ts` (+ `tokens-css.test.ts:31-38`, compte `@font-face` = 10) -- générateur des `@font-face` et des variables `--font-display` / `--font-body` ; `app/tokens-synchronises.css` est généré (`pnpm -F @azzel/web tokens:sync`), ne pas l'éditer à la main.
- `apps/web/src/components/coquille-site.tsx:58-84` -- préchargements de polices (Barlow 800, Inter 400), à rendre dépendants de la langue.
- Police source : `/private/tmp/claude-501/-Users-mouloudhaouili-Desktop-ouidou-Azzel/f6c75d8c-8b5a-43ca-bbd2-b2bddf20a054/scratchpad/polices-ar/fontsource-ibm-plex-sans-arabic-5.3.0/package/` (`files/ibm-plex-sans-arabic-arabic-{400,700}-normal.woff2`, `LICENSE` OFL, `400.css` pour l'`unicode-range`). Mesures : 400 = 42 848 o, 700 = 44 280 o avant élagage (Noto Sans Arabic écartée : +6 Ko par graisse).
- `scripts/sous-ensemble-polices.sh`, `docs/polices-source/` (README, OFL-*.txt) -- chaîne d'élagage à étendre.
- `scripts/check-budget.sh`, `scripts/mesure-chargement.mjs`, `.github/workflows/ci.yml:48-54,82,91` -- mesure limitée à `/`, aucune `AZZEL_LANGUES_ACTIVES` en CI.
- Ne pas toucher : `app/admin/**`, `app/volontaires/**`, `lib/email-gabarit.ts`, `apps/web/scripts/build-tuto-baridimob.ts`.

## Tasks & Acceptance

**Execution :**
- [ ] `docs/polices-source/` -- ajouter les sources Plex Arabic 400 et 700, `OFL-IBM-Plex-Sans-Arabic.txt`, et compléter le README ; `scripts/sous-ensemble-polices.sh` -- inclure ces fichiers ; générer `apps/web/public/charte/fonts/ibm-plex-sans-arabic-arabic-{400,700}-normal.woff2` et y copier l'OFL.
- [ ] `apps/web/src/lib/tokens-css.ts` (+ test) -- deux `@font-face` « IBM Plex Sans Arabic » avec `unicode-range` arabe et `font-display: swap` ; règle `html[lang='ar']` qui redéfinit les familles (Plex Arabic, puis Inter, puis replis), remet `letter-spacing` et `text-transform` à zéro et relève l'interligne du texte ; régénérer `tokens-synchronises.css`.
- [ ] `apps/web/src/components/coquille-site.tsx` (+ test) -- préchargements selon la langue : `ar` → Plex Arabic 400 + Inter 400 ; autres → inchangé.
- [ ] CSS des surfaces traduites (Code Map) -- conversion en propriétés logiques ; miroir `[dir='rtl']` pour `.vp__chevron` et `.aa-hero__veil` ; « Mon trail » en `inset-inline-end`.
- [ ] Composants carte, profil et piste des ravitos -- `dir="ltr"` sur le conteneur.
- [ ] `apps/web/src/app/css-proprietes-logiques.test.ts` -- interdit `margin|padding|border-(left|right)`, `left:`/`right:`, `text-align: left|right`, `float: left|right`, `border-(top|bottom)-(left|right)-radius` dans `src/**/*.css` hors `admin/`, `volontaires/` et le fichier généré ; exceptions épinglées avec raison.
- [ ] `scripts/check-budget.sh` -- répéter les mesures de chemin critique et de poids réel sur `/ar` quand elle répond 200 ; vérifier qu'aucun fichier `ibm-plex-sans-arabic` n'est téléchargé sur `/` ; `.github/workflows/ci.yml` -- `AZZEL_LANGUES_ACTIVES: fr,ar` pour le build et le budget.

**Acceptance Criteria :**
- Given `pnpm budget` avec `fr,ar`, when il tourne, then `/` ne télécharge aucun fichier Plex Arabic, et `/ar` est mesurée avec les mêmes seuils (écart à `/` consigné dans les Implementation Notes).
- Given les tests de contraste, de cibles tactiles et de garde CSS, when la suite tourne, then ils passent, y compris le nouveau garde.
- Given une capture de `/` avant et après, when on les compare à 390 px et à 1280 px, then aucune différence visible.

## Verification

**Commands :**
- `pnpm typecheck` -- 0 erreur.
- `pnpm test` (Postgres local via `scripts/dev-db.sh up`) -- suite verte.
- `pnpm budget` avec `AZZEL_LANGUES_ACTIVES=fr,ar` -- `/` inchangée, `/ar` mesurée.
- `bash scripts/sous-ensemble-polices.sh --verifier` -- polices servies conformes aux sources.

**Manual checks :**
- `next start` avec `fr,ar` : captures de `/` et `/ar` (390 px et 1280 px) ; `/ar` en miroir, profil et carte non inversés, onglet « Mon trail » à gauche.

## Implementation Notes

## Spec Change Log

## Review Triage Log
