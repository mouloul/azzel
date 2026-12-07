#!/usr/bin/env bash
# Budget de premier chargement de la page d'accueil. Unité : KIBIoctet
# (1 Kio = 1024 octets). Le script rend DEUX verdicts, tous deux bloquants :
#
#   1. POIDS RÉEL (≤ 350 Kio) — tout ce que le navigateur télécharge
#      vraiment, mesuré par Chrome via scripts/mesure-chargement.mjs.
#   2. CHEMIN CRITIQUE (≤ 300 Kio) — ce que le HTML référence, donc ce qui
#      bloque le premier rendu. C'est la mesure historique des stories 2.1
#      et 2.4, conservée telle quelle.
#
# Pourquoi deux mesures (arbitrage du 2026-11-04) : le décompte du chemin
# critique ne voit pas les polices tirées par @font-face depuis la feuille de
# style. Une police pouvait donc sortir du budget par le simple retrait de son
# <link rel="preload">, sans qu'un octet quitte la page — c'est arrivé à Barlow
# Condensed 700 en story 9.6. Le poids réel ferme cette porte : les octets
# comptent où qu'ils se cachent.
#
# Pourquoi 350 Kio et plus 300 : la mesure honnête a montré un socle
# incompressible de 181 Kio (runtime d'App Router, HTML, RSC, CSS) sur lequel
# le projet n'a aucune prise. Tenir 300 Kio en octets réels laissait moins de
# 2 Kio de marge et aurait poussé à retoucher la charte typographique pour
# gagner des miettes. Le seuil réel est donc fixé à 350 Kio, avec le chemin
# critique maintenu à 300 Kio.
#
# Mesure déterministe sur un build frais (`pnpm build`, ou `pnpm budget`)
# servi par `next start` :
#   - poids « fil » (tel que servi, gzip si le serveur compresse) du HTML de /
#   - poids de chaque ressource locale référencée par le HTML servi :
#     scripts JS, feuilles de style, liens (icône, polices préchargées…)
#     et la photo hero (attribut data-hero-photo, variante src = 640).
#   - hors périmètre, par conception (note de conception de la story 2.1) :
#     la variante grand écran 1280 (servie via <picture> au-delà de 700 px)
#     et les photos différées loading="lazy" sous la ligne de flottaison —
#     le budget mesure le chemin mobile (640 ; léger upscale accepté sous
#     le voile sur DPR ≥ 2).
# Sortie : détail par ressource, totaux, verdicts. Exit 1 si l'un des deux
# seuils est dépassé, si une ressource est inaccessible ou si le contenu
# attendu est absent (CTA /connexion, chiffres officiels 2026).
#
# Story 7.3 — mesure AUSSI /resultats (pare-chemin-critique de la carte) : le
# HTML servi ne doit référencer NI leaflet NI une URL de tuile (la lib et son
# CSS ne vivent que dans des chunks asynchrones chargés au clic « Afficher la
# carte », qui doit être présent).
#
# Prérequis : Chrome ou Chromium pour le poids réel (présent sur les runners
# ubuntu-latest ; sinon renseigner CHROME_BIN).
#
# Usage :
#   pnpm budget                                      # build + mesure
#   bash scripts/check-budget.sh                     # mesure seule (build requis)
#   BUDGET_PORT=3124 bash scripts/check-budget.sh    # port personnalisé

set -euo pipefail

PORT="${BUDGET_PORT:-3123}"
BASE_URL="http://127.0.0.1:${PORT}"
LIMIT_BYTES=$((300 * 1024))      # chemin critique : 300 Kio = 307 200 octets
LIMIT_REEL_BYTES=$((350 * 1024)) # poids réel     : 350 Kio = 358 400 octets
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
SERVER_PID=""

cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null || true
    pkill -P "$SERVER_PID" 2>/dev/null || true
  fi
  if [ -n "$SERVER_PID" ] && command -v lsof >/dev/null 2>&1; then
    # Uniquement si NOUS avons démarré un serveur : sinon le port appartient à
    # quelqu'un d'autre (le garde ci-dessous refuse justement de l'écraser).
    LISTENERS="$(lsof -ti ":${PORT}" 2>/dev/null || true)"
    if [ -n "$LISTENERS" ]; then
      for pid_ecouteur in $LISTENERS; do
        kill "$pid_ecouteur" 2>/dev/null || true
      done
    fi
  fi
  if [ -n "$SERVER_PID" ]; then
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$WORK"
}
trap cleanup EXIT

if ! command -v python3 >/dev/null 2>&1; then
  echo "Erreur : python3 est requis (parsing du HTML servi)." >&2
  exit 1
fi

if [ ! -f "${ROOT}/apps/web/.next/BUILD_ID" ]; then
  echo "Erreur : aucun build dans apps/web/.next — lancez « pnpm build » (ou « pnpm budget ») d'abord." >&2
  exit 1
fi

if curl -sf --max-time 1 "${BASE_URL}/" >/dev/null 2>&1; then
  echo "Erreur : un serveur répond déjà sur ${BASE_URL} — arrêtez-le ou changez BUDGET_PORT." >&2
  exit 1
fi

(cd "${ROOT}/apps/web" && exec pnpm exec next start -p "${PORT}") >/dev/null 2>&1 &
SERVER_PID=$!

prêt=0
for _ in $(seq 1 60); do
  if curl -sf --max-time 1 "${BASE_URL}/" >/dev/null 2>&1; then
    prêt=1
    break
  fi
  sleep 0.5
done

if [ "$prêt" != "1" ]; then
  echo "Erreur : le serveur next start n'a pas répondu sur ${BASE_URL}." >&2
  exit 1
fi

if ! HTML_BYTES=$(curl -sf --compressed --max-time 10 "${BASE_URL}/" -o "${WORK}/home.html" -w '%{size_download}'); then
  echo "Erreur : page d'accueil inaccessible sur ${BASE_URL}/." >&2
  exit 1
fi

python3 - "${WORK}/home.html" > "${WORK}/assets.txt" <<'PY'
import re
import sys

with open(sys.argv[1], encoding="utf-8") as f:
    html = f.read()

urls = set()
for match in re.finditer(r'<script[^>]+src="([^"]+)"', html):
    urls.add(match.group(1))
for match in re.finditer(r'<link[^>]+href="([^"]+)"[^>]*>', html):
    # canonical et alternate (hreflang, story 13.1) sont des métadonnées : le
    # navigateur ne les télécharge pas, elles ne pèsent pas sur le chargement.
    if re.search(r'\brel="(?:canonical|alternate)"', match.group(0)):
        continue
    urls.add(match.group(1))
for match in re.finditer(r'<img[^>]*data-hero-photo[^>]*>', html):
    src = re.search(r'\bsrc="([^"]+)"', match.group(0))
    if src:
        urls.add(src.group(1))

for url in sorted(urls):
    if url.startswith("/"):
        print(url)
PY

echo "Page d'accueil — détail du premier chargement"
echo "---------------------------------------------"
printf '%9s  %s\n' "octets" "ressource"
printf '%9s  %s\n' "$HTML_BYTES" "/ (HTML)"

TOTAL=$HTML_BYTES

while IFS= read -r chemin; do
  if ! TAILLE=$(curl -sf --compressed --max-time 10 "${BASE_URL}${chemin}" -o /dev/null -w '%{size_download}'); then
    echo "Erreur : asset inaccessible : ${chemin}" >&2
    exit 1
  fi
  TOTAL=$((TOTAL + TAILLE))
  printf '%9s  %s\n' "$TAILLE" "$chemin"
done < "${WORK}/assets.txt"

echo "---------------------------------------------"
printf 'Chemin critique : %s octets (%s Kio) — seuil %s Kio\n' \
  "$TOTAL" "$((TOTAL / 1024))" "300"

DEPASSE=0
if [ "$TOTAL" -gt "$LIMIT_BYTES" ]; then
  echo "ÉCHEC : chemin critique dépassé de $((TOTAL - LIMIT_BYTES)) octets."
  DEPASSE=1
fi

# --- Poids réel : ce que le navigateur télécharge, polices @font-face comprises.
echo
echo "Page d'accueil — poids réel du premier chargement (Chrome, mobile 390 px)"
echo "-------------------------------------------------------------------------"

if ! node "${ROOT}/scripts/mesure-chargement.mjs" "${BASE_URL}/" > "${WORK}/reel.txt"; then
  echo "Erreur : la mesure du poids réel a échoué (Chrome absent ? voir CHROME_BIN)." >&2
  exit 1
fi

TOTAL_REEL=$(awk -F'\t' '$1 == "TOTAL" { print $2 }' "${WORK}/reel.txt")
if [ -z "${TOTAL_REEL:-}" ]; then
  echo "Erreur : la mesure du poids réel n'a rendu aucun total." >&2
  exit 1
fi

# Détail lisible : les dix ressources les plus lourdes, déjà triées par la
# mesure, puis le cumul par famille pour situer d'où vient le poids.
printf '%9s  %-12s %s\n' "octets" "type" "ressource"
grep -v '^TOTAL' "${WORK}/reel.txt" | head -10 | while IFS=$'\t' read -r octets type url; do
  printf '%9s  %-12s %s\n' "$octets" "$type" "${url#"$BASE_URL"}"
done

echo "        —  cumul par type —"
grep -v '^TOTAL' "${WORK}/reel.txt" \
  | awk -F'\t' '{ somme[$2] += $1 } END { for (type in somme) printf "%9d  %s\n", somme[type], type }' \
  | sort -rn

echo "-------------------------------------------------------------------------"
printf 'Poids réel : %s octets (%s Kio) — seuil %s Kio\n' \
  "$TOTAL_REEL" "$((TOTAL_REEL / 1024))" "350"

if [ "$TOTAL_REEL" -gt "$LIMIT_REEL_BYTES" ]; then
  echo "ÉCHEC : poids réel dépassé de $((TOTAL_REEL - LIMIT_REEL_BYTES)) octets."
  DEPASSE=1
fi
echo

# --- Story 13.2 : polices arabes -------------------------------------------
# `/` (français) ne doit télécharger aucun fichier IBM Plex Sans Arabic, même
# quand le sélecteur y affiche « العربية » : la police n'est référencée que
# sous html[lang='ar'].
POLICE_ARABE_OK=1
if grep -q 'ibm-plex-sans-arabic' "${WORK}/home.html" "${WORK}/reel.txt" "${WORK}/assets.txt"; then
  echo "ÉCHEC police : / référence ou télécharge IBM Plex Sans Arabic (réservée à /ar)." >&2
  POLICE_ARABE_OK=0
fi

# `/ar` : mesurée avec les mêmes seuils que `/`, de façon BLOQUANTE (story
# 13.3.4, qui clôt le mode non bloquant de la 13.2). Si AZZEL_LANGUES_ACTIVES
# liste « ar », la page DOIT répondre 200 (sinon la régression serait invisible
# en CI) ; la mesure n'est sautée que lorsque « ar » n'est pas listée.
#
# Mesures de la 13.3.4 (contenu arabe en place), chemin critique / poids réel :
#   avant élagage de Plex Arabic : 331 972 / 397 879 octets (seuils dépassés) ;
#   après élagage (lettres arabes de base, voyelles brèves, ponctuation arabe ;
#   voir scripts/sous-ensemble-polices.sh), mesure du 2026-12-01 :
#   306 374 / 347 612 octets, donc sous 300 Kio (307 200) et 350 Kio (358 400) :
#   aucun seuil propre à /ar n'est nécessaire. Marge du chemin critique : 826
#   octets (307 200 − 306 374) ; ne pas élargir la plage de la police arabe.
#   Barlow Condensed n'est jamais chargée sous /ar (vérifié plus bas) et seule
#   Inter 400 est préchargée.
#   Correctif du 2026-12-07 : espaces ajoutés à Plex Arabic (+68 o) et Inter 600
#   et 700 remplacées sous /ar par des sous-ensembles de chiffres de 6 Ko
#   (famille « Inter Companion ») : poids réel /ar −29 069 o, chemin critique
#   +148 o. Marge du chemin critique /ar : environ 550 octets.
AR_OK=1
AR_ATTENDUE=0
case ",${AZZEL_LANGUES_ACTIVES:-}," in
  *,ar,*) AR_ATTENDUE=1 ;;
esac
AR_STATUT=$(curl -s --max-time 10 -o /dev/null -w '%{http_code}' "${BASE_URL}/ar") || AR_STATUT=000
if [ "$AR_ATTENDUE" = "1" ] && [ "$AR_STATUT" != "200" ]; then
  echo "ÉCHEC : /ar attendue (AZZEL_LANGUES_ACTIVES=${AZZEL_LANGUES_ACTIVES}) mais répond ${AR_STATUT}." >&2
  AR_OK=0
elif [ "$AR_STATUT" = "200" ]; then
  if ! AR_HTML_BYTES=$(curl -sf --compressed --max-time 10 "${BASE_URL}/ar" -o "${WORK}/ar.html" -w '%{size_download}'); then
    echo "Erreur : /ar inaccessible malgré un statut 200." >&2
    exit 1
  fi
  python3 - "${WORK}/ar.html" > "${WORK}/assets-ar.txt" <<'PY'
import re
import sys

with open(sys.argv[1], encoding="utf-8") as f:
    html = f.read()

urls = set()
for match in re.finditer(r'<script[^>]+src="([^"]+)"', html):
    urls.add(match.group(1))
for match in re.finditer(r'<link[^>]+href="([^"]+)"[^>]*>', html):
    if re.search(r'\brel="(?:canonical|alternate)"', match.group(0)):
        continue
    urls.add(match.group(1))
for match in re.finditer(r'<img[^>]*data-hero-photo[^>]*>', html):
    src = re.search(r'\bsrc="([^"]+)"', match.group(0))
    if src:
        urls.add(src.group(1))

for url in sorted(urls):
    if url.startswith("/"):
        print(url)
PY
  echo "Page /ar — détail du premier chargement"
  echo "---------------------------------------------"
  printf '%9s  %s\n' "$AR_HTML_BYTES" "/ar (HTML)"
  AR_TOTAL=$AR_HTML_BYTES
  while IFS= read -r chemin; do
    if ! TAILLE=$(curl -sf --compressed --max-time 10 "${BASE_URL}${chemin}" -o /dev/null -w '%{size_download}'); then
      echo "Erreur : asset inaccessible sous /ar : ${chemin}" >&2
      exit 1
    fi
    AR_TOTAL=$((AR_TOTAL + TAILLE))
    printf '%9s  %s\n' "$TAILLE" "$chemin"
  done < "${WORK}/assets-ar.txt"
  echo "---------------------------------------------"
  printf 'Chemin critique /ar : %s octets (%s Kio) — seuil %s Kio\n' \
    "$AR_TOTAL" "$((AR_TOTAL / 1024))" "300"
  if [ "$AR_TOTAL" -gt "$LIMIT_BYTES" ]; then
    echo "ÉCHEC : chemin critique /ar dépassé de $((AR_TOTAL - LIMIT_BYTES)) octets." >&2
    AR_OK=0
  fi

  if ! node "${ROOT}/scripts/mesure-chargement.mjs" "${BASE_URL}/ar" > "${WORK}/reel-ar.txt"; then
    echo "Erreur : la mesure du poids réel de /ar a échoué." >&2
    exit 1
  fi
  AR_REEL=$(awk -F'\t' '$1 == "TOTAL" { print $2 }' "${WORK}/reel-ar.txt")
  if [ -z "${AR_REEL:-}" ]; then
    echo "Erreur : la mesure du poids réel de /ar n'a rendu aucun total." >&2
    exit 1
  fi
  printf 'Poids réel /ar : %s octets (%s Kio) — seuil %s Kio\n' \
    "$AR_REEL" "$((AR_REEL / 1024))" "350"
  if [ "$AR_REEL" -gt "$LIMIT_REEL_BYTES" ]; then
    echo "ÉCHEC : poids réel /ar dépassé de $((AR_REEL - LIMIT_REEL_BYTES)) octets." >&2
    AR_OK=0
  fi
  # Polices réellement téléchargées sous /ar (graisses latines comprises).
  grep -v '^TOTAL' "${WORK}/reel-ar.txt" | awk -F'\t' '$2 == "Font" { printf "%9d  %s\n", $1, $3 }' | sed "s#${BASE_URL}##"
  # Sous /ar : Plex Arabic est téléchargée, Barlow Condensed jamais.
  if ! grep -q 'ibm-plex-sans-arabic-arabic-400' "${WORK}/reel-ar.txt"; then
    echo "ÉCHEC police : /ar ne télécharge pas IBM Plex Sans Arabic 400." >&2
    AR_OK=0
  fi
  if grep -qi 'barlow-condensed' "${WORK}/reel-ar.txt" "${WORK}/ar.html"; then
    echo "ÉCHEC police : /ar référence ou télécharge Barlow Condensed." >&2
    AR_OK=0
  fi
  echo
else
  echo "INFO : « ar » absente de AZZEL_LANGUES_ACTIVES (/ar répond ${AR_STATUT}) — mesure de /ar sautée."
fi

CONTENU_OK=1
verifier_contenu() {
  if ! grep -q "$1" "${WORK}/home.html"; then
    echo "ÉCHEC contenu : « $1 » absent du HTML servi."
    CONTENU_OK=0
  fi
}
# Lien « Me connecter » de l'onglet Mon trail (encart fermé, rendu en SSR par
# le layout) — ce n'est plus le CTA du hero, vérifié juste en dessous.
verifier_contenu 'href="/connexion"'
# CTA « S'inscrire » du hero : parcours « Créer mon compte » (même flux code).
verifier_contenu 'href="/connexion?parcours=inscription"'
verifier_contenu ">279<"
verifier_contenu ">222<"
verifier_contenu ">214<"
verifier_contenu ">116<"

# Story 7.3 — pare-chemin-critique de la carte publique : /resultats servi sans
# AUCUNE référence carto dans le HTML initial (la section est fermée par
# défaut ; Leaflet, son CSS et les tuiles ne chargent qu'au clic).
if ! RESULTATS_BYTES=$(curl -sf --compressed --max-time 10 "${BASE_URL}/resultats" -o "${WORK}/resultats.html" -w '%{size_download}'); then
  echo "Erreur : page /resultats inaccessible sur ${BASE_URL}/resultats." >&2
  exit 1
fi
printf '%9s  %s\n' "$RESULTATS_BYTES" "/resultats (HTML, hors chemin critique carte)"

CARTE_OK=1
if grep -qiE 'leaflet|openstreetmap|\{z\}' "${WORK}/resultats.html"; then
  echo "ÉCHEC carte : /resultats référence la carto (leaflet/tuiles) dans le HTML initial." >&2
  CARTE_OK=0
fi
if ! grep -q "Afficher la carte" "${WORK}/resultats.html"; then
  echo "ÉCHEC carte : le bouton « Afficher la carte » est absent de /resultats." >&2
  CARTE_OK=0
fi

# Story 11.3 — même pare-chemin-critique pour la carte 3D du parcours : le
# HTML servi de /parcours ne doit référencer NI le moteur MapLibre NI une URL
# de tuiles. Les deux n'arrivent qu'après le clic « Afficher la carte du
# relief » (NFR-13). Le bouton doit être là, sinon la carte est inatteignable.
if ! curl -sf --compressed --max-time 10 "${BASE_URL}/parcours" -o "${WORK}/parcours.html"; then
  echo "Erreur : page /parcours inaccessible sur ${BASE_URL}/parcours." >&2
  exit 1
fi

CARTE_3D_OK=1
# On cherche des URL, pas des mots : le bloc d'attributions cite légitimement
# « OpenTopoMap » et « MapLibre » en toutes lettres dans le HTML servi.
if grep -qiE 'tile\.opentopomap\.org|elevation-tiles-prod|maplibre-gl' "${WORK}/parcours.html"; then
  echo "ÉCHEC carte 3D : /parcours référence le moteur ou des tuiles dans le HTML initial." >&2
  CARTE_3D_OK=0
fi
if ! grep -q "Afficher la carte du relief" "${WORK}/parcours.html"; then
  echo "ÉCHEC carte 3D : le bouton « Afficher la carte du relief » est absent de /parcours." >&2
  CARTE_3D_OK=0
fi

if [ "$DEPASSE" != "0" ] || [ "$POLICE_ARABE_OK" != "1" ] || [ "$AR_OK" != "1" ] || [ "$CONTENU_OK" != "1" ] || [ "$CARTE_OK" != "1" ] || [ "$CARTE_3D_OK" != "1" ]; then
  exit 1
fi

echo "OK : poids réel et chemin critique sous leurs seuils respectifs."
echo "OK : / sans aucun fichier IBM Plex Sans Arabic."
if [ "$AR_OK" = "1" ] && [ "$AR_STATUT" = "200" ]; then
  echo "OK : /ar sous les mêmes seuils, Plex Arabic servie, Barlow absente."
fi
echo "OK : contenu attendu présent (CTA /connexion, chiffres officiels 2026)."
echo "OK : /resultats sans chunk carto dans le HTML initial (carte différée au clic)."
echo "OK : /parcours sans moteur ni tuiles dans le HTML initial (carte 3D différée au clic)." 
