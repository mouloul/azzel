# Mise en production sur le VPS IONOS — mode opératoire

**Produit :** Azzel · **Domaine :** `trail-ait-aissi.com` · **Ouverture au public :** mardi 15/12/2026 à 8 h (UTC+1, `2026-12-15T07:00:00Z`)
**Pile :** Docker Compose + Caddy (TLS Let's Encrypt), sans Coolify. Base de données : Supabase (inchangée, pas de Postgres sur le VPS).
Pour le fonds (variables, pièges Supabase), voir `deploiement-recette.md`.

## 0. Prérequis

- **Projet Supabase de production distinct de la recette.** La recette ne doit jamais recevoir de données réelles (`deploiement-recette.md`, en tête). Créer un nouveau projet en région UE, puis refaire les étapes du § 2 de `deploiement-recette.md` : rôle `azzel_app`, bucket `preuves` privé, migrations. **Ne pas lancer `seed`** en production.
- **VPS** (Ubuntu/Debian) avec Docker Engine et le plugin Compose :

  ```bash
  curl -fsSL https://get.docker.com | sh
  docker compose version
  ```

- **Accès au dépôt** depuis le VPS : une clé de déploiement en lecture seule (`ssh-keygen -t ed25519`, clé publique ajoutée au dépôt comme *deploy key*), puis `git clone` en SSH.
- **Moniteur externe** (Better Stack, spine) sur `https://trail-ait-aissi.com/api/sante` : la sonde reste joignable pendant le compte à rebours.

## 1. DNS (IONOS)

- Enregistrement **A** `@` → IP du VPS ; enregistrement **A** `www` → même IP.
- `www.` redirige en 308 vers l'apex (Caddy). Ne pas poser d'enregistrement AAAA tant que l'IPv6 du VPS n'est pas configurée.
- SPF/DKIM/DMARC : voir `deploiement-recette.md` § 5 (un seul TXT SPF).

## 2. Pare-feu IONOS

Autoriser **22** (SSH), **80** et **443** (TCP, plus **443/UDP** pour HTTP/3). Rien d'autre : l'application n'écoute que sur le réseau interne Compose.

## 3. Installation

**Appliquer les migrations (§ 5) AVANT le premier `docker compose up`** : sinon l'application démarre sur une base vide.

```bash
# Sur le VPS : Docker + plugin compose installés
git clone <dépôt> /srv/azzel && cd /srv/azzel/deploy
cp env.production.example .env && chmod 600 .env   # puis renseigner (§ 4)
docker compose up -d --build
docker compose ps
```

## 4. Variables (`deploy/.env`, jamais commité)

Modèle : `deploy/env.production.example`. Points d'attention :

- `AZZEL_OUVERTURE=2026-12-15T07:00:00Z` — illisible ou vide = site **fermé**.
- `AZZEL_APERCU_SECRET` — `openssl rand -hex 32`.
- `DATABASE_URL` : rôle `azzel_app`, pooler Supabase **mode session 5432** (le 6543 bloque postgres.js à 4+ requêtes simultanées). Jamais le rôle `postgres`.
- **Ne pas poser** `DATABASE_OWNER_URL` ni `AZZEL_APP_PASSWORD` dans ce fichier.
- `PROOF_STORAGE_*` : clé **secrète** du projet, bucket `preuves` privé.
- `CRON_SECRET` ≥ 32 caractères.
- **Caractère `$` dans une valeur** (mot de passe de `DATABASE_URL`, `SMTP_URL`…) : Compose l'interpréterait comme une variable. Écrire la valeur entre apostrophes simples (`DATABASE_URL='postgres://…$…'`) ou doubler le signe (`$$`).

## 5. Migrations

Depuis un poste (rôle propriétaire, pooler session 5432), comme en recette :

```bash
DATABASE_OWNER_URL='postgres://postgres.<ref>:<mdp>@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require' \
  pnpm -F @azzel/web db:migrate
```

## 6. Crons

Crontab de l'hôte : voir `deploy/crontab.example` (`emails:send`, `emails:j7`, `inscriptions:echeances` via `docker compose run --rm -T outils pnpm -F @azzel/web …`). Chaque tâche est protégée par `flock -n` (pas de chevauchement) ; les heures sont celles de l'hôte, en UTC (7 h UTC = 8 h à Alger). La sauvegarde (`scripts/sauvegarde.sh`) reste sur l'hôte et exige Node/pnpm et Docker sur l'hôte (`docs/exploitation-sauvegardes.md`).

Rotation des journaux des crons, dans `/etc/logrotate.d/azzel` (les journaux des conteneurs sont déjà plafonnés par `compose.yaml` : 3 × 10 Mo) :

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

## 7. Lien d'aperçu (avant le 15/12)

`https://trail-ait-aissi.com/?apercu=<AZZEL_APERCU_SECRET>` pose un cookie (valable jusqu'à l'ouverture + 1 jour) puis redirige : l'équipe voit le vrai site, `/admin` et `/volontaires` compris. Sans le lien, tout visiteur voit la page de garde (HTTP 200, URL inchangée) et les API répondent 503 + `Retry-After`. Restent libres : `/bientot`, `/api/sante` (moniteur), `/api/cron/*`, fichiers statiques.

Le lien contient le secret en clair : le transmettre à l'équipe seulement, par un canal privé, jamais sur un réseau social ni dans un groupe ouvert. Tout porteur du lien voit le site avant l'heure. Après l'ouverture, changer `AZZEL_APERCU_SECRET` (`openssl rand -hex 32`, puis `docker compose up -d`) : l'ancien lien devient inopérant.

## 8. Vérifications

Avant : `curl -I https://trail-ait-aissi.com/parcours` → 200 page de garde ; `curl https://trail-ait-aissi.com/api/sante` → 200 `{"ok":true}` ; `http://www.…` → 308 vers l'apex ; certificat valide.

**Le 15/12 à 8 h (UTC+1)** : sans rien faire, ouvrir `/` en navigation privée → le vrai site (le compte à rebours recharge la page de lui-même) ; `/bientot` → 307 vers `/` ; `curl -X POST …/api/auth/code` n'est plus en 503 ; vérifier les journaux (`docker compose logs web`).

## 9. Retour arrière

- Refermer le site : passer `AZZEL_OUVERTURE` à une date future (ou une valeur illisible), puis `docker compose up -d` (recrée `web`).
- Version précédente : `git checkout <commit> && docker compose up -d --build`.
- Les certificats vivent dans le volume `caddy_data` : ne jamais faire `docker compose down -v`.
