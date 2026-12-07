# Epic 13 Context: Site multilingue

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Un visiteur ou un coureur arabophone, puis anglophone, fait tout son parcours dans sa langue : vitrine, connexion, inscription, acceptations, preuve, espace coureur et e-mails reçus. Le français reste la langue par défaut à `/`, l'arabe est servi de droite à gauche sous `/ar`, l'anglais sous `/en`. Les inscriptions sont ouvertes : chaque story est livrable seule et une langue peut rester désactivée tant qu'elle n'est pas validée. Règle cardinale : la version française à `/` ne change pas d'un octet visible, et aucune traduction n'est mise en ligne sans relecture d'un locuteur du comité.

## Stories

- Story 13.1: Socle de langues et routage `/ar`, `/en`
- Story 13.2: Écriture de droite à gauche et typographie arabe
- Story 13.3: Vitrine en arabe
- Story 13.4: Parcours coureur en arabe
- Story 13.5: E-mails coureurs en arabe
- Story 13.6: Décharge et règlement traduits à titre indicatif
- Story 13.7: Contenus éditables par langue
- Story 13.8: Anglais (lot 2)
- Story 13.9: Relecture, non-régression et recette

## Requirements & Constraints

- Périmètre traduit : vitrine (accueil, parcours, région, résultats, retour en images, carte 3D et profil compris), connexion, inscription, acceptations, preuve, checklist, espace coureur, e-mails coureurs. L'admin, la PWA volontaires, l'app native `apps/runners` et les API restent en français et ne sont pas servies sous `/ar` ni `/en`.
- Aucun texte d'interface publique écrit en dur hors des dictionnaires ; une clé manquante en arabe ou en anglais fait échouer `pnpm typecheck`.
- Les URL françaises historiques ne changent pas (liens partagés, QR imprimés, e-mails déjà envoyés) : `/` sans redirection.
- Budget de performance vitrine (NFR-2, 300 Kio de chemin critique, 350 Kio de poids réel) : tenu et mesuré en CI sur `/` et sur `/ar` ; le JavaScript client de `/` n'augmente pas.
- Accessibilité (NFR-11) : contrastes AA+, frappe de 15 px minimum, cibles tactiles suffisantes, revérifiés sur `/ar`.
- Dates et heures via `Intl` en `ar-DZ`, chiffres occidentaux (0-9) conservés pour dossards, temps, distances et dates, fuseau d'Alger.
- Noms de lieux (village, stade, forêt, wilaya) et noms d'épreuves traduits hors fr (décision PO du 07/12/2026) : arabe sous /ar, latin en anglais ; les marques (Azzel) restent inchangées. Le nom d'épreuve vient du dictionnaire par slug (`lib/nom-epreuve.ts`), le nom en base ne sert qu'en fr. « Week-end Sportif Aït Aïssi » se dit « تظاهرة آيت عيسي الرياضية » en arabe. Le logo existe en versions française, arabe et anglaise.
- Juridique : décharge et règlement traduits à titre indicatif avec la mention « seule la version française fait foi » et un accès direct au français ; l'acceptation horodatée référence la version française et note la langue d'affichage. Si le français a changé sans mise à jour de la traduction, on affiche le français seul.
- Les erreurs de domaine exposées au coureur passent par des codes traduits côté interface, jamais par une chaîne française du serveur.
- Le canal d'assistance humaine reste visible et indique que l'assistance répond en français, en arabe et en anglais.
- Relecture par un locuteur consignée (qui, quand, quelle version) avant l'activation de chaque langue en production. Tamazight hors V1.
- Clôture : `scenarios-recette-epic-13.md` livré (règle de recette de `AGENTS.md`).

## Technical Decisions

- Routage : segment de langue optionnel dans Next.js 16 ; `<html lang>` et `dir` suivent la langue ; balises `hreflang` des trois versions sur chaque page.
- Dictionnaires TypeScript typés dans `packages/shared`, lus côté serveur ; `fr` est la source, `ar` et `en` doivent couvrir toutes ses clés. Aucune bibliothèque i18n tierce.
- Langues servies pilotées par la variable `AZZEL_LANGUES_ACTIVES` : un préfixe non listé renvoie 404 et disparaît du sélecteur.
- CSS : les 39 déclarations physiques (`margin-left`, `left:`, `text-align: left`, `translateX`…) passent en propriétés logiques ; un test du type `css-sans-litteraux` en interdit le retour.
- Police arabe libre, sous-ensemble arabe, woff2, chargée uniquement sous `/ar` (choix final entre IBM Plex Sans Arabic et Noto Kufi Arabic en story 13.2, sur mesure du poids).
- Données : migration `account.locale` (langue des e-mails, prise sur la langue de navigation à l'inscription, modifiable par le coureur) ; migration des contenus éditables (7 slugs) avec titre et corps par langue, contenus français conservés, repli sur le français (marqué `lang="fr"` et `dir="ltr"`).
- E-mails : gabarit HTML et texte gérant le RTL (`dir="rtl"`), langue lue dans `account.locale` ; un e-mail déjà en file part dans la langue enregistrée à sa mise en file ; prévisualisation Mailpit en français et en arabe.
- Tout nouvel écran public ou coureur doit passer par les dictionnaires dès maintenant.
- Les tests actuels doivent rester verts sur `/` sans modifier leurs assertions.

## UX & Interaction Patterns

- Sélecteur de langue dans l'en-tête de chaque page publique et coureur : libellés dans la langue cible (« Français », « العربية », « English »), cible tactile d'au moins 48 dp, conserve la page courante.
- Sous `/ar` : mise en page en miroir par propriétés logiques (jamais par valeurs gauche/droite), icônes directionnelles inversées. Carte, profil altimétrique, dossards, temps et distances restent de gauche à droite en chiffres occidentaux.
- Typographie arabe : interlignage relevé, plancher de frappe de 15 px conservé, contrastes AA+ revérifiés.

## Cross-Story Dependencies

- 13.1 pose le socle (routage, dictionnaires, `AZZEL_LANGUES_ACTIVES`) dont dépendent toutes les autres ; 13.1 et 13.2 pèsent environ 40 % de l'effort.
- 13.2 (RTL, police) précède les écrans arabes 13.3 et 13.4.
- 13.4 crée `account.locale` ; 13.5 s'appuie dessus pour la langue des e-mails.
- 13.6 touche la page d'acceptations de 13.4 et l'enregistrement des acceptations.
- 13.8 réutilise tout le socle et couvre ce que couvrent 13.3 à 13.7.
- 13.9 clôt l'épopée : relecture humaine, non-régression française, parcours d'inscription arabe de bout en bout, recette.
- Reprend des écrans des épopées 1, 2, 7 et 9 (textes extraits, critères inchangés) et les textes de la carte 3D et du profil de l'épopée 11 (dans 13.3). Placée avant les stories 11.5 à 11.7. Aucun impact sur les épopées 3, 5, 6 et 10.
- Chaque story sur sa propre branche depuis `main`.
