# syntax=docker/dockerfile:1
#
# Image de production Azzel (VPS partagé avec ASIREM, derrière son Traefik) — voir
# _bmad-output/implementation-artifacts/deploiement-production-vps.md.
#
# UNE image pour l'application ET pour les crons : elle porte le workspace
# complet (sources, node_modules avec tsx, pnpm à la racine), de sorte que
# `pnpm -F @azzel/web inscriptions:echeances` (etc.) y tourne tel quel. D'où
# l'absence de `output: 'standalone'` : il écarterait le workspace et tsx.
#
# Aucun secret dans l'image : les variables d'environnement sont posées au
# démarrage. Seule NEXT_PUBLIC_ARCGIS_API_KEY entre au build (clé restreinte au
# domaine, visible dans le navigateur de toute façon).

ARG NODE_VERSION=24

# --- Base : Node + pnpm (version lue dans package.json par corepack) ----------
FROM node:${NODE_VERSION}-slim AS base
ENV COREPACK_HOME=/usr/local/share/corepack \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1 \
    CI=true
WORKDIR /app
# Manifestes seuls d'abord : la couche d'installation ne se refait que si les
# dépendances changent.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# `corepack prepare` télécharge pnpm UNE fois, dans un répertoire lisible par
# l'utilisateur non-root : les crons n'ont ainsi pas besoin du réseau.
RUN corepack enable \
 && corepack prepare "$(node -p "require('./package.json').packageManager")" --activate \
 && chmod -R a+rX "$COREPACK_HOME"

# --- Dépendances du web (et de shared), sans l'application mobile -------------
FROM base AS deps
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
COPY apps/runners/package.json apps/runners/
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter "@azzel/web..."

# --- Build --------------------------------------------------------------------
FROM deps AS build
ARG NEXT_PUBLIC_ARCGIS_API_KEY=""
ENV NEXT_PUBLIC_ARCGIS_API_KEY=$NEXT_PUBLIC_ARCGIS_API_KEY
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm -F @azzel/web build

# --- Exécution (app et crons) -------------------------------------------------
FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    STORAGE_DIR=/data/preuves
COPY --from=build --chown=node:node /app /app
# Volume des preuves (stockage disque, repli quand PROOF_STORAGE_DRIVER n'est pas « objet »).
RUN mkdir -p /data/preuves && chown node:node /data/preuves
VOLUME ["/data/preuves"]
USER node
EXPOSE 3000
# Vivacité SEULEMENT (Next répond), sans la base : le Traefik d'ASIREM écarte
# un conteneur « unhealthy », et une panne Supabase ferait alors disparaître
# tout le site, page de garde comprise. La santé de la base reste surveillée de
# l'extérieur par /api/sante (moniteur). /bientot répond 200 (garde) ou 307
# (site ouvert / sans portail) : tout code < 500 vaut « vivant ».
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/bientot',{redirect:'manual',signal:AbortSignal.timeout(4000)}).then(r=>process.exit(r.status<500?0:1),()=>process.exit(1))"
CMD ["pnpm", "-F", "@azzel/web", "exec", "next", "start", "-H", "0.0.0.0"]
