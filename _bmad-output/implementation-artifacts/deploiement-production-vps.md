# Mise en production sur le VPS IONOS partagé avec ASIREM — mode opératoire

**Produit :** Azzel · **Domaine :** `trail-ait-aissi.com` · **Ouverture au public :** mardi 15/12/2026 à 8 h (UTC+1, `2026-12-15T07:00:00Z`)
**VPS :** `root@87.106.242.150`, qui héberge **déjà ASIREM** (`/var/www/asirem`, Traefik v3.6 + Strapi + Next). Référence : `docs/DEPLOIEMENT.md` d'ASIREM.
**Base de données :** Supabase (pas de Postgres sur le VPS). Pour le fond (variables, pièges Supabase) : `deploiement-recette.md`.

> **Règle cardinale : ne rien casser d'ASIREM.** Azzel n'ajoute aucun reverse proxy, ne publie aucun port, vit dans son propre répertoire et son propre projet Compose, et ne touche à ASIREM qu'une seule fois (§ 2, ajout de Let's Encrypt à son Traefik).

## Architecture

```text
                Internet (80 / 443)
                        │
                ┌───────▼────────┐
                │    Traefik     │  ← projet ASIREM (/var/www/asirem)
                │  certificat IONOS pour asirem-algerie.org
                │  Let's Encrypt (résolveur « le ») pour trail-ait-aissi.com
                └──┬─────┬────┬──┘
   réseau Docker   │     │    │  « proxy » (externe, partagé)
           ┌───────▼┐ ┌──▼───┐ ┌▼──────────┐
           │ nextjs │ │strapi│ │ azzel-web │  ← projet « azzel » (/var/www/azzel)
           └────────┘ └──────┘ └─────┬─────┘
                                     │ volume azzel_preuves
                                     ▼ sortie Internet : Supabase, SMTP
```

| Élément | Valeur |
|---|---|
| Répertoire | `/var/www/azzel` (projet Compose `azzel`) |
| Image | `ghcr.io/mouloul/azzel-web:<tag>`, construite en `linux/amd64` sur le Mac |
| Router / service / middleware Traefik | `azzel-web`, `azzel-web`, `azzel-www` (www → apex en 301) |
| Port interne | 3000, jamais publié sur l'hôte |
| Crons | crontab de l'hôte, `docker compose run --rm -T outils …` |

## 0. Prérequis

- **Projet Supabase de production distinct de la recette.** La recette ne doit jamais recevoir de données réelles (`deploiement-recette.md`, en tête). Créer un nouveau projet en région UE, puis refaire les étapes du § 2 de `deploiement-recette.md` : rôle `azzel_app`, bucket `preuves` privé. **Ne pas lancer `seed`** en production.
- **Poste local (Mac)** : Docker avec buildx, clé SSH `~/.ssh/id_ed25519` (la même que pour ASIREM), jeton GitHub `write:packages` dans `GITHUB_TOKEN` ou `~/.github_token` (le même que pour ASIREM).
- **Mémoire du VPS** : Azzel ajoute un serveur Next (environ 300 à 500 Mo). Vérifier la marge avant le premier déploiement : `ssh root@87.106.242.150 'free -h; docker stats --no-stream'`.
- **Moniteur externe** (Better Stack, spine) sur `https://trail-ait-aissi.com/api/sante` : la sonde reste joignable pendant le compte à rebours.

## 1. DNS (IONOS)

- Enregistrement **A** `@` → `87.106.242.150` ; enregistrement **A** `www` → même IP.
- Enregistrement **A** `stats` → `87.106.242.150` (sous-domaine de la mesure d'audience, § 5 bis).
- Pas d'AAAA tant que l'IPv6 du VPS n'est pas servie par Traefik.
- **À faire en premier** : Let's Encrypt (§ 2) valide le domaine en appelant le VPS ; sans DNS, pas de certificat. Vérifier : `dig +short trail-ait-aissi.com www.trail-ait-aissi.com stats.trail-ait-aissi.com` → l'IP du VPS trois fois.
- SPF/DKIM/DMARC : voir `deploiement-recette.md` § 5 (un seul TXT SPF).
- Pare-feu IONOS : rien à ouvrir, 80 et 443 le sont déjà pour ASIREM.

## 2. Let's Encrypt sur le Traefik d'ASIREM (une seule fois)

C'est le **seul** changement côté ASIREM. Il est **prêt dans le dépôt ASIREM**, branche `feat/traefik-letsencrypt` (commits `fec2255` et `86b3d96`), à fusionner dans `main` d'ASIREM : sinon le prochain `./deploy.sh` d'ASIREM l'écraserait.

Décision du 02/12/2026 : **tout le VPS passe sur Let's Encrypt**, ASIREM compris. Le certificat statique IONOS d'ASIREM (`*.asirem-algerie.org`) a expiré le 26/09/2026. Il est retiré de Traefik, car un certificat statique qui couvre un domaine empêche Traefik de demander le certificat Let's Encrypt de ce domaine.

Contenu du changement dans le `docker-compose.yml` d'ASIREM :
- service `traefik` : résolveur `le` (challenge HTTP sur `web`, stockage `/letsencrypt/acme.json`), volume `/var/www/asirem/letsencrypt` ; fournisseur `file` et volumes `certs` et `tls.yml` retirés ;
- routers `strapi` et `nextjs` : `tls.certresolver=le`.

`ACME_EMAIL` est déjà écrit dans `/var/www/asirem/.env` par le `deploy.sh` d'ASIREM (`contact@asirem-algerie.org`).

Mise en service, sans relancer tout le `deploy.sh` d'ASIREM (qui reconstruirait les images). Procédure détaillée dans `docs/DEPLOIEMENT.md` d'ASIREM, § 4, « Mettre en service la nouvelle configuration de Traefik ». Depuis le dépôt ASIREM, sur le Mac :

```bash
ssh root@87.106.242.150 cat /var/www/asirem/docker-compose.yml | diff - docker-compose.yml   # seuls TLS et volumes diffèrent
scp docker-compose.yml root@87.106.242.150:/var/www/asirem/docker-compose.yml
ssh root@87.106.242.150 'mkdir -p /var/www/asirem/letsencrypt && cd /var/www/asirem && docker compose up -d --pull never && docker compose ps'
```

Le répertoire `letsencrypt` est indispensable : sans lui, Traefik écarte le résolveur au démarrage (`unable to get ACME account`).

Effet : Traefik, Strapi et Next.js sont recréés avec les images déjà présentes (leurs labels changent). Coupure de quelques secondes, et l'API Strapi peut mettre jusqu'à 2 min à revenir. Choisir un moment creux. Vérifier ensuite qu'ASIREM répond **sans erreur de certificat** :

```bash
curl -I https://asirem-algerie.org
curl -I https://api.asirem-algerie.org/_health
echo | openssl s_client -connect asirem-algerie.org:443 -servername asirem-algerie.org 2>/dev/null | openssl x509 -noout -issuer -dates
```

DNS vérifié le 02/12/2026 : `asirem-algerie.org`, `www` et `api`, ainsi que `trail-ait-aissi.com` et `www`, pointent tous vers 87.106.242.150 sans `AAAA`, et aucun `CAA` ne bloque Let's Encrypt.

La redirection globale HTTP → HTTPS du Traefik laisse passer le défi HTTP de Let's Encrypt (`/.well-known/acme-challenge/`, router interne de priorité maximale) : rien d'autre à changer.

## 3. Préparer `/var/www/azzel` (une seule fois)

**Appliquer les migrations (§ 5) AVANT le premier déploiement** : sinon l'application démarre sur une base vide.

```bash
ssh root@87.106.242.150
mkdir -p /var/www/azzel && cd /var/www/azzel
# créer .env.app à partir de deploy/env.app.example (copié depuis le Mac par scp), puis :
chmod 600 .env.app
```

`docker-compose.yml`, `.env` (tag) et `crontab.example` sont déposés par `deploy/deploy.sh`.

## 4. Variables (`/var/www/azzel/.env.app`, jamais commité)

Modèle : `deploy/env.app.example`. Points d'attention :

- `AZZEL_OUVERTURE=2026-12-15T07:00:00Z` — illisible ou vide = site **fermé**.
- `AZZEL_APERCU_SECRET` — `openssl rand -hex 32`.
- `DATABASE_URL` : rôle `azzel_app`, pooler Supabase **mode session 5432** (le 6543 bloque postgres.js à 4+ requêtes simultanées). Jamais le rôle `postgres`.
- **Ne pas poser** `DATABASE_OWNER_URL` ni `AZZEL_APP_PASSWORD` dans ce fichier.
- `PROOF_STORAGE_*` : clé **secrète** du projet, bucket `preuves` privé.
- `CRON_SECRET` ≥ 32 caractères.
- **Caractère `$` dans une valeur** (mot de passe de `DATABASE_URL`, `SMTP_URL`…) : Compose l'interpréterait comme une variable. Écrire la valeur entre apostrophes simples (`DATABASE_URL='postgres://…$…'`) ou doubler le signe (`$$`).
- La clé ArcGIS (`NEXT_PUBLIC_ARCGIS_API_KEY`) entre **au build** : `deploy.sh` la lit dans l'environnement ou dans `apps/web/.env.production` du Mac.

## 5. Migrations

Depuis le Mac (rôle propriétaire, pooler session 5432), comme en recette :

```bash
DATABASE_OWNER_URL='postgres://postgres.<ref>:<mdp>@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require' \
  pnpm -F @azzel/web db:migrate
```

## 5 bis. Mesure d'audience (Umami)

Umami compte les visites (pages vues, provenance, appareils) **sans cookie ni donnée personnelle** : aucun bandeau de consentement n'est nécessaire. Il tourne sur le VPS dans le projet `azzel` et s'affiche sur `https://stats.trail-ait-aissi.com`. Sa base de données est un **projet Supabase dédié aux stats** : ce projet ne contient que des mesures d'audience, jamais de donnée de coureur, et il est séparé du projet de production de la course. Tant que les variables `AZZEL_STATS_*` ne sont pas posées dans `.env.app`, le site ne charge aucun script de mesure.

L'ordre compte : Umami doit exister avant que le site puisse y envoyer des visites, et son identifiant de site n'est connu qu'après sa première connexion. D'où deux déploiements.

**1. DNS.** Créer l'enregistrement **A** `stats` → `87.106.242.150` chez IONOS (§ 1), puis vérifier : `dig +short stats.trail-ait-aissi.com` → `87.106.242.150`. Sans lui, Let's Encrypt ne délivre pas de certificat.

**2. Créer le projet Supabase des stats.** Sur supabase.com, créer un **nouveau projet**, région UE, **distinct** de celui de la course (§ 0) : nom `azzel-stats`, mot de passe de base généré et noté. Puis récupérer la chaîne de connexion : *Connect* → *Session pooler* (pooler en **mode SESSION, port 5432**). Elle ressemble à `postgresql://postgres.<ref>:<mot de passe>@aws-0-eu-west-1.pooler.supabase.com:5432/postgres`. Y **ajouter `?uselibpqcompat=true&sslmode=require` à la fin**. Les deux paramètres comptent : avec `sslmode=require` seul, le client pg d'Umami v3 exige une chaîne de certificats validable, refuse celle du pooler (« self-signed certificate in certificate chain ») et le conteneur redémarre en boucle. `uselibpqcompat=true` rend à `require` son sens habituel — chiffré, chaîne non vérifiée, comme tous les clients Postgres face à Supabase. (L'application Azzel, elle, utilise un autre client et se contente de `sslmode=require` : les deux chaînes diffèrent légitimement.) Ne jamais prendre le port 6543 (mode transaction) : il bloque les clients qui envoient plusieurs requêtes à la fois, et Umami (Prisma) y a besoin de réglages supplémentaires. Ne pas prendre non plus la connexion *directe* (`db.<ref>.supabase.co`) : sur le plan gratuit, elle ne répond qu'en IPv6, et le VPS sort en IPv4 — seul le pooler est joignable. Le rôle `postgres` du projet convient : Umami crée lui-même ses tables dans le schéma `public` au premier démarrage, il lui faut donc le droit d'y créer des tables.

**3. Poser `.env.stats` sur le VPS** (obligatoire : `deploy.sh` s'arrête sans lui). Depuis le Mac :

```bash
scp deploy/env.stats.example root@87.106.242.150:/var/www/azzel/.env.stats
ssh root@87.106.242.150
cd /var/www/azzel && chmod 600 .env.stats
# Générer deux secrets (un par ligne) : APP_SECRET, clé 2FA
openssl rand -hex 32; openssl rand -hex 32
nano .env.stats
```

Dans `.env.stats`, renseigner :

- `DATABASE_URL` : la chaîne du pooler session de l'étape 2, avec `?uselibpqcompat=true&sslmode=require`. Mot de passe contenant `$` : entourer toute la valeur d'apostrophes simples (§ 4). Mot de passe contenant `@`, `/`, `:`, `?`, `#` ou `'` : le régénérer en alphanumérique chez Supabase plutôt que de l'encoder.
- `APP_SECRET` : le premier secret. Umami ne démarre pas sans lui.
- `TWO_FACTOR_ENCRYPTION_KEY` : le second (64 caractères hexadécimaux).
- Laisser le reste tel quel. `TRACKER_SCRIPT_NAME=mesure.js` et `COLLECT_API_ENDPOINT=/api/relai` évitent les noms que les bloqueurs de publicité connaissent ; ne pas les changer sans adapter `AZZEL_STATS_SCRIPT_URL` plus bas.
- `TRUSTED_PROXIES` : à renseigner, sinon un visiteur peut annoncer l'adresse IP qu'il veut (pays faux dans les statistiques, `IGNORE_IP` contournable), parce que Traefik ajoute la sienne derrière celle du client. Relever le sous-réseau sur le VPS et le recopier : `docker network inspect proxy -f '{{(index .IPAM.Config 0).Subnet}}'`.
- Facultatif : `IGNORE_IP=` avec vos propres adresses IP, pour ne pas compter les visites de l'équipe.

**4. Premier démarrage.** Depuis le Mac : `deploy/deploy.sh` (§ 6). Il télécharge Umami et démarre son conteneur ; Umami applique ses migrations (création des tables dans Supabase, une à deux minutes la première fois) et Traefik demande le certificat de `stats.trail-ait-aissi.com`. Sur le VPS :

```bash
cd /var/www/azzel && docker compose ps    # stats : « Up (healthy) »
curl -fsS https://stats.trail-ait-aissi.com/api/heartbeat    # réponse courte, et surtout code 200
```

Si `stats` redémarre en boucle : `docker compose logs stats --tail=50`. Causes habituelles, et ce que disent les journaux :

| Message | Cause |
|---|---|
| `self-signed certificate in certificate chain` après `✓ Database connection successful` | `uselibpqcompat=true` manquant dans `DATABASE_URL` |
| `✗ DATABASE_URL is defined` absent, ou authentification refusée | mot de passe erroné, ou caractère spécial non encodé |
| connexion qui n'aboutit pas du tout | port 6543 au lieu de 5432, ou connexion directe (IPv6) au lieu du pooler |
| refus au démarrage avant toute connexion | `APP_SECRET` vide |
| erreur de création de table | rôle sans droit sur le schéma `public` | Après correction de `.env.stats` : `docker compose up -d stats`.

**5. Première connexion.** Ouvrir `https://stats.trail-ait-aissi.com` et se connecter avec l'identifiant `admin` et le mot de passe `umami` (valeurs par défaut, connues de tous). **Changer le mot de passe immédiatement** : *Settings* (Paramètres) → *Profile* (Profil) → *Change password*. Choisir un mot de passe long et propre à ce service.

**6. Créer le site et récupérer son identifiant.** *Settings* → *Websites* → *Add website*. Nom : `Trail d'Aït Aïssi` ; domaine : `trail-ait-aissi.com`. Une fois créé, ouvrir le site (*Edit*) : l'**identifiant du site** (*Website ID*) est un UUID du type `3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b`. Le copier.

**7. Le reporter dans `.env.app`** (sur le VPS, `nano /var/www/azzel/.env.app`) :

```text
AZZEL_STATS_SCRIPT_URL=https://stats.trail-ait-aissi.com/mesure.js
AZZEL_STATS_SITE_ID=<l'UUID copié>
AZZEL_STATS_DOMAINES=trail-ait-aissi.com
```

`AZZEL_STATS_DOMAINES` est facultatif : la mesure reste alors muette sur tout autre domaine (aperçus, essais). Ces variables sont lues par le serveur à l'exécution : elles n'entrent pas au build.

**8. Redéployer.** Sur le VPS, `cd /var/www/azzel && docker compose up -d` suffit (le conteneur `web` est recréé avec les nouvelles variables, quelques secondes) ; un `deploy/deploy.sh` complet marche aussi.

**9. Vérifier.**

```bash
curl -I https://stats.trail-ait-aissi.com/mesure.js           # 200, type JavaScript
curl -s https://trail-ait-aissi.com/connexion | grep -o 'mesure.js'    # « mesure.js » présent
```

Puis ouvrir `https://trail-ait-aissi.com` dans une fenêtre de navigation privée **avec le lien d'aperçu** (§ 8) tant que le site n'est pas ouvert, naviguer sur deux ou trois pages, et regarder le tableau de bord Umami, rubrique *Realtime* : la visite apparaît en quelques secondes. Si la page d'accueil ne contient pas encore le script, patienter une minute (elle se régénère toutes les 60 s) et recharger. Si rien n'apparaît : désactiver le bloqueur de publicité du navigateur de test, puis contrôler que `AZZEL_STATS_SCRIPT_URL` est bien en `https://` et que l'UUID est exact (`docker compose logs web --tail=50`).

Sauvegarde : les statistiques vivent dans le projet Supabase des stats, hors de la sauvegarde de la course (`docs/exploitation-sauvegardes.md`). Perdre ce projet fait perdre l'historique de fréquentation, pas le site.

## 6. Déployer

Depuis le worktree ou le dépôt Azzel, sur le Mac :

```bash
deploy/deploy.sh            # tag « latest »
deploy/deploy.sh v1.0.0     # « latest » + tag versionné (permet le retour arrière, § 9)
```

| # | Étape | Détail |
|---|---|---|
| 0 | Contrôle du VPS | `.env.app` et `.env.stats` présents, réseau `proxy` présent ; sinon arrêt avant le build |
| 1 | ghcr.io | `docker login` avec le jeton |
| 2 | Build + push | `docker buildx build --platform linux/amd64 --push` (plusieurs minutes : émulation x86 sur Mac ARM) |
| 3 | Configuration | `scp` du compose et de la crontab vers `/var/www/azzel`, écriture de `.env` (`TAG`) |
| 4 | Mise à jour | `docker compose pull web stats` puis `up -d --remove-orphans` **dans `/var/www/azzel` seulement**, puis `image prune -f` (images sans tag : sans effet sur ASIREM) |

Le premier déploiement déclenche l'émission du certificat Let's Encrypt (quelques secondes). Si les journaux de Traefik montrent une erreur ACME, vérifier le DNS (§ 1).

## 7. Crons

Sur le VPS : `crontab -e`, puis coller le contenu de `/var/www/azzel/crontab.example` (`emails:send`, `emails:j7`, `inscriptions:echeances`). Chaque tâche est protégée par `flock -n` (pas de chevauchement). Les heures sont celles de l'hôte, en UTC (7 h UTC = 8 h à Alger). La crontab d'ASIREM (sauvegarde de 3 h) est à **conserver** : ajouter les lignes, ne rien remplacer. La sauvegarde Azzel (`scripts/sauvegarde.sh`) exige Node/pnpm sur l'hôte (`docs/exploitation-sauvegardes.md`).

Rotation des journaux des crons, dans `/etc/logrotate.d/azzel` (les journaux des conteneurs sont déjà plafonnés par le compose : 3 × 10 Mo) :

```text
/var/log/azzel-*.log {
  weekly
  rotate 8
  compress
  missingok
  notifempty
  copytruncate
}
```

## 8. Lien d'aperçu (avant le 15/12)

`https://trail-ait-aissi.com/?apercu=<AZZEL_APERCU_SECRET>` pose un cookie (valable jusqu'à l'ouverture + 1 jour) puis redirige : l'équipe voit le vrai site, `/admin` et `/volontaires` compris. Sans le lien, tout visiteur voit la page de garde (HTTP 200, URL inchangée) et les API répondent 503 + `Retry-After`. Restent libres : `/bientot`, `/api/sante` (moniteur), `/api/cron/*`, fichiers statiques.

Le lien contient le secret en clair : le transmettre à l'équipe seulement, par un canal privé, jamais sur un réseau social ni dans un groupe ouvert. Tout porteur du lien voit le site avant l'heure. Après l'ouverture, changer `AZZEL_APERCU_SECRET` dans `.env.app`, puis `cd /var/www/azzel && docker compose up -d` : l'ancien lien devient inopérant.

## 9. Vérifications

**Après chaque déploiement :**

```bash
ssh root@87.106.242.150
cd /var/www/azzel && docker compose ps           # azzel-web-1 « Up (healthy) » après ~40 s
docker logs $(docker ps -qf name=traefik) --tail=50 | grep -i -E "azzel|acme|error"
curl -I https://trail-ait-aissi.com/parcours     # 200, page de garde, certificat valide
curl -I https://www.trail-ait-aissi.com/         # 301 vers https://trail-ait-aissi.com/
curl https://trail-ait-aissi.com/api/sante       # 200 {"ok":true}
curl -I https://asirem-algerie.org               # ASIREM toujours servi
curl -I https://api.asirem-algerie.org/_health
```

**Le 15/12 à 8 h (UTC+1)** : sans rien faire, ouvrir `/` en navigation privée → le vrai site (le compte à rebours recharge la page de lui-même) ; `/bientot` → 307 vers `/` ; `curl -X POST https://trail-ait-aissi.com/api/auth/code` n'est plus en 503 ; journaux : `docker compose logs web --tail=100`.

## 10. Retour arrière

- **Refermer le site** : passer `AZZEL_OUVERTURE` à une date future (ou une valeur illisible) dans `.env.app`, puis `docker compose up -d` (recrée `web`, quelques secondes).
- **Version précédente** (déployée avec un tag) : dans `/var/www/azzel`, `sed -i 's/^TAG=.*/TAG=v1.0.0/' .env && docker compose pull web && docker compose up -d`. Le prochain `deploy.sh` remet `TAG=latest`.
- **Retirer Azzel du VPS** : `cd /var/www/azzel && docker compose down`. ASIREM n'est pas affecté. Le résolveur Let's Encrypt peut rester dans le Traefik d'ASIREM sans effet.
- **Ne jamais** lancer de commande Compose depuis `/var/www/asirem` pour Azzel, ni `docker compose down -v` (le volume `azzel_preuves` porte les preuves disque).
