#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# deploy.sh — Azzel : build local (linux/amd64) → push ghcr.io → VPS partagé
#
# Calqué sur le deploy.sh d'ASIREM (même VPS, même registre). Ne touche QUE
# /var/www/azzel et le projet Compose « azzel » : ASIREM et son Traefik ne
# sont ni redémarrés ni modifiés.
#
# Utilisation (depuis n'importe où dans le dépôt) :
#   deploy/deploy.sh            → construit et déploie le tag « latest »
#   deploy/deploy.sh v1.0.0     → idem, et pousse aussi le tag v1.0.0
#
# Prérequis : docker (buildx), clé SSH du VPS, jeton GitHub `write:packages`
# dans GITHUB_TOKEN ou ~/.github_token ; /var/www/azzel/.env.app et .env.stats
# sur le VPS.
# Clé ArcGIS (facultative, entre AU BUILD) : NEXT_PUBLIC_ARCGIS_API_KEY dans
# l'environnement ou dans apps/web/.env.production.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

GITHUB_USERNAME="mouloul"
VPS_USER="root"
VPS_HOST="87.106.242.150"
VPS_DIR="/var/www/azzel"
SSH_KEY="$HOME/.ssh/id_ed25519"
SITE_URL="https://trail-ait-aissi.com"

VERSION="${1:-}"
TAG="latest"
IMAGE="ghcr.io/$GITHUB_USERNAME/azzel-web"

GREEN='\033[0;32m'; BLUE='\033[0;34m'; RED='\033[0;31m'; NC='\033[0m'
log()  { echo -e "${BLUE}[deploy]${NC} $*"; }
ok()   { echo -e "${GREEN}[ok]${NC} $*"; }
fail() { echo -e "${RED}[erreur]${NC} $*" >&2; exit 1; }

command -v docker >/dev/null || fail "Docker non installé"
command -v ssh    >/dev/null || fail "SSH introuvable"

RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SSH_OPTS=(-i "$SSH_KEY" -o StrictHostKeyChecking=accept-new)
CIBLE="$VPS_USER@$VPS_HOST"

# ─── 0. Le VPS est-il prêt ? (avant de passer dix minutes à construire) ──────
log "Vérification du VPS ($VPS_HOST)..."
ssh "${SSH_OPTS[@]}" "$CIBLE" "test -f '$VPS_DIR/.env.app'" \
  || fail "$VPS_DIR/.env.app absent sur le VPS (modèle : deploy/env.app.example)"
ssh "${SSH_OPTS[@]}" "$CIBLE" "test -f '$VPS_DIR/.env.stats'" \
  || fail "$VPS_DIR/.env.stats absent sur le VPS (modèle : deploy/env.stats.example)"
ssh "${SSH_OPTS[@]}" "$CIBLE" "docker network inspect proxy >/dev/null" \
  || fail "réseau Docker « proxy » absent : le Traefik d'ASIREM tourne-t-il ?"
ok "VPS prêt"

# ─── 1. Authentification ghcr.io ────────────────────────────────────────────
JETON="${GITHUB_TOKEN:-}"
if [[ -z "$JETON" && -f "$HOME/.github_token" ]]; then
  JETON="$(tr -d '[:space:]' < "$HOME/.github_token")"
fi
[[ -n "$JETON" ]] || fail "jeton GitHub absent (GITHUB_TOKEN ou ~/.github_token)"
log "Connexion à ghcr.io..."
printf '%s' "$JETON" | docker login ghcr.io -u "$GITHUB_USERNAME" --password-stdin >/dev/null
ok "Connecté à ghcr.io"

# ─── 2. Build + push ─────────────────────────────────────────────────────────
ARCGIS="${NEXT_PUBLIC_ARCGIS_API_KEY:-}"
if [[ -z "$ARCGIS" && -f "$RACINE/apps/web/.env.production" ]]; then
  # sed portable (pas de grep -P sur macOS)
  ARCGIS="$(sed -n 's/^NEXT_PUBLIC_ARCGIS_API_KEY=//p' "$RACINE/apps/web/.env.production" | head -n1 | tr -d '\r"')"
fi

TAGS=(-t "$IMAGE:$TAG")
[[ -n "$VERSION" ]] && TAGS+=(-t "$IMAGE:$VERSION")

log "Build de l'image (linux/amd64)..."
docker buildx build \
  --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_ARCGIS_API_KEY="$ARCGIS" \
  "${TAGS[@]}" \
  --push \
  "$RACINE"
ok "Image poussée : $IMAGE:$TAG${VERSION:+ et :$VERSION}"

# ─── 3. Configuration sur le VPS ─────────────────────────────────────────────
log "Dépôt de la configuration dans $VPS_DIR..."
scp "${SSH_OPTS[@]}" "$RACINE/deploy/compose.yaml" "$CIBLE:$VPS_DIR/docker-compose.yml"
scp "${SSH_OPTS[@]}" "$RACINE/deploy/crontab.example" "$CIBLE:$VPS_DIR/crontab.example"
# .env Compose : variables NON secrètes, réécrit à chaque déploiement.
# Pour revenir à une version : TAG=vX.Y.Z dans ce fichier (mode opératoire § 9).
ssh "${SSH_OPTS[@]}" "$CIBLE" "printf 'GITHUB_USERNAME=%s\nTAG=%s\n' '$GITHUB_USERNAME' '$TAG' > '$VPS_DIR/.env'"

# ─── 4. Mise à jour du seul projet « azzel » ─────────────────────────────────
log "Mise à jour sur le VPS..."
printf '%s' "$JETON" | ssh "${SSH_OPTS[@]}" "$CIBLE" \
  "docker login ghcr.io -u '$GITHUB_USERNAME' --password-stdin >/dev/null"
ssh "${SSH_OPTS[@]}" "$CIBLE" bash <<REMOTE
  set -e
  cd "$VPS_DIR"
  docker compose pull web stats
  docker compose up -d --remove-orphans
  # Images sans tag seulement : sans effet sur les images d'ASIREM.
  docker image prune -f >/dev/null
  docker compose ps
REMOTE

ok "Déploiement terminé"
echo "  Image : $IMAGE:$TAG${VERSION:+ (+ $VERSION)}"
echo "  Site  : $SITE_URL"
echo "  Stats : https://stats.trail-ait-aissi.com"
echo "  Vérifier ASIREM aussi : curl -I https://asirem-algerie.org"
