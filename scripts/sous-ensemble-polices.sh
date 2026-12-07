#!/usr/bin/env bash
# Élagage des polices servies : regénère apps/web/public/charte/fonts/*.woff2
# à partir des originaux conservés dans docs/polices-source/.
#
# Ce que l'élagage enlève : UNIQUEMENT les glyphes qu'aucun caractère de la
# police ne peut atteindre (variantes stylistiques, ligatures de fonctionnalités
# non utilisées). La table de correspondance caractère → glyphe est conservée
# INTÉGRALEMENT : pas un seul caractère affichable n'est perdu, accents
# combinants compris (un nom saisi en forme décomposée reste correct).
# Gain mesuré : environ 18 % par fichier, soit ~21 Ko sur le premier
# chargement de l'accueil, sans aucun changement visuel.
#
# Fonctionnalités OpenType conservées :
#   kern, liga, calt, ccmp, mark, mkmk, locl, rlig — rendu correct du texte ;
#   tnum — chiffres à chasse fixe, utilisés par les dossards, les horaires et
#          les tableaux de résultats (font-variant-numeric: tabular-nums).
# Retirer tnum casserait l'alignement des colonnes de chiffres : ne pas le
# sortir de cette liste sans vérifier les écrans de résultats et de chrono.
#
# Polices latin-ext (*-latin-ext-*, story 13.10, amazigh) : sous-ensemble de
# CARACTÈRES resserré à l'écriture latine berbère (voir TAMAZIGHT_UNICODES), pour
# ne servir que quelques Ko au lieu de 14 à 35 Ko par graisse. Barlow Condensed
# n'a PAS les lettres berbères ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ ni leurs capitales (ni Ǧ) : son
# fichier ne porte que č Č ǧ ; les autres sont servies par Inter, déclaré sous
# le nom « Barlow Condensed » avec un unicode-range qui ne couvre que ces
# lettres (apps/web/src/lib/tokens-css.ts).
#
# Polices arabes (ibm-plex-sans-arabic-*) : deux différences.
#
#   1. Fonctionnalités en plus : init, medi, fina, isol et curs. Ce sont les
#      formes de lettre en début, milieu et fin de mot ; sans elles l'arabe
#      s'affiche en lettres isolées, illisible. Le script ne les ajoute qu'aux
#      fichiers dont le nom contient « arabic », pour que l'élagage des polices
#      latines reste identique octet pour octet.
#
#   2. Sous-ensemble de CARACTÈRES resserré (story 13.3.4, voir ARABE_UNICODES) :
#      lettres arabes de base, voyelles brèves et ponctuation arabe, sans
#      chiffres arabo-indiens ni lettres persanes, ourdoues ou étendues (le site
#      écrit les nombres en chiffres occidentaux, servis par Inter). Les formes
#      contextuelles et les ligatures lam-alef restent atteintes par les
#      fonctionnalités GSUB conservées : le navigateur envoie les lettres de
#      base, la police choisit la forme. La même liste borne l'`unicode-range`
#      du @font-face (ARABIC_UNICODE_RANGE dans apps/web/src/lib/tokens-css.ts) ;
#      un test vérifie que les deux restent égales.
#
# Les champs de nom 0 (droit d'auteur), 13 et 14 (licence OFL et son URL) sont
# conservés dans chaque fichier, en plus des OFL-*.txt servis dans le même
# dossier.
#
# Prérequis : uv (déjà requis par les scripts BMad). fontTools et brotli sont
# installés à la volée dans un environnement jetable — rien n'est ajouté aux
# dépendances du projet. Les polices servies sont versionnées : la CI n'a pas
# besoin de lancer ce script, il ne sert qu'à régénérer après un changement de
# charte ou de liste de fonctionnalités.
#
# Usage :
#   bash scripts/sous-ensemble-polices.sh            # régénère et remplace
#   bash scripts/sous-ensemble-polices.sh --verifier  # compare sans écrire ; échoue si une police servie diffère

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE="${ROOT}/docs/polices-source"
CIBLE="${ROOT}/apps/web/public/charte/fonts"
FONCTIONNALITES='kern,liga,calt,ccmp,mark,mkmk,locl,rlig,tnum'
FONCTIONNALITES_ARABE="${FONCTIONNALITES},init,medi,fina,isol,curs"
# U+0020 U+00A0 espaces (sans eux, chaque espace d'un texte arabe en gras tire
# Inter à la même graisse), U+0621–064A lettres, U+064B–0652 voyelles brèves,
# U+0640 tatweel, U+060C U+061B U+061F ponctuation arabe, U+200C–200F liants et
# marques de direction.
ARABE_UNICODES='U+0020,U+00A0,U+0621-064A,U+064B-0652,U+0640,U+060C,U+061B,U+061F,U+200C-200F'
# Lettres de l'écriture latine berbère absentes du sous-ensemble latin : č Č
# (U+010C–010D), Ǧ ǧ (U+01E6–01E7), Ɛ (U+0190), Ɣ (U+0194), ɛ (U+025B), ɣ
# (U+0263), Ḍ ḍ, Ḥ ḥ, Ṛ ṛ, Ṣ ṣ, Ṭ ṭ, Ẓ ẓ (U+1E0C–1E0D … U+1E92–1E93).
TAMAZIGHT_UNICODES='U+010C-010D,U+01E6-01E7,U+0190,U+0194,U+025B,U+0263,U+1E0C-1E0D,U+1E24-1E25,U+1E5A-1E5B,U+1E62-1E63,U+1E6C-1E6D,U+1E92-1E93'
# Chiffres et ponctuation de base d'Inter 600 et 700, pour la pile arabe seule
# (fichiers inter-latin-chiffres-*, voir plus haut) : U+0021–0040 ponctuation
# ASCII et chiffres, U+00B7 point médian, U+00D7 signe ×, U+2013–2014 tirets,
# U+2026 points de suspension, U+2212 signe moins.
CHIFFRES_UNICODES='U+0021-0040,U+00B7,U+00D7,U+2013-2014,U+2026,U+2212'
VERIFIER=0

if [ "${1:-}" = "--verifier" ]; then
  VERIFIER=1
fi

if ! command -v uv >/dev/null 2>&1; then
  echo "Erreur : uv est requis (installation jetable de fontTools)." >&2
  exit 1
fi

if [ ! -d "$SOURCE" ]; then
  echo "Erreur : polices d'origine absentes de ${SOURCE}." >&2
  exit 1
fi

TRAVAIL="$(mktemp -d)"
trap 'rm -rf "$TRAVAIL"' EXIT

total_avant=0
total_apres=0
ecarts=0

# Tâches d'élagage « source|fichier servi|caractères restreints » : une par
# police d'origine, plus les deux sous-ensembles de chiffres d'Inter 600 et 700.
TACHES=()
for origine in "${SOURCE}"/*.woff2; do
  nom="$(basename "$origine")"
  restreint=''
  case "$nom" in
    *arabic*) restreint="$ARABE_UNICODES" ;;
    *latin-ext*) restreint="$TAMAZIGHT_UNICODES" ;;
  esac
  TACHES+=("${nom}|${nom}|${restreint}")
done
for graisse in 600 700; do
  TACHES+=("inter-latin-${graisse}-normal.woff2|inter-latin-chiffres-${graisse}-normal.woff2|${CHIFFRES_UNICODES}")
done

for tache in "${TACHES[@]}"; do
  IFS='|' read -r source nom restreint <<< "$tache"
  origine="${SOURCE}/${source}"
  fonctionnalites="$FONCTIONNALITES"
  case "$nom" in
    *arabic*) fonctionnalites="$FONCTIONNALITES_ARABE" ;;
  esac
  liste="${TRAVAIL}/${nom}.unicodes"

  # Liste des caractères conservés : tous ceux de la police d'origine (on ne
  # retire aucun caractère, seulement des glyphes devenus inatteignables) ; pour
  # les polices arabes et les sous-ensembles de chiffres, ceux de la liste
  # restreinte présents dans la police.
  uv run --quiet --with 'fonttools[woff]' --with brotli python3 -I -c "
import sys
from fontTools.ttLib import TTFont
police = TTFont(sys.argv[1])
points = set(police.getBestCmap())
if sys.argv[2]:
    voulus = set()
    for plage in sys.argv[2].replace('U+', '').split(','):
        debut, _, fin = plage.partition('-')
        voulus.update(range(int(debut, 16), int(fin or debut, 16) + 1))
    points &= voulus
print(','.join('U+%04X' % point for point in sorted(points)))
" "$origine" "$restreint" > "$liste"

  uv run --quiet --with 'fonttools[woff]' --with brotli pyftsubset "$origine" \
    --output-file="${TRAVAIL}/${nom}" \
    --flavor=woff2 \
    --layout-features="$fonctionnalites" \
    --unicodes-file="$liste" \
    --name-IDs='0,1,2,3,4,5,6,13,14' \
    --notdef-outline

  avant=$(wc -c < "$origine" | tr -d ' ')
  apres=$(wc -c < "${TRAVAIL}/${nom}" | tr -d ' ')
  # Les sous-ensembles de chiffres sont en plus des polices d'origine : leur
  # source est déjà comptée, ils n'entrent pas dans le total « avant ».
  if [ "$source" = "$nom" ]; then
    total_avant=$((total_avant + avant))
  fi
  total_apres=$((total_apres + apres))

  # Garde-fou : aucun caractère conservé ne doit avoir disparu de la police
  # élaguée (la liste attendue est celle écrite plus haut).
  uv run --quiet --with 'fonttools[woff]' --with brotli python3 -I -c "
import sys
from fontTools.ttLib import TTFont
avant = {int(p[2:], 16) for p in open(sys.argv[3]).read().strip().split(',')}
apres = set(TTFont(sys.argv[2]).getBestCmap())
perdus = sorted(avant - apres)
if perdus:
    details = ' '.join('U+%04X' % point for point in perdus)
    print(f'Caractères perdus dans {sys.argv[2]} : {details}', file=sys.stderr)
    sys.exit(1)
" "$origine" "${TRAVAIL}/${nom}" "$liste"

  printf '%-44s %7d → %7d o  (−%d %%)\n' "$nom" "$avant" "$apres" \
    $(( (avant - apres) * 100 / avant ))

  if [ "$VERIFIER" = "0" ]; then
    cp "${TRAVAIL}/${nom}" "${CIBLE}/${nom}"
  elif ! cmp -s "${TRAVAIL}/${nom}" "${CIBLE}/${nom}"; then
    echo "  ÉCART : ${CIBLE}/${nom} n'est pas le résultat de l'élagage de la source." >&2
    ecarts=$((ecarts + 1))
  fi
done

printf '\nTotal %d → %d octets (−%d octets)\n' \
  "$total_avant" "$total_apres" "$((total_avant - total_apres))"

if [ "$VERIFIER" = "1" ]; then
  echo 'Mode vérification : aucun fichier servi n'"'"'a été modifié.'
  if [ "$ecarts" -gt 0 ]; then
    echo "Erreur : ${ecarts} police(s) servie(s) non conforme(s) à leur source." >&2
    exit 1
  fi
  echo 'Polices servies conformes à leurs sources.'
fi
