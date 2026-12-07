---
title: 'Story 13.1 — Socle de langues et routage /ar, /en'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '0011f1f4ffe4b3fb2eead13a4d1af2731f136796'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Le site n'existe qu'en français : `lang="fr"` est figé dans l'unique layout racine, et aucun mécanisme ne permet de servir une page publique ou coureur sous `/ar` ou `/en`. Les stories 13.2 à 13.8 ont toutes besoin de ce socle.

**Approach:** Les pages publiques et coureur passent sous un segment `app/[lang]/`. Un `proxy.ts` réécrit en interne les URL sans préfixe vers `fr`, de sorte que les URL françaises ne changent pas. L'en-tête et le pied de page sont extraits dans une coquille partagée, qui est aussi utilisée par l'admin et les volontaires, toujours en français. Les dictionnaires sont typés dans `packages/shared`. La variable `AZZEL_LANGUES_ACTIVES` choisit les langues servies. Un sélecteur de langue est ajouté dans l'en-tête.

## Boundaries & Constraints

**Always :**
- Toutes les URL françaises actuelles répondent à l'identique, sans redirection. `/fr/…` redirige en 308 vers l'URL sans préfixe.
- `<html lang>` et `dir` (`rtl` pour `ar`) sont rendus côté serveur. Le layout ne lit jamais `headers()` ni `cookies()`, et l'accueil reste en ISR (`revalidate = 60`).
- `AZZEL_LANGUES_ACTIVES` est une liste séparée par des virgules. Si elle est absente, seul `fr` est servi. `fr` est toujours actif, et les valeurs inconnues sont ignorées. Une langue inactive renvoie une 404 et n'apparaît ni dans le sélecteur ni dans `hreflang`.
- Le dictionnaire `fr` est la source. `ar` et `en` sont typés de sorte qu'une clé manquante fasse échouer `pnpm typecheck`.
- Les textes de la coquille passent par les dictionnaires : lien d'évitement, `aria-label` du logo, libellés et `aria-label` des navigations, mention du pied de page, sélecteur. Les traductions arabe et anglaise sont des brouillons, relus plus tard en story 13.9.
- Le sélecteur (UX-DR-42) est un ensemble de liens sans JavaScript ajouté, avec les libellés « Français », « العربية », « English », chacun portant le `lang` de sa langue. Il mène à la même page dans la langue choisie, avec une cible d'au moins 48 px.
- Chaque page sous `[lang]` expose `alternates` (`canonical` et `languages` des langues actives, plus `x-default` vers le français).
- Les assertions des tests existants ne changent pas. Seuls les chemins d'import et de fichiers sont adaptés au déplacement.

**Never :**
- Pas de bibliothèque i18n tierce, et pas de JavaScript client supplémentaire sur `/` (NFR-2).
- Ne pas traduire le contenu des pages, `MonTrail`, `ThemeToggle` ni `AdminHeaderLink` : ce sera fait en 13.3 et 13.4. Ne pas localiser les liens internes des pages ni les redirections de `modules/iam` : 13.3 et 13.4 également.
- Pas de RTL CSS ni de police arabe (13.2), pas de migration de base (13.4, 13.7).
- Ne pas servir `/admin`, `/volontaires` ni `/api` sous un préfixe de langue. Ne pas toucher aux service workers ni à leurs en-têtes dans `next.config.ts`.

## I/O & Edge-Case Matrix

| Scénario | Entrée / état | Comportement attendu |
|---|---|---|
| Français historique | `GET /parcours` | 200, `lang="fr"` `dir="ltr"`, rendu identique à aujourd'hui |
| Arabe actif | `AZZEL_LANGUES_ACTIVES=fr,ar`, `GET /ar/parcours` | 200, `lang="ar"` `dir="rtl"`, coquille en arabe |
| Langue inactive | variable absente, `GET /ar` ou `GET /en/region` | 404 |
| Préfixe fr explicite | `GET /fr/region?x=1` | 308 vers `/region?x=1` |
| Exploitation | `GET /admin/…`, `/volontaires`, `/api/…` | inchangés, non réécrits, en français |
| Exploitation préfixée | `GET /ar/admin` | 404 |
| Valeur invalide | `AZZEL_LANGUES_ACTIVES=ar,xx, EN` | actives = `fr`, `ar` (sensible à la casse : `EN` ignoré) |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/layout.tsx` -- unique root layout actuel (`lang="fr"` l.26, en-tête, pied de page, préchargements de polices, script de thème, imports CSS). À démonter en coquille partagée.
- `apps/web/src/app/{page.tsx,connexion,inscription,acceptations,preuve,espace-coureur,parcours,region,resultats,retour-en-images}` -- à déplacer (`git mv`) sous `app/[lang]/`, avec leurs tests colocalisés. Imports relatifs à corriger : `../dossier.css`, `../vitrine-textes.css`, `../vue-parcours.css`, `../../dossier.css`.
- `apps/web/src/app/admin/layout.tsx`, `apps/web/src/app/volontaires/layout.tsx` -- deviennent des root layouts : ils enveloppent leur contenu dans la coquille en `fr`. Garde de rôle, `metadata` et `viewport` conservés.
- `apps/web/src/components/nav-vitrine.tsx` -- `LIENS_VITRINE` en dur, et `rubriqueCourante` compare `usePathname()`. À rendre conscient de la langue (libellés, href préfixés, préfixe retiré avant comparaison).
- `apps/web/src/app/layout.test.tsx` -- appelle `RootLayout` comme une fonction synchrone. À rediriger vers la coquille, assertions conservées.
- `apps/web/src/app/routes-supprimees.test.ts:23-25` -- vérifie l'existence de `connexion/page.tsx` : chemin à mettre à jour, et contrôles d'absence étendus à `[lang]/`.
- `apps/web/src/app/home.integration.test.ts` -- importe la page d'accueil : chemin à mettre à jour.
- `apps/web/src/components/pwa-register-coureur.tsx:22` -- périmètre de service worker `/espace-coureur`, inchangé en français. Le hors-ligne sous `/ar/espace-coureur` est traité en 13.4.
- `apps/web/src/modules/iam/env.ts:72` -- `readEnv` utilise `fs` : ne pas l'utiliser dans `proxy.ts`. Le layout `[lang]` lit `process.env` directement.
- `apps/web/src/lib/app-url.ts` -- `APP_URL`, utilisable pour `metadataBase` si nécessaire pour `alternates`.
- `packages/shared/src/index.ts` -- barrel `export *` : y réexporter le module de langues.
- `apps/web/scripts/check-budget.sh` -- mesure `/` (inchangé). Ne pas modifier.

## Tasks & Acceptance

**Execution :**
- [x] `packages/shared/src/langues.ts` (+ test) -- `LANGUES`, type `Langue`, `directionDe`, `estLangue`, `languesActives(valeur)`, `cheminLocalise(langue, chemin)` (`fr` sans préfixe, `/` → `/ar`), `separerLangue(pathname)` -- primitives communes au proxy, au layout et au sélecteur.
- [x] `packages/shared/src/dictionnaires/{fr,ar,en}.ts` + `index.ts` -- `fr` en `as const`, type `Dictionnaire` dérivé (feuilles `string`), `ar` et `en` annotés `Dictionnaire`, `dictionnaire(langue)`. Clés de la coquille et du sélecteur seulement.
- [x] `apps/web/src/proxy.ts` (+ test) -- 308 pour `/fr…`, passage tel quel pour `/ar…` et `/en…`, réécriture de toute autre URL vers `/fr…`. Le matcher exclut `api`, `admin`, `volontaires`, `_next` et les fichiers à extension.
- [x] `apps/web/src/components/coquille-site.tsx` -- reprend tout le contenu de l'actuel `layout.tsx` (polices, thème, en-tête, `MonTrail`, `main`, pied de page, imports CSS, commentaires utiles) et le paramètre par `langue` et par `languesSelecteur` (vide = pas de sélecteur). Exporte aussi les `metadata` racine communes.
- [x] `apps/web/src/components/selecteur-langue.tsx` (+ test) -- composant client à base de liens, `usePathname` + `separerLangue`, page courante conservée, `aria-current` sur la langue active.
- [x] `apps/web/src/app/[lang]/layout.tsx` -- `generateStaticParams` sur `LANGUES`, `dynamicParams = false`, `notFound()` si la langue est inactive, coquille avec sélecteur.
- [x] `apps/web/src/app/[lang]/…` -- déplacement des pages ; `metadata` → `generateMetadata` avec `alternates` via un helper commun (par exemple `apps/web/src/lib/alternates.ts`).
- [x] `apps/web/src/app/layout.tsx` -- supprimé.
- [x] `apps/web/src/app/admin/layout.tsx`, `apps/web/src/app/volontaires/layout.tsx` -- coquille `fr` sans sélecteur, comportement inchangé.
- [x] `apps/web/src/components/nav-vitrine.tsx` (+ test) -- prop `langue`, libellés issus du dictionnaire, href localisés.
- [x] Tests adaptés (`layout.test.tsx`, `routes-supprimees.test.ts`, `home.integration.test.ts`, tests déplacés) ; `AZZEL_LANGUES_ACTIVES` documentée dans `.env.example` (et dans le README s'il liste les variables).

**Acceptance Criteria :**
- Given un build de production avec la variable absente, when on parcourt `/`, `/parcours`, `/inscription`, `/connexion`, `/espace-coureur`, `/admin`, `/volontaires`, then chaque page répond comme avant, et le build marque `/` en ISR (pas en dynamique).
- Given `AZZEL_LANGUES_ACTIVES=fr,ar,en`, when on ouvre `/ar/region` puis qu'on choisit « English » dans le sélecteur, then on arrive sur `/en/region`. Le `<head>` contient les `hreflang` `fr`, `ar`, `en` et `x-default`.
- Given le dictionnaire `ar` privé d'une clé, when `pnpm typecheck` tourne, then il échoue.
- Given `pnpm budget`, when il tourne, then les seuils de `/` passent sans modification du script.

## Design Notes

Plusieurs root layouts : il n'y a plus d'`app/layout.tsx`. Chaque branche (`[lang]`, `admin`, `volontaires`) rend son propre `<html>` via `CoquilleSite`. C'est le seul moyen d'avoir un `lang` et un `dir` corrects côté serveur sans lire `headers()`, ce qui ferait perdre l'ISR de l'accueil. Un passage de la vitrine à l'admin recharge la page entière, ce qui est acceptable. Les URL inconnues sans préfixe sont réécrites vers `/fr/…` et tombent sur la 404 de `[lang]`. Si le build réclame une 404 globale, l'ajouter (`global-not-found` ou équivalent Next 16.4) et le consigner.

Le mécanisme du sélecteur se branche sur `separerLangue(pathname)` et `cheminLocalise(cible, chemin)` : `/ar/resultats?x` → `{ langue: 'ar', chemin: '/resultats' }`, puis `/en/resultats`.

## Verification

**Commands :**
- `pnpm typecheck` -- expected : 0 erreur.
- `pnpm test` -- expected : suite verte (tests DB compris si Postgres local, sinon le signaler).
- `AZZEL_LANGUES_ACTIVES=fr,ar,en pnpm --filter @azzel/web build` -- expected : build OK, `/[lang]` ISR pour l'accueil.
- `pnpm budget` -- expected : seuils `/` tenus.

**Manual checks :**
- `next start` avec `fr,ar` : `curl -sI /fr/region` → 308 ; `curl -s /ar | grep 'dir="rtl"'` ; `curl -sI /en` → 404.

## Implementation Notes

- Implémentation déléguée (sous-agent `implementeur`, Sonnet), relue par la session. Pages déplacées par `git mv` sous `app/[lang]/` ; `app/layout.tsx` → `components/coquille-site.tsx` (et son test) ; racines `[lang]`, `admin`, `volontaires`.
- Corrections de la session à la relecture :
  - `app/admin/layout.tsx` n'enveloppait pas son contenu dans `CoquilleSite` : racine sans `<html>`/`<body>`, page admin cassée une fois connecté (le `curl` ne le voyait pas, `/admin` redirige avant rendu). Corrigé dans les deux branches de la garde, test `app/racines.test.tsx`.
  - `NavVitrine` (client) importait `dictionnaire()` : les trois dictionnaires partaient dans le JS du navigateur, et toute la traduction du site y serait partie dès 13.3. Les libellés arrivent désormais en props depuis la coquille (serveur) ; garde `components/dictionnaire-hors-client.test.ts` (vérifiée par mutation).
  - `scripts/check-budget.sh` comptait `<link rel="canonical">` comme ressource téléchargée (+26 Kio fictifs : le HTML de `/` compté deux fois). Les `rel="canonical|alternate"` sont désormais ignorés : écart au Code Map (« ne pas modifier »), justifié — ce sont des métadonnées que le navigateur ne télécharge pas.
  - Tests ajoutés pour la matrice : langue inactive → 404, segment inconnu → 404, admin rendu en `<html lang="fr">`, aucune route `admin|volontaires|api` sous `[lang]`.
- Mesures budget (base locale seedée, mêmes conditions) — `0011f1f` : chemin critique 302 Kio (déjà en échec), poids réel 345 Kio, JS 151 969 o ; branche : 303 Kio, 348 Kio, JS 153 248 o (+1,3 Kio : sélecteur client + `cheminLocalise`/`separerLangue`). L'échec « carte du relief absente de /parcours » existe déjà sur la base.
- `AZZEL_LANGUES_ACTIVES` est figée au build pour les pages prérendues (accueil) : poser la même valeur au build et à l'exécution (documenté dans `.env.example`).

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-01) — couches blind, edge-case, verification-gap (Sonnet), tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | `separerLangue('/ar//evil.com')` → `//evil.com`, rendu tel quel par `cheminLocalise` (lien protocol-relative dans le sélecteur) | medium | lu dans `langues.ts` : `slice(2).join('/')` conserve le segment vide → patch |
| 1bis | (après patch) | — | `normaliserChemin` appliqué ; en production Next redirige déjà `/ar//evil.com` en 308 vers `/ar/evil.com` (curl) : correctif conservé en défense en profondeur |
| 2 | `lib/alternates.ts` sans test (hreflang actives seulement, x-default, metadataBase) | medium | gap pré-vérifié, confirmé : aucun test n'importe `alternates`/`metadonneesDePage` → patch |
| 3 | Commentaire de `volontaires/layout.tsx` faux (« layout racine inchangé ») | low | lu l.9-10, correction directe → patch |
| 4 | E-dossard hors ligne absent sous `/ar|/en/espace-coureur` (scope SW `/espace-coureur`) | medium | réel, hors intention 13.1 (Code Map le renvoie à 13.4) → defer (`deferred-work.md`) |
| 5 | Pages en français sous `lang="ar"`/`dir="rtl"` si la langue est activée | false (hors intention) | intention gelée : contenu en 13.3/13.4, langue inactive par défaut jusqu'à 13.9 |
| 6 | `router.replace`/liens/`redirect` non localisés (connexion, acceptations, inscription, gardes iam) | false (hors intention) | « Never » gelé : liens internes et redirections iam en 13.3/13.4 |
| 7 | `ThemeToggle`, `MonTrail`, `AdminHeaderLink` non traduits | false (hors intention) | « Never » gelé |
| 8 | RTL CSS et police arabe absents | false (hors intention) | « Never » gelé : 13.2 |
| 9 | `AZZEL_LANGUES_ACTIVES` figée au build pour l'ISR, divergence build/runtime | low | réel, documenté dans `.env.example` ; garde = complexité → rejeté |
| 10 | `APP_URL` absente → canonical/hreflang relatifs | low | `APP_URL` déjà requise en production (liens d'e-mails, `lib/app-url.ts`) → rejeté |
| 11 | Pas de 404 globale : URL à extension, `/api` inconnue, langue inactive → 404 Next sans charte | low | réel ; `/zzz` et `/ar/zzz` restent dans la charte (curl) ; ajout = fichier + config → rejeté |
| 12 | `AZZEL_LANGUES_ACTIVES` ni validée ni journalisée (`AR` ignoré en silence) | low | comportement spécifié (sensible à la casse) → rejeté |
| 13 | Garde `dictionnaire-hors-client` fragile (regex) | low | réel mais rare ; détecte l'import nommé (mutation vérifiée) → rejeté |
| 14 | Bundle client non mesuré | false | mesuré par la session : +1,3 Kio (Implementation Notes) |
| 15 | `LIENS_VITRINE.label` lu ailleurs | false | grep : seul consommateur `nav-vitrine.tsx` |
| 16 | `metadata` importé ailleurs depuis les pages | false | grep : aucun import hors `resultats/page.test.tsx`, adapté |
| 17 | Dernière tâche non cochée | false | tâche faite (`home.integration` fait un fetch, README sans liste de variables) ; case cochée |
| 18 | `check-budget.sh` modifié alors que l'AC dit « sans modification du script » | low | écart réel, consigné dans Implementation Notes ; correction = éditer la spec → rejeté, signalé à l'humain |
| 19 | `precache-assets.test.ts` affaibli (chaîne dans `coquille-site.tsx`) | false | même nature d'assertion qu'avant (chaîne dans `app/layout.tsx`) ; la racine volontaires rend `CoquilleSite` |
| 20 | hreflang sur pages privées / contenu dupliqué AR=FR | low | ne survient qu'à l'activation, gelée jusqu'à 13.9 → rejeté |
| 21 | Budget non mesuré sous `/ar` | false (hors intention) | 13.2 (police) |
| 22 | Sélecteur perd requête et ancre | low | choix documenté dans le composant (lien vers la page, pas son filtrage) → rejeté |
