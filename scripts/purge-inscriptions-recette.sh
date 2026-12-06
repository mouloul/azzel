#!/usr/bin/env bash
# Purge des essais d'inscription sur la base de RECETTE (Supabase).
#
# Supprime : tous les dossiers coureur, leurs preuves (lignes ET fichiers du
# bucket), leurs événements terrain et abandons, les comptes de rôle
# « coureur » (sessions, codes de connexion, appareils et positions avec), les
# emails coureur de la file d'envoi, et remet à zéro la limite de demandes de
# code par IP.
# Garde : organisateurs, volontaires, éditions, épreuves, contenus, sponsors,
# secteurs et missions.
#
# Usage :
#   bash scripts/purge-inscriptions-recette.sh              # simulation : compte, ne supprime rien
#   bash scripts/purge-inscriptions-recette.sh --confirmer  # supprime
#
# Lit .env.recette (DATABASE_OWNER_URL, PROOF_STORAGE_*). Refuse de tourner si
# la base visée est celle de la prod (deploy/.env.app).

set -euo pipefail

RACINE="$(cd "$(dirname "$0")/.." && pwd)"
ENV_RECETTE="$RACINE/.env.recette"
ENV_PROD="$RACINE/deploy/.env.app"

echec() { printf 'ERREUR : %s\n' "$1" >&2; exit 1; }

CONFIRMER=0
case "${1:-}" in
  "") ;;
  --confirmer) CONFIRMER=1 ;;
  *) echec "argument inconnu « $1 » (attendu : rien ou --confirmer)" ;;
esac

[ -f "$ENV_RECETTE" ] || echec ".env.recette introuvable à la racine du dépôt"
command -v psql >/dev/null || echec "psql introuvable"
command -v curl >/dev/null || echec "curl introuvable"

set -a
# shellcheck disable=SC1090
. "$ENV_RECETTE"
set +a

[ -n "${DATABASE_OWNER_URL:-}" ] || echec "DATABASE_OWNER_URL absente de .env.recette"

# Le pooler Supabase identifie le projet par l'utilisateur « postgres.<ref> ».
ref_projet() { printf '%s' "$1" | sed -nE 's#^[a-z]+://[^.:@/]+\.([a-z0-9]+)[:@].*#\1#p'; }

REF_RECETTE="$(ref_projet "$DATABASE_OWNER_URL")"
[ -n "$REF_RECETTE" ] || echec "projet Supabase illisible dans DATABASE_OWNER_URL (attendu : postgres.<ref>@…)"

if [ -f "$ENV_PROD" ]; then
  URL_PROD="$(sed -nE 's/^DATABASE_URL=["'\'']?([^"'\'']*).*/\1/p' "$ENV_PROD" | head -1)"
  REF_PROD="$(ref_projet "$URL_PROD")"
  if [ -n "$REF_PROD" ] && [ "$REF_PROD" = "$REF_RECETTE" ]; then
    echec "la base visée est celle de la PROD (projet $REF_PROD) : arrêt."
  fi
fi

PSQL=(psql "$DATABASE_OWNER_URL" -v ON_ERROR_STOP=1 -X -q)

# Périmètre, recalculé à l'identique en simulation et en suppression.
PERIMETRE="
CREATE TEMP TABLE cible_coureur ON COMMIT DROP AS
  SELECT id, jeton_edossard FROM coureur;
CREATE TEMP TABLE cible_compte ON COMMIT DROP AS
  SELECT a.id, a.email FROM account a
  WHERE a.role = 'coureur'
    AND NOT EXISTS (SELECT 1 FROM volontaire v WHERE v.account_id = a.id);
CREATE TEMP TABLE cible_terrain ON COMMIT DROP AS
  SELECT t.id FROM terrain_evenement t
  JOIN cible_coureur c ON c.jeton_edossard = t.jeton_coureur;
CREATE TEMP TABLE cible_appareil ON COMMIT DROP AS
  SELECT id FROM appareil_coureur WHERE account_id IN (SELECT id FROM cible_compte);
"

TYPES_EMAIL_COUREUR="'inscription_recue','dossier_valide','dossier_refuse','inscription_expiree','rappel_preuve'"

printf 'Recette : projet Supabase %s\n\n' "$REF_RECETTE"

"${PSQL[@]}" <<SQL
BEGIN;
$PERIMETRE
\echo 'À supprimer :'
SELECT 'dossiers coureur' AS quoi, count(*) AS nombre FROM cible_coureur
UNION ALL SELECT 'preuves', count(*) FROM preuve WHERE coureur_id IN (SELECT id FROM cible_coureur)
UNION ALL SELECT 'comptes coureur', count(*) FROM cible_compte
UNION ALL SELECT 'sessions', count(*) FROM session WHERE account_id IN (SELECT id FROM cible_compte)
UNION ALL SELECT 'codes de connexion', count(*) FROM login_code WHERE email IN (SELECT email FROM cible_compte)
UNION ALL SELECT 'emails coureur (file)', count(*) FROM email_outbox WHERE type IN ($TYPES_EMAIL_COUREUR)
UNION ALL SELECT 'événements terrain', count(*) FROM cible_terrain
UNION ALL SELECT 'abandons', count(*) FROM abandon WHERE jeton_coureur IN (SELECT jeton_edossard FROM cible_coureur)
UNION ALL SELECT 'appareils coureur', count(*) FROM cible_appareil
UNION ALL SELECT 'positions GPS', count(*) FROM position WHERE appareil_coureur_id IN (SELECT id FROM cible_appareil);
\echo 'Conservés :'
SELECT role AS quoi, count(*) AS nombre FROM account WHERE id NOT IN (SELECT id FROM cible_compte) GROUP BY role;
ROLLBACK;
SQL

if [ "$CONFIRMER" -ne 1 ]; then
  printf '\nSimulation : rien n’a été supprimé. Relancer avec --confirmer pour purger.\n'
  exit 0
fi

# Clés des fichiers à retirer du bucket, lues AVANT la suppression des lignes.
CLES="$("${PSQL[@]}" -At -c "SELECT storage_key FROM preuve")"

"${PSQL[@]}" <<SQL
BEGIN;
$PERIMETRE
DELETE FROM annulation WHERE evenement_id IN (SELECT id FROM cible_terrain);
DELETE FROM terrain_evenement WHERE id IN (SELECT id FROM cible_terrain);
DELETE FROM abandon WHERE jeton_coureur IN (SELECT jeton_edossard FROM cible_coureur);
DELETE FROM preuve WHERE coureur_id IN (SELECT id FROM cible_coureur);
DELETE FROM coureur WHERE id IN (SELECT id FROM cible_coureur);
DELETE FROM position WHERE appareil_coureur_id IN (SELECT id FROM cible_appareil);
DELETE FROM appareil_coureur WHERE id IN (SELECT id FROM cible_appareil);
DELETE FROM email_outbox WHERE type IN ($TYPES_EMAIL_COUREUR);
DELETE FROM login_code WHERE email IN (SELECT email FROM cible_compte);
DELETE FROM account WHERE id IN (SELECT id FROM cible_compte);
DELETE FROM login_code_ip_request;
COMMIT;
SQL
printf '\nBase purgée.\n'

# Fichiers des preuves : après le COMMIT, un échec ici ne laisse que des
# fichiers orphelins dans un bucket privé, jamais une ligne sans fichier.
if [ "${PROOF_STORAGE_DRIVER:-}" != "objet" ] || [ -z "$CLES" ]; then
  printf 'Aucun fichier de preuve à retirer du bucket.\n'
  exit 0
fi
[ -n "${PROOF_STORAGE_URL:-}" ] && [ -n "${PROOF_STORAGE_KEY:-}" ] && [ -n "${PROOF_STORAGE_BUCKET:-}" ] ||
  echec "PROOF_STORAGE_URL/KEY/BUCKET incomplets : fichiers non retirés"

# Même normalisation que proof-store-objet.ts : un hôte nu reçoit /storage/v1.
BASE="${PROOF_STORAGE_URL%/}"
case "$BASE" in */storage/v1) ;; *) BASE="$BASE/storage/v1" ;; esac

OK=0; KO=0
while IFS= read -r cle; do
  [ -n "$cle" ] || continue
  code="$(curl -s -o /dev/null -w '%{http_code}' -X DELETE \
    -H "Authorization: Bearer $PROOF_STORAGE_KEY" -H "apikey: $PROOF_STORAGE_KEY" \
    "$BASE/object/$PROOF_STORAGE_BUCKET/$cle")"
  case "$code" in
    200|204|404) OK=$((OK + 1)) ;;
    *) KO=$((KO + 1)); printf 'Fichier non retiré (%s) : %s\n' "$code" "$cle" >&2 ;;
  esac
done <<< "$CLES"
printf 'Fichiers de preuve retirés : %d, en échec : %d\n' "$OK" "$KO"
[ "$KO" -eq 0 ]
