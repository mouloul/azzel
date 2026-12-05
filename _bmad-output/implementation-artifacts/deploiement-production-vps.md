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
- Pas d'AAAA tant que l'IPv6 du VPS n'est pas servie par Traefik.
- **À faire en premier** : Let's Encrypt (§ 2) valide le domaine en appelant le VPS ; sans DNS, pas de certificat. Vérifier : `dig +short trail-ait-aissi.com www.trail-ait-aissi.com` → l'IP du VPS deux fois.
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

## 6. Déployer

Depuis le worktree ou le dépôt Azzel, sur le Mac :

```bash
deploy/deploy.sh            # tag « latest »
deploy/deploy.sh v1.0.0     # « latest » + tag versionné (permet le retour arrière, § 9)
```

| # | Étape | Détail |
|---|---|---|
| 0 | Contrôle du VPS | `.env.app` présent, réseau `proxy` présent ; sinon arrêt avant le build |
| 1 | ghcr.io | `docker login` avec le jeton |
| 2 | Build + push | `docker buildx build --platform linux/amd64 --push` (plusieurs minutes : émulation x86 sur Mac ARM) |
| 3 | Configuration | `scp` du compose et de la crontab vers `/var/www/azzel`, écriture de `.env` (`TAG`) |
| 4 | Mise à jour | `docker compose pull web` puis `up -d --remove-orphans` **dans `/var/www/azzel` seulement**, puis `image prune -f` (images sans tag : sans effet sur ASIREM) |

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
