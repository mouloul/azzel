# Polices d'origine

Fichiers tels que reçus, **avant élagage**. Ils ne sont pas servis : ils servent
de source à `scripts/sous-ensemble-polices.sh`, qui régénère les fichiers de
`apps/web/public/charte/fonts/`.

Ne jamais écraser un fichier de ce dossier par une version élaguée : l'élagage
deviendrait irréversible et toute évolution de la liste des fonctionnalités
OpenType conservées serait perdue.

| Famille | Graisses | Licence |
| --- | --- | --- |
| Inter | 400, 500, 600, 700 | SIL Open Font License 1.1 (`OFL-Inter.txt`) |
| Barlow Condensed | 500, 600, 700, 800 | SIL Open Font License 1.1 (`OFL-Barlow-Condensed.txt`) |
| IBM Plex Sans Arabic | 400, 700 | SIL Open Font License 1.1 (`OFL-IBM-Plex-Sans-Arabic.txt`) |

Sous-ensemble de caractères : `latin` (230 codepoints pour Inter, 227 pour
Barlow Condensed), tel que distribué par Fontsource. L'élagage conserve cette
table intégralement — il ne retire que des glyphes qu'aucun caractère ne peut
atteindre.

IBM Plex Sans Arabic (story 13.2) : sous-ensemble `arabic` de Fontsource
5.3.0 (681 codepoints), servie uniquement sous `html[lang='ar']`. Pour ces
deux fichiers, l'élagage conserve en plus les fonctionnalités `init`, `medi`,
`fina`, `isol` et `curs` (formes de lettre selon la position dans le mot) :
sans elles l'arabe s'afficherait en lettres isolées. Seules les graisses 400 et
700 sont servies (Noto Sans Arabic écartée : +6 Ko par graisse).

Story 13.3.4 : les fichiers servis sont en plus restreints aux caractères
utiles à l'arabe d'Algérie (U+0621–064A lettres, U+064B–0652 voyelles brèves,
U+0640 tatweel, U+060C U+061B U+061F ponctuation, U+200C–200F liants), sans
chiffres arabo-indiens ni lettres persanes, ourdoues ou étendues : le site
écrit les nombres en chiffres occidentaux. Les formes contextuelles et les
ligatures (lam-alef) restent atteintes par les fonctionnalités GSUB conservées
(mise en forme comparée à la police d'origine sur les textes du dictionnaire
arabe : aucun écart). Gain : 42,8 → 14,2 Ko (400) et 44,3 → 14,5 Ko (700). La
même liste borne l'`unicode-range` du @font-face dans
`apps/web/src/lib/tokens-css.ts`.

Story 13.10 (amazigh, écriture latine berbère) : sous-ensemble `latin-ext` de
Fontsource (Barlow Condensed 500–800, Inter 400–700), pour les lettres que
`latin` n'a pas : ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ č ǧ et leurs capitales Ɛ Ɣ Ḍ Ṭ Ẓ Ṛ Ṣ Ḥ Č Ǧ.
Les fichiers servis sont restreints à ces 20 lettres (liste TAMAZIGHT_UNICODES du
script ; 3 Ko par fichier au lieu de 14 à 35 Ko). **Barlow Condensed n'a pas
ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ ni Ɛ Ɣ Ḍ Ṭ Ẓ Ṛ Ṣ Ḥ Ǧ, même dans `latin-ext`** : son fichier
ne porte que č Č ǧ. Les autres lettres des titres sont servies par Inter,
déclaré sous le nom « Barlow Condensed » avec un `unicode-range` limité à ces
lettres (aucune pile modifiée, aucun saut de mise en page). Un titre amazigh
mêle donc quelques lettres Inter, plus larges, à du Barlow Condensed : à
remplacer par une condensée complète si la charte l'exige.

## Régénérer les fichiers servis

```bash
pnpm polices:elaguer              # régénère et remplace
bash scripts/sous-ensemble-polices.sh --verifier   # compare sans écrire
```

Le script échoue si un caractère disparaît, et `--verifier` échoue si une
police servie n'est pas exactement le résultat de l'élagage de sa source. Vérifier ensuite le budget :

```bash
pnpm budget
```

Correctif du budget de /ar : l'`unicode-range` de Plex Arabic comprend aussi
U+0020 et U+00A0 (sans eux, chaque espace d'un texte arabe en gras tirait Inter
600 ou 700). Deux fichiers en plus, `inter-latin-chiffres-600-normal.woff2` et
`-700-`, sont dérivés des sources Inter 600 et 700 par le même script
(chiffres et ponctuation de base seulement, liste CHIFFRES_UNICODES). Ils ne
servent que sous `html[lang='ar']`, via la famille « Inter Companion » (voir
`apps/web/src/lib/tokens-css.ts`) ; le français ne les référence jamais.
