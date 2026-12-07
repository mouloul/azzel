---
title: 'Sprint Change Proposal — Site multilingue (arabe, puis anglais)'
date: '2026-12-01'
status: 'approved'
approved: '2026-12-01'
mode: 'batch'
trigger: 'Demande du product owner, 2026-12-01 : ajouter l''arabe puis l''anglais comme langues du site'
scope: 'moderate'
---

# Sprint Change Proposal — Site multilingue (arabe, puis anglais)

## 1. Résumé du problème

**Déclencheur.** Le 01/12/2026, le product owner demande que l'arabe, puis l'anglais, deviennent des langues du site. Le français reste la langue par défaut.

**Type.** Nouvelle exigence du métier. Elle revient sur une exclusion explicite du MVP.

**Ce que disent les documents aujourd'hui.**
- PRD §6.2 : « interface multilingue (V1 : **français**, confirmé) » figure dans les exclusions du MVP.
- `epics.md`, NFR-12 : « Langue — UI en français, code et identifiants en anglais ».
- Architecture, convention « Nommage » : « Code et identifiants en anglais ; documents et UI en français. »
- UX, `.memlog` et `reconcile-azronthor.md` : « i18n futur non retenu : V1 français seul, pas de préparation AR/TZ ».

**Ce qu'on trouve dans le code.**
- Aucune base i18n. Le texte français est écrit en dur dans environ 77 composants de `apps/web/src`, et `lang="fr"` est figé dans `apps/web/src/app/layout.tsx:26`.
- Les polices Inter et Barlow Condensed ne sont servies qu'en sous-ensemble latin (`tokens-synchronises.css`). Elles n'ont aucun glyphe arabe.
- 39 déclarations CSS physiques (`margin-left`, `left:`, `text-align: left`, `translateX`…) devront passer en propriétés logiques pour l'écriture de droite à gauche.
- Les contenus éditables de la vitrine (module `contenus`, 7 slugs) n'ont qu'un champ titre et un champ corps, en français.
- Les messages d'erreur de domaine sont des chaînes françaises renvoyées par le serveur.

**Décisions du product owner (01/12/2026).**
1. **Périmètre traduit** : vitrine (accueil, parcours, région, résultats, retour en images), connexion, inscription, acceptations, preuve, espace coureur, e-mails envoyés aux coureurs. L'admin, la PWA volontaires et l'app native `apps/runners` restent en français.
2. **URL** : `/` reste en français, l'arabe est servi sous `/ar/…` et l'anglais sous `/en/…`. Un sélecteur de langue apparaît dans l'en-tête.
3. **Traductions** : Claude rédige les brouillons arabe et anglais. Un locuteur du comité les relit avant la mise en ligne.
4. **Juridique** : la décharge et le règlement sont traduits à titre indicatif, avec la mention « seule la version française fait foi ». Les contenus admin ont un champ par langue, et le français s'affiche quand un champ est vide.
5. **Ordre** : l'arabe d'abord (lot 1), l'anglais ensuite (lot 2). L'épopée 13 passe **avant** les stories 11.5 à 11.7.

## 2. Analyse d'impact

### Checklist

| # | Item | Statut | Note |
|---|------|--------|------|
| 1.1 | Story déclencheuse | [N/A] | Demande métier, pas une story |
| 1.2 | Problème | [x] | Site en français seul. Une partie des coureurs visés lit plus facilement l'arabe |
| 1.3 | Preuves | [x] | Documents et code cités au §1 |
| 2.1 | Épopée en cours réalisable | [x] | Aucune épopée en cours n'est bloquée |
| 2.2 | Changement d'épopée | [x] | Aucune story existante n'est modifiée. Les écrans livrés seront repris par l'épopée 13 |
| 2.3 | Épopées suivantes | [!] | Épopée 11 : les stories 11.5 à 11.7 sont repoussées après l'épopée 13. Tout nouvel écran public devra passer par les dictionnaires |
| 2.4 | Nouvelle épopée | [!] | Épopée 13 « Site multilingue » |
| 2.5 | Ordre / priorité | [!] | Épopée 13 avant 11.5 à 11.7 |
| 3.1 | PRD | [!] | §6.2, nouvelle exigence FR-40, index des hypothèses |
| 3.2 | Architecture | [!] | Convention « Nommage », nouvelle convention « Langues » |
| 3.3 | UX | [!] | Décision i18n révisée, sélecteur de langue, règles RTL, polices |
| 3.4 | Autres artefacts | [!] | Tests (budget, contrastes, CSS sans littéraux), scénarios de recette, gabarit des e-mails |
| 4.1 | Ajustement direct | [x] | Retenu : ajout d'une épopée |
| 4.2 | Retour en arrière | [N/A] | Rien à défaire |
| 4.3 | Revue du MVP | [N/A] | Le MVP s'élargit, il ne se réduit pas |
| 5.x | Proposition rédigée | [x] | Ce document |
| 6.x | Passation | [!] | Après approbation |

### Impact sur les épopées

- **Épopées 1, 2, 7 et 9.** Les écrans livrés (inscription, vitrine, résultats) sont repris par l'épopée 13 : leurs textes sortent dans des dictionnaires. Leurs critères d'acceptation ne changent pas. Leurs tests actuels doivent continuer de passer sur `/` en français.
- **Épopée 11.** Les stories 11.5 à 11.7 (backlog) passent après l'épopée 13. Les textes de la carte 3D et du profil altimétrique entrent dans le lot de la story 13.3.
- **Épopées 3, 5, 10 (volontaires, PC, back-office) et 6 (app native).** Aucun impact : elles restent en français.

### Impact technique

- **Routage.** Next.js 16 avec un segment de langue optionnel. `/` reste l'URL française, pour ne casser aucun lien déjà partagé, aucun QR imprimé ni aucun e-mail déjà envoyé. Des balises `hreflang` relient les trois versions de chaque page.
- **Outillage.** Des dictionnaires TypeScript typés dans `packages/shared`, lus côté serveur. Aucune bibliothèque i18n tierce, donc aucun JavaScript ajouté côté navigateur, ce qui préserve NFR-2. Une clé manquante en arabe ou en anglais fait échouer le typecheck.
- **RTL.** `dir="rtl"` sur `<html>` sous `/ar`, propriétés CSS logiques, icônes directionnelles inversées. La carte, le profil altimétrique, les numéros de dossard, les temps et les distances restent en chiffres occidentaux et de gauche à droite.
- **Polices.** Une police arabe libre (par exemple IBM Plex Sans Arabic ou Noto Kufi Arabic, en sous-ensemble arabe, au format woff2) est chargée **uniquement sous `/ar`**. Le budget NFR-2 est mesuré en CI sur `/` **et** sur `/ar`.
- **Données.** Migration pour ajouter une colonne `locale` au compte (langue des e-mails, prise sur la langue de navigation au moment de l'inscription). Migration pour stocker les contenus éditables par langue, avec repli sur le français.
- **Juridique.** L'acceptation horodatée continue d'enregistrer la version **française** de la décharge et du règlement, ainsi que la langue d'affichage au moment de l'acceptation.
- **Erreurs.** Les erreurs de domaine exposées au coureur passent par des codes, traduits côté interface.
- **E-mails.** Le gabarit HTML et texte gère le RTL. La langue vient de `account.locale`. L'objet et le corps sont traduits. Les noms propres (village, épreuves) ne sont pas traduits.

## 3. Approche recommandée

**Ajustement direct : ajout de l'épopée 13 « Site multilingue », en deux lots.**

- **Lot 1, arabe (stories 13.1 à 13.7).** C'est le lot qui sert pendant la campagne d'inscription. La story 13.1 pose le socle et le reste en découle.
- **Lot 2, anglais (story 13.8).** Une fois le socle et le RTL faits, l'anglais se limite à des dictionnaires et des contenus : coût faible.
- **Clôture (story 13.9).** Non-régression, relecture par un locuteur du comité, scénarios de recette (règle `AGENTS.md`).

**Effort estimé.** 13.1 et 13.2 représentent environ 40 % de l'effort, parce qu'elles touchent tout le socle. Les stories 13.3 à 13.5 sont surtout de l'extraction de textes, répétitive mais volumineuse. 13.6 et 13.7 sont courtes, avec une migration chacune. 13.8 est courte.

**Risques.**
- **Qualité des traductions.** Un brouillon machine en arabe sur des sujets juridiques et de paiement (CCP, BaridiMob) peut induire en erreur. Contre-mesure : relecture par un locuteur obligatoire avant la mise en ligne, et mention « seule la version française fait foi ».
- **Régression de la version française.** L'extraction touche presque tous les écrans publics, dont des stories en `review` dont la recette humaine n'est pas passée. Contre-mesure : les tests actuels restent verts sur `/`, et la non-régression est vérifiée par la story 13.9.
- **Budget NFR-2.** Une police arabe pèse de 30 à 80 Kio. Contre-mesure : chargée seulement sous `/ar`, avec mesure en CI.
- **Calendrier.** Les inscriptions sont ouvertes. Chaque story est livrable seule, et `/ar` peut rester désactivé tant que la story 13.9 n'est pas validée (variable d'environnement).

## 4. Propositions de modification détaillées

### 4.1 PRD — `prds/prd-Azzel-2026-10-19/prd.md`

**§6.1 Inclus — ajout après le tableau des jalons**

```
NOUVEAU :
**Avenant du 01/12/2026 (sprint-change-proposal-2026-12-01) :** FR-40 « site multilingue »
entre dans le MVP — arabe d'abord, puis anglais, avant le jour J.
```

**§6.2 Exclus du MVP**

```
ANCIEN :
- Tout le §5, plus : notifications push natives, mode hors-ligne de la vitrine, interface multilingue (V1 : **français**, confirmé).

NOUVEAU :
- Tout le §5, plus : notifications push natives, mode hors-ligne de la vitrine.
- Interface multilingue de l'admin, de la PWA volontaires et de l'app native coureurs (restent en français).
```

**Nouvelle exigence — ajoutée à la suite des FR existantes**

```
NOUVEAU :
**FR-40 — Site multilingue (Must, avenant du 01/12/2026).** Les surfaces publiques et coureur
(vitrine, connexion, inscription, acceptations, preuve, espace coureur) et les e-mails envoyés
aux coureurs sont disponibles en français (défaut, `/`), en arabe (`/ar`, écriture de droite à
gauche) puis en anglais (`/en`). Un sélecteur de langue est visible dans l'en-tête. La décharge
et le règlement sont traduits à titre indicatif ; seule la version française fait foi et c'est
elle que l'acceptation horodatée enregistre. Les contenus éditables par l'organisateur ont un
champ par langue, avec repli sur le français. Les e-mails partent dans la langue choisie par le
coureur à l'inscription. Aucune traduction n'est mise en ligne sans relecture d'un locuteur.
```

**§9 Index des hypothèses — ajout**

```
NOUVEAU :
- FR-40 — Les coureurs visés lisent le français, l'arabe ou l'anglais ; le tamazight (kabyle) n'est pas proposé en V1.
- FR-40 — Chiffres occidentaux (0-9) conservés en arabe pour les dossards, temps, distances et dates.
```

Justification : la demande du PO revient sur une exclusion datée. On la consigne comme avenant, comme pour les changements précédents.

### 4.2 Épopées — `epics.md`

**NFR-12**

```
ANCIEN :
NFR-12: Langue — UI en français, code et identifiants en anglais.

NOUVEAU :
NFR-12: Langue — surfaces publiques et coureur en français (défaut), arabe et anglais (FR-40) ;
admin, PWA volontaires et app native en français ; code et identifiants en anglais. Aucun texte
d'interface publique écrit en dur hors des dictionnaires ; une clé manquante dans une langue
fait échouer le typecheck.
```

**Nouvelle exigence FR-40** : ajoutée à l'inventaire des FR (texte identique au §4.1).

**Nouveaux UX-DR**

```
NOUVEAU :
UX-DR-42: Sélecteur de langue — dans l'en-tête de chaque page publique et coureur, libellés dans
la langue cible (« Français », « العربية », « English »), cible ≥ 48 dp, conserve la page courante.
UX-DR-43: Écriture de droite à gauche — sous `/ar`, `dir="rtl"`, mise en page en miroir par
propriétés CSS logiques, icônes directionnelles inversées ; carte, profil altimétrique, dossards,
temps et distances restent de gauche à droite en chiffres occidentaux.
UX-DR-44: Typographie arabe — police arabe libre en sous-ensemble arabe, chargée uniquement sous
`/ar`, interlignage relevé, taille de frappe ≥ 15 px conservée (NFR-11), contrastes AA+ revérifiés.
```

**Liste des épopées — ajout après l'épopée 12**

```
NOUVEAU :
### Epic 13: Site multilingue
Un coureur ou un visiteur arabophone, puis anglophone, lit la vitrine, s'inscrit, accepte ses
documents, dépose sa preuve, suit son dossier et reçoit ses e-mails dans sa langue. Le français
reste à `/`, inchangé ; l'arabe est servi de droite à gauche sous `/ar`, l'anglais sous `/en`.
Socle i18n maison sans JavaScript client ajouté (NFR-2) ; admin, PWA volontaires et app native
restent en français. Placée avant les stories 11.5 à 11.7.
**FRs covered:** FR-40
**UX-DRs covered:** UX-DR-42, 43, 44
```

**Détail de l'épopée 13 — nouvelle section en fin de fichier**

> **Règle cardinale de l'épopée : la version française à `/` ne change pas d'un octet visible, et aucune traduction n'est mise en ligne sans relecture d'un locuteur.**

**Story 13.1 : Socle de langues et routage `/ar`, `/en`**
As a visiteur, I want choisir ma langue et la retrouver dans l'URL, so that je puisse lire et partager le site dans ma langue.
- **Given** une page publique ou coureur **When** elle est servie sous `/`, `/ar/…` ou `/en/…` **Then** `<html lang>` et `dir` correspondent à la langue, et `/` reste en français sans redirection.
- **Given** les dictionnaires typés dans `packages/shared` **When** une clé existe en français mais manque en arabe ou en anglais **Then** `pnpm typecheck` échoue.
- **Given** l'en-tête **When** le visiteur choisit une langue **Then** il arrive sur la même page dans cette langue (UX-DR-42), et chaque page porte les balises `hreflang` de ses trois versions.
- **Given** la variable `AZZEL_LANGUES_ACTIVES` **When** une langue n'y figure pas **Then** son préfixe renvoie une 404 et le sélecteur ne la propose pas (mise en ligne progressive).
- **Given** les routes admin, volontaires et API **When** on les préfixe par `/ar` ou `/en` **Then** elles ne sont pas servies.
- **Given** le budget NFR-2 **When** la CI le mesure **Then** le JavaScript client de `/` n'augmente pas.

**Story 13.2 : Écriture de droite à gauche et typographie arabe**
As a visiteur arabophone, I want une mise en page qui se lit de droite à gauche avec une police lisible, so that le site soit aussi confortable qu'en français.
- **Given** les 39 déclarations CSS physiques **When** la story est livrée **Then** elles sont en propriétés logiques, et un test du type `css-sans-litteraux` interdit leur retour.
- **Given** `/ar` **When** une page s'affiche **Then** la mise en page est en miroir, les icônes directionnelles sont inversées, et la carte, le profil, les dossards, les temps et les distances restent de gauche à droite (UX-DR-43).
- **Given** la police arabe **When** une page `/` est chargée **Then** la police n'est pas téléchargée ; **When** une page `/ar` est chargée **Then** elle l'est, et NFR-2 est tenu, mesuré en CI sur `/ar` (UX-DR-44).
- **Given** les tests de contraste et de cibles tactiles **When** ils tournent sur `/ar` **Then** ils passent (NFR-11).

**Story 13.3 : Vitrine en arabe**
As a visiteur arabophone, I want lire l'accueil, le parcours, la région, les résultats et le retour en images en arabe, so that je comprenne la course sans passer par le français.
- **Given** les pages de la vitrine, carte 3D et profil compris **When** elles sont servies sous `/ar` **Then** tout le texte d'interface vient des dictionnaires, sans reste de français hors noms propres.
- **Given** les dates et heures **When** elles s'affichent en arabe **Then** elles passent par `Intl` en `ar-DZ` avec chiffres occidentaux, sur le fuseau d'Alger.
- **Given** les tests actuels de la vitrine **When** ils tournent sur `/` **Then** ils passent sans modification de leurs assertions.

**Story 13.4 : Parcours coureur en arabe**
As a coureur arabophone, I want me connecter, m'inscrire, déposer ma preuve et suivre mon dossier en arabe, so that je boucle mon dossier sans aide (SM-3, SM-C1).
- **Given** la connexion, l'inscription, les acceptations, la preuve, la checklist et l'espace coureur **When** ils sont servis sous `/ar` **Then** libellés, aides, validations et messages d'erreur sont en arabe.
- **Given** une erreur de domaine **When** elle est montrée au coureur **Then** elle arrive par un code traduit côté interface, jamais par une chaîne française du serveur.
- **Given** une inscription faite sous `/ar` **When** le compte est créé ou mis à jour **Then** `account.locale = 'ar'` est enregistré (migration), et le coureur peut le changer depuis son espace.
- **Given** le canal d'assistance humaine (SM-C1) **When** il s'affiche en arabe **Then** il reste visible et indique que l'assistance répond en français, en arabe et en anglais (décision PO du 01/12/2026 : équipe surtout francophone, qui maîtrise l'arabe et l'anglais).

**Story 13.5 : E-mails coureurs en arabe**
As a coureur arabophone, I want recevoir mon code de connexion et mes notifications de dossier en arabe, so that je comprenne ce qu'on attend de moi.
- **Given** les e-mails coureurs (code de connexion, statuts de dossier, rappels de preuve, rappel J-7) **When** `account.locale = 'ar'` **Then** l'objet, le HTML et le texte brut sont en arabe, le HTML en `dir="rtl"`.
- **Given** un e-mail déjà en file d'envoi au moment de la livraison **When** il est rejoué **Then** il part dans la langue enregistrée à sa mise en file, sans erreur.
- **Given** la prévisualisation Mailpit **When** elle est lancée **Then** elle produit chaque e-mail en français et en arabe.

**Story 13.6 : Décharge et règlement traduits à titre indicatif**
As a coureur arabophone, I want lire la décharge et le règlement dans ma langue, so that je sache ce que j'accepte.
- **Given** la page d'acceptations sous `/ar` **When** elle s'affiche **Then** la traduction arabe est présentée avec la mention « seule la version française fait foi » et un accès direct à la version française.
- **Given** une acceptation faite sous `/ar` **When** elle est horodatée **Then** l'enregistrement référence la version française du document et note la langue d'affichage.
- **Given** une modification de la version française **When** la traduction n'a pas été mise à jour **Then** la page affiche la version française seule, plutôt qu'une traduction périmée.

**Story 13.7 : Contenus éditables par langue**
As a organisatrice, I want saisir les contenus de la vitrine en arabe et en anglais, so that la vitrine traduite reste à jour sans développeur.
- **Given** les 7 slugs de contenus **When** la migration passe **Then** chaque contenu peut avoir un titre et un corps par langue, et les contenus français actuels sont conservés tels quels.
- **Given** l'admin des contenus (en français) **When** l'organisatrice édite un slug **Then** elle dispose d'un onglet par langue.
- **Given** un contenu sans version arabe **When** il est affiché sous `/ar` **Then** la version française s'affiche, marquée `lang="fr"` et `dir="ltr"`.

**Story 13.8 : Anglais (lot 2)**
As a visiteur ou coureur anglophone, I want le site et mes e-mails en anglais, so that je puisse m'inscrire depuis l'étranger.
- **Given** les dictionnaires, les e-mails, la décharge et le règlement **When** l'anglais est ajouté **Then** il couvre tout ce que couvrent les stories 13.3 à 13.7, avec la même mention « seule la version française fait foi ».
- **Given** `AZZEL_LANGUES_ACTIVES` **When** `en` y est ajouté **Then** `/en` est servi et proposé dans le sélecteur.

**Story 13.9 : Relecture, non-régression et recette**
As a product owner, I want une relecture humaine et une vérification de bout en bout, so that aucune traduction fautive ni régression française ne parte en production.
- **Given** les dictionnaires arabe et anglais **When** un locuteur du comité les a relus **Then** la relecture est consignée (qui, quand, quelle version) avant d'activer la langue en production.
- **Given** la version française **When** la suite complète tourne **Then** elle est verte, et un parcours d'inscription complet en arabe passe de bout en bout.
- **Given** la règle de recette de `AGENTS.md` **When** l'épopée est close **Then** `scenarios-recette-epic-13.md` est livré.

### 4.3 Architecture — `architecture/architecture-Azzel-2026-10-19/ARCHITECTURE-SPINE.md`

**Convention « Nommage »**

```
ANCIEN :
| Nommage | Code et identifiants en anglais ; documents et UI en français. |

NOUVEAU :
| Nommage | Code et identifiants en anglais ; documents en français ; UI publique et coureur en français, arabe et anglais (FR-40), UI d'exploitation en français. |
```

**Nouvelle convention « Langues »**

```
NOUVEAU :
| Langues | Segment de langue optionnel : `/` = français (défaut, URL historiques inchangées), `/ar` (RTL), `/en`. Dictionnaires TypeScript typés dans `packages/shared` (`fr` est la source, `ar`/`en` doivent en couvrir toutes les clés), lus côté serveur : aucune bibliothèque i18n tierce, aucun JavaScript client ajouté (NFR-2). Langues servies pilotées par `AZZEL_LANGUES_ACTIVES`. `account.locale` porte la langue des e-mails. Contenus éditables stockés par langue, repli sur `fr`. Erreurs de domaine exposées au coureur par code. Juridique : l'acceptation référence la version française. (sprint-change-proposal-2026-12-01) |
```

**Carte des responsabilités** : ajouter la ligne `Langues (FR-40) | packages/shared (dictionnaires) + apps/web (routage, gabarit e-mail) | convention Langues ; NFR-2`.

### 4.4 UX — `ux-designs/ux-Azzel-2026-10-20/`

**`EXPERIENCE.md`, §terminaux et langue**

```
ANCIEN :
UI en français ; code et identifiants en anglais.

NOUVEAU :
UI publique et coureur en français (défaut), arabe (RTL) et anglais, avec un sélecteur de langue
dans l'en-tête (UX-DR-42) ; UI d'exploitation (admin, PWA volontaires, app native) en français ;
code et identifiants en anglais. Décision du 01/12/2026, révisant la décision « i18n non retenu »
du .memlog.
```

**`DESIGN.md`** : ajouter une section « Écriture de droite à gauche et typographie arabe » qui reprend UX-DR-43 et UX-DR-44 (police, interlignage, éléments qui restent de gauche à droite).

**`.memlog.md`** : ajouter une ligne `(decision) 2026-12-01 — i18n retenu : FR/AR/EN sur surfaces publiques et coureur (sprint-change-proposal-2026-12-01), révise la décision i18n V1 FR seul`.

### 4.5 Suivi de sprint — `implementation-artifacts/sprint-status.yaml`

```
NOUVEAU (après epic-12) :
  epic-13: backlog
  13-1-socle-de-langues-et-routage: backlog
  13-2-écriture-de-droite-à-gauche-et-typographie-arabe: backlog
  13-3-vitrine-en-arabe: backlog
  13-4-parcours-coureur-en-arabe: backlog
  13-5-e-mails-coureurs-en-arabe: backlog
  13-6-décharge-et-règlement-traduits: backlog
  13-7-contenus-éditables-par-langue: backlog
  13-8-anglais: backlog
  13-9-relecture-non-régression-et-recette: backlog
  epic-13-retrospective: optional
```

Ordre de développement : 13.1 → 13.9, puis 11.5 à 11.7.

## 5. Passation

**Classement : moyen.** Une épopée est ajoutée, le PRD et l'architecture reçoivent un avenant, et rien n'est défait.

| Qui | Responsabilité |
|---|---|
| Product owner (Boss) | Approuver cette proposition ; désigner le locuteur du comité qui relira l'arabe (et l'anglais). Langues de l'assistance humaine : tranché le 01/12/2026, français en priorité, arabe et anglais maîtrisés |
| Session de développement | Appliquer les modifications des §4.1 à §4.5 aux documents ; puis dérouler l'épopée 13 story par story, chacune sur sa branche depuis `main` |
| Locuteur du comité | Relire les dictionnaires, la décharge, le règlement et les e-mails avant l'activation de chaque langue |

**Critères de réussite.**
- `/` en français est inchangé : suite complète verte, aucun lien existant cassé.
- `/ar` permet une inscription complète, de la connexion au dépôt de la preuve, avec les e-mails en arabe.
- NFR-2 est tenu sur `/` et sur `/ar`, mesuré en CI.
- Aucune langue n'est activée en production sans relecture consignée.

**Points ouverts à trancher pendant l'épopée.**
- Choix final de la police arabe (story 13.2), sur mesure de son poids.
- Tamazight (kabyle) : hors V1, à reconsidérer après le jour J.
