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
