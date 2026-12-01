---
title: 'Mise en production VPS et page de garde avec compte à rebours'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '34d0988b3f6eb846d0dfe1b3b9b4b3f2243d2a1e'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/deploiement-recette.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** La production doit tourner sur le VPS IONOS sous `trail-ait-aissi.com` avant le 15/12/2026, mais le site ne doit être visible du public qu'à partir du 15/12/2026 à 8 h (UTC+1, soit `2026-12-15T07:00:00Z`). Rien dans le dépôt ne permet aujourd'hui de construire une image de production ni de masquer le site.

**Approach:** Une image Docker du workspace complet (Next + CLI `pnpm -F @azzel/web …` utilisables par les crons), un reverse proxy TLS, et un portail dans `proxy.ts` piloté par la variable `AZZEL_OUVERTURE` : avant cette date, toute page sert une page de garde avec compte à rebours ; à l'heure dite, le site s'ouvre seul, sans redéploiement. Un lien d'aperçu secret laisse l'équipe utiliser le vrai site avant l'ouverture.

## Boundaries & Constraints

**Always:**
- Sans `AZZEL_OUVERTURE` (dev, recette Vercel, tests), comportement strictement inchangé.
- Date invalide dans `AZZEL_OUVERTURE` → portail **fermé** (on ne publie pas par erreur), erreur journalisée.
- Laissés libres pendant le portail : `/bientot`, `/_next/*`, fichiers à extension (statiques, SW, polices, logos), `/api/sante` (moniteur), `/api/cron/*` (protégé par `CRON_SECRET`).
- Aperçu : `?apercu=<AZZEL_APERCU_SECRET>` (secret ≥ 32 caractères, sinon aperçu désactivé) pose un cookie `httpOnly; Secure; SameSite=Lax` valable jusqu'à l'ouverture + 1 jour, dont la valeur est une empreinte SHA-256 du secret (jamais le secret en clair), puis redirige vers l'URL sans le paramètre. Comparaison à temps constant.
- Pendant le portail : pages → réécriture interne vers `/bientot` (URL inchangée, HTTP 200, `Cache-Control: no-store`) ; `/api/*` non libres → 503 JSON enveloppe d'erreur `@azzel/shared` + `Retry-After`.
- Après l'ouverture, `/bientot` → redirection 307 vers `/`.
- Page de garde : marque (logo charte), « Week-end Sportif Aït Aïssi », compte à rebours jours/heures/minutes/secondes, ligne « Ouverture le mardi 15 décembre 2026 à 8 h ». Rendu serveur complet sans JS (date lisible) ; le JS ne fait qu'animer, corrige le décalage d'horloge client via l'heure serveur rendue, et recharge la page à zéro. `aria-live` poli sur un résumé à la minute, pas à la seconde. En-tête/pied du site (navigation) masqués sur cette page. CSS sans littéraux de couleur (tokens), clair et sombre.
- Domaine canonique `trail-ait-aissi.com` ; `www.` → redirection permanente (301, Traefik) vers l'apex. HTTPS automatique (Let's Encrypt).
- **Décision (01/12, renégociée par l'utilisateur) — pilotage :** le VPS héberge déjà ASIREM (`docs/DEPLOIEMENT.md`) : **aucun reverse proxy propre**, Azzel passe par le Traefik d'ASIREM (réseau externe `proxy`, labels préfixés `azzel-`, aucun `ports:`), dans `/var/www/azzel` (projet Compose `azzel`). Image construite en `linux/amd64` sur le Mac et poussée sur `ghcr.io/mouloul/azzel-web` par `deploy/deploy.sh` (modèle : `deploy.sh` d'ASIREM). Crons dans la crontab de l'hôte via `docker compose run --rm -T outils …`. **Certificat : Let's Encrypt**, résolveur `le` ajouté au Traefik d'ASIREM (une modification du dépôt ASIREM + un redéploiement, documentés, non appliqués par cette spec). Healthcheck du conteneur sans la base (Traefik écarte les conteneurs « unhealthy »).
- **Décision (01/12) — accès pendant le compte à rebours :** tout est masqué, `/admin` et `/volontaires` compris ; l'équipe passe par le lien d'aperçu secret.
- **Décision (01/12) — périmètre :** déploiement et page de garde restent dans une seule spec (≈ 1 900 tokens accepté).

**Never:**
- Pas de base Postgres sur le VPS : la base de production reste Supabase (spine).
- Pas de `output: 'standalone'` : les crons ont besoin du workspace et de `tsx` dans le conteneur (README, section Coolify).
- Aucun secret dans l'image ni dans le dépôt ; aucun `git push`.
- Ne pas toucher au routage des langues (branche `feat/13-*`) : le portail doit vivre dans un module isolé que le futur `proxy.ts` multilingue appellera en premier.

## I/O & Edge-Case Matrix

| Scénario | Entrée / état | Résultat attendu |
|---|---|---|
| Avant ouverture, visiteur | `GET /parcours` | 200, contenu `/bientot`, URL inchangée |
| Avant ouverture, API | `POST /api/inscriptions/...` | 503 JSON + `Retry-After` |
| Moniteur | `GET /api/sante` | traité normalement |
| Aperçu valide | `GET /?apercu=<secret>` | cookie posé, 307 vers `/`, puis site réel |
| Aperçu faux / secret trop court | `?apercu=x` | page de garde, aucun cookie |
| Heure atteinte | `now ≥ AZZEL_OUVERTURE` | site normal, `/bientot` → `/` |
| Variable absente | — | aucun portail |
| Variable invalide | `AZZEL_OUVERTURE=demain` | portail fermé + log d'erreur |
| Compte à rebours à zéro côté client | horloge client atteint la cible | rechargement unique de la page |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/layout.tsx` -- layout racine (en-tête, `NavVitrine`, pied) ; la page de garde s'y insère, masquer en-tête/pied par CSS `body:has(.page-garde)`.
- `apps/web/src/app/globals.css:85-97` -- `.header-logo` : logos `/charte/logos/aitaissi-logo(.svg|-negatif.svg)` à réutiliser.
- `apps/web/src/app/css-sans-litteraux.test.ts` -- garde anti-littéraux de couleur : la nouvelle CSS doit passer.
- `apps/web/src/app/api/sante/route.ts` -- sonde à laisser libre.
- `apps/web/src/app/api/cron/echeances/route.ts` -- route cron protégée `CRON_SECRET`, à laisser libre.
- `apps/web/src/modules/iam/env.ts` -- `readEnv` lit des fichiers via `fs` : **ne pas l'utiliser dans `proxy.ts`**, lire `process.env`.
- `../Azzel-multilingue/apps/web/src/proxy.ts` -- futur proxy des langues (non fusionné) : forme `export function proxy` + `config.matcher` à suivre ; le portail s'exposera comme fonction pure appelable en tête.
- `packages/shared` -- `createErrorEnvelope` pour le 503.
- `apps/web/package.json` -- scripts `build`, `start`, `db:migrate`, `emails:send`, `emails:j7`, `inscriptions:echeances`, `preuves:exporter`.
- `.env.example` -- référence des variables ; y documenter `AZZEL_OUVERTURE`, `AZZEL_APERCU_SECRET`.
- `README.md` (section crons) -- les crons VPS attendent `pnpm` à la racine du dépôt dans le conteneur.

## Tasks & Acceptance

**Execution:**
- [x] `apps/web/src/lib/portail-ouverture.ts` (+ `.test.ts`) -- fonctions pures : lecture/validation de `AZZEL_OUVERTURE`, décision (libre / garde page / garde API / aperçu), empreinte et vérification du cookie -- testable sans Next.
- [x] `apps/web/src/proxy.ts` (+ `.test.ts`) -- branche le portail ; matcher excluant `_next` et fichiers à extension -- couvre toute la matrice I/O.
- [x] `apps/web/src/app/bientot/page.tsx`, `compte-a-rebours.tsx` (client), `bientot.css` (+ test de rendu) -- page de garde, `dynamic = 'force-dynamic'`, `robots: noindex` sur `/bientot` seul.
- [x] `Dockerfile`, `.dockerignore` (racine) -- multi-étapes node 24 + corepack pnpm, `pnpm install --frozen-lockfile`, `pnpm -F @azzel/web build` (arg de build `NEXT_PUBLIC_ARCGIS_API_KEY`), exécution non-root, `HEALTHCHECK` sur `/api/sante`, volume `STORAGE_DIR` -- même image pour l'app et les crons.
- [x] `deploy/compose.yaml`, `deploy/deploy.sh`, `deploy/env.app.example`, `deploy/crontab.example` -- service `web` derrière le Traefik d'ASIREM (labels `azzel-*`, `tls.certresolver=le`, middleware www → apex), `outils` sous profil, script build amd64 → ghcr → VPS ; variables de prod sans valeurs secrètes.
- [x] `_bmad-output/implementation-artifacts/deploiement-production-vps.md` -- mode opératoire : DNS IONOS (A `@` et `www`), pare-feu IONOS (22/80/443), installation, variables, migrations, crons, lien d'aperçu, vérifications le 15/12 à 8 h, retour arrière.
- [x] `.env.example` -- documenter les deux variables.

**Acceptance Criteria:**
- Given `AZZEL_OUVERTURE` future, when un visiteur ouvre n'importe quelle page, then il voit le compte à rebours et aucune donnée du site.
- Given le conteneur construit, when `docker build` puis `docker run` avec un `.env` de test, then `/` répond et `/api/sante` répond (503 sans base accessible, 200 avec).
- Given le JS désactivé, when la page de garde s'affiche, then la date d'ouverture reste lisible.

## Implementation Notes

- Implémentation déléguée (Sonnet 5), relue et rejouée par la session.
- Portail découpé en `lib/portail-ouverture.ts` (pur) + `lib/portail-ouverture-proxy.ts` (`appliquerPortail(request)` → `NextResponse | null`) : le futur proxy multilingue l'appellera en tête. Helpers sans import Node pour le client : `lib/delai-ouverture.ts` (libellé fuseau `Africa/Algiers`, décomposition, résumé à la minute), `lib/decompte.ts` (minuteur, rechargement étalé 0–2 s, garde anti-boucle 15 s en `sessionStorage`).
- Matcher : exclut `_next` et fichiers à extension **sauf sous `/api`** (un `/api/x.json` ne contourne pas le portail).
- Dockerfile : ajout de `tsconfig.base.json` à la couche de build ; `pnpm install --filter "@azzel/web..."` (sans l'app mobile).
- Revue session : carte décentrée de 44 px en mobile (couloir « Mon trail » réservé par `globals.css` alors que l'onglet est masqué) → `body:has(.page-garde) main#contenu { padding-inline-end: 0 }` ; « SECONDES » débordait à 320 px → grille 2×2 sous 360 px ; accès `window.sessionStorage` protégé ; prérequis ajoutés au mode opératoire (projet Supabase de prod distinct, Docker, clé de déploiement, moniteur).
- Correctifs de revue (appliqués par la session, l'implémenteur ayant atteint sa limite de quota) : dates impossibles refusées (`composantesPossibles`), aperçu depuis `/bientot` → `/`, `init: true` + journaux plafonnés (compose), `flock` et `0 7` UTC (crontab), doc (migrations avant le premier `up`, `$` dans `.env`, logrotate, rotation du secret), `100dvh`.
- Vérifié : typecheck, suite complète (262 fichiers, 3693 tests), `docker build`, matrice rejouée en `curl` sur l'image, rendu émulé 320/375/1280 px. Non vérifié : TLS réel, DNS, `/api/sante` à 200 avec Supabase, Compose de bout en bout sur le VPS.

## Spec Change Log

- **01/12 — renégociation par l'utilisateur (VPS partagé avec ASIREM).** Déclencheur : le VPS fait déjà tourner ASIREM, dont le Traefik tient 80/443 (`docs/DEPLOIEMENT.md`). Amendé : décision de pilotage (Caddy → Traefik d'ASIREM, ghcr + `deploy.sh`, `/var/www/azzel`, Let's Encrypt via résolveur `le`), tâche `deploy/`, redirection www en 301. État évité : un second reverse proxy en conflit sur 80/443, qui aurait cassé ASIREM ; un healthcheck lié à la base qui aurait fait disparaître tout le site de Traefik lors d'une panne Supabase. KEEP : portail d'ouverture, page de garde, Dockerfile (workspace complet, non-root, `init`), crontab `flock` / `0 7` UTC, doc migrations avant le premier déploiement. Vérifié : routage, redirection www, HTTP → HTTPS, healthcheck et `outils` derrière un Traefik v3.6 configuré comme celui d'ASIREM, en local.

## Review Triage Log

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | Dates impossibles acceptées (`2026-02-31`, `T24:00`) → ouverture décalée | medium | `new Date('2026-02-31T07:00:00Z')` → 2026-03-03 vérifié ; patch |
| 2 | `/bientot?apercu=<secret>` redirige vers `/bientot` → l'équipe revoit la garde | low | `decider` garde le chemin, la page ne lit pas le cookie ; patch (redirection vers `/`) |
| 3 | pnpm en PID 1, signaux non relayés | low | `CMD pnpm …` ; patch `init: true` |
| 4 | Journaux Docker sans rotation, crons sans logrotate | low | json-file illimité par défaut ; patch compose + doc |
| 5 | Crons sans verrou ; `0 8` en UTC hôte = 9 h à Alger | low | crontab hôte en UTC ; patch `flock -n` + `0 7` |
| 6 | Doc : migrations après le premier `up` ; commentaire compose `db:migrate` via `outils` contradictoire | low | §3 avant §5 ; patch doc + commentaire |
| 7 | `$` dans `deploy/.env` interpolé par Compose ; secret d'aperçu à faire tourner | low | patch doc |
| 8 | `100vh` sous la barre mobile | low | patch `100dvh` avec repli |
| 9 | Câblage `CompteARebours` → rechargement non testé | low | pas de jsdom ; defer (vérif manuelle §8) |
| 10 | Chemins à extension libres (routes dynamiques à point) | low | seule route page dynamique : `admin/dossiers/[id]`, sous authentification ; rejet |
| 11 | `robots.txt` / `sitemap.xml` libres | false | aucun des deux n'existe dans `app/` ni `public/` |
| 12 | GPX lisible via `public/` | false | GPX servi par `/api/parcours/[slug]/gpx`, donc 503 |
| 13 | Redirections vers l'hôte interne (pas de `x-forwarded-host`) | false | Caddy conserve `Host` ; `Location: /parcours` relatif constaté |
| 14 | `**/data` exclut du code | false | aucun dossier `data` sous `apps/*/src` ni `packages` |
| 15 | `.npmrc` / `patches/` absents de l'install | false | aucun des deux à la racine |
| 16 | Cookie `Secure` inopérant en HTTP | low | prod en HTTPS, Chrome accepte `Secure` sur localhost ; rejet |
| 17 | Caddy sans `service_healthy` | low | lierait Caddy à la santé de la base (moniteur muet) ; rejet |
| 18 | Boucle de rechargement 15 s sans plafond | low | seulement si le serveur reste fermé après sa propre échéance ; rejet |
| 19 | Dérive d'horloge proxy/page → boucle 307 | false | même processus, même horloge |
| 20 | En-tête/pied servis dans le HTML (masqués en CSS) | low | libellés de navigation seuls, aucune donnée ; rejet |
| 21 | POST sur une page → garde 200 | low | aucun client légitime avant ouverture ; rejet |
| 22 | Images non épinglées par digest, `CI=true` à l'exécution | low | crons vérifiés dans le conteneur ; rejet |
| 23 | Retour arrière sans image taguée | low | rebuild documenté ; rejet |
| 24 | Page en français en dur, `:has` sans repli | low | multilingue non fusionné ; `:has` universel ; rejet |

## Verification

**Commands:**
- `pnpm typecheck` -- zéro erreur
- `pnpm test` -- vert, dont les nouveaux tests et `css-sans-litteraux`
- `docker build -t azzel-web .` -- succès
- `AZZEL_OUVERTURE=2030-01-01T07:00:00Z pnpm -F @azzel/web build && … start` puis `curl` sur `/`, `/parcours`, `/api/sante`, `/?apercu=…` -- conformes à la matrice
