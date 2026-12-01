---
title: 'Story 13.3.2 — Accueil, région et retour en images en arabe'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: 'ea13774'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-3-1-socle-formats-liens-et-chrome.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, l'accueil, la région et le retour en images affichent encore leur texte d'interface en français : titres, accroches, piliers, bilan, présentations d'épreuves, compteur de places, partenaires, bande-annonce, textes alternatifs, metadata, et les dates de course en format français.

**Approach :** Extraire tout le texte d'interface de ces trois pages et de leurs composants dans les dictionnaires (`fr` reste la source, sortie identique). Les dates passent par `formaterDate` / `formaterHeure` (13.3.1). Les contenus saisis en base (région, retour en images, contenus éditables) restent en français jusqu'à la 13.7, enveloppés dans `lang="fr" dir="ltr"` quand la page est servie dans une autre langue. Deuxième des quatre sous-stories de la 13.3 (PO, 2026-12-01) ; « Lancer toute l'épopée » validé par le PO le 2026-12-01.

## Boundaries & Constraints

**Always :**
- En `fr`, sortie identique à aujourd'hui (texte, attributs, formats). Les assertions des tests existants ne changent pas ; seuls leurs appels de rendu peuvent recevoir `langue="fr"` ou de nouvelles props.
- `dictionnaire(langue)` uniquement côté serveur ; un composant client reçoit ses libellés en props (garde `dictionnaire-hors-client`).
- `generateMetadata` de chaque page : `title` et `description` tirés du dictionnaire de la langue.
- Contenus en base affichés sous `ar`/`en` : conteneur `lang="fr" dir="ltr"` (rien d'ajouté en `fr`).
- Noms propres non traduits (Aït Aïssi, Azzel, noms d'épreuves, partenaires). Chiffres occidentaux.
- Traductions `ar` = brouillons relus en 13.9 ; `en` complété (le typecheck l'exige). Vocabulaire : « dossard » → « رقم الصدرية », « espace coureur » → « حسابي ».

**Never :**
- Ne pas toucher à `section-parcours`, `vue-parcours`, `profil-*`, `carte-parcours`, `ravitaillements-*` (13.3.3) ni aux résultats (13.3.4), sauf l'appel de rendu depuis l'accueil.
- Ne pas modifier les schémas ni les services de contenus (13.7).
- Pas de bibliothèque tierce. Pas de nouvelle graisse de police.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Accueil ar | rendu de la page avec `lang=ar` | aucun des textes d'interface français de la page fr dans le HTML (hors noms propres et contenus en base) |
| Accueil fr | rendu `lang=fr` | HTML identique à avant (tests existants verts sans changement d'assertion) |
| Date de course ar | date de l'épreuve | chiffres occidentaux, fuseau d'Alger, via `formaterDate` |
| Contenu en base sous ar | texte saisi en français | enveloppé dans `lang="fr" dir="ltr"` |
| Metadata ar | `generateMetadata` | `title` et `description` en arabe |
| Alt d'image ar | photos de la vitrine | `alt` en arabe |

</frozen-after-approval>

## Code Map

- `apps/web/src/app/[lang]/page.tsx` -- accueil ; importe `aa-photo`, `assistance-button`, `frise`, `compteur-places`, `section-partenaires`, `presentations-epreuves`, `section-parcours` (13.3.3 : seulement l'appel).
- `apps/web/src/app/[lang]/region/page.tsx` -- `CorpsContenu`, `getRegionPage` (contenu en base).
- `apps/web/src/app/[lang]/retour-en-images/page.tsx` -- `getRetourImagesPage`, `TrailerBloc`, `AaPhoto`.
- `packages/shared/src/dictionnaires/{fr,ar,en}.ts` -- ajouter les espaces `accueil`, `region`, `retourEnImages` (et ce qu'exigent les composants partagés).
- `packages/shared/src/formats.ts` -- `formaterDate`, `formaterHeure`, `formaterNombre`.
- `apps/web/src/lib/alternates.ts` -- `langueDePage`, `metadonneesDePage`.

## Tasks & Acceptance

**Execution :**
- [ ] Inventaire des chaînes des trois pages et de leurs composants (hors 13.3.3/13.3.4).
- [ ] Dictionnaires `fr`/`ar`/`en` complétés.
- [ ] Pages et composants lisent le dictionnaire (serveur) ou reçoivent des props (client) ; dates via `formats.ts`.
- [ ] Contenus en base enveloppés `lang="fr" dir="ltr"` sous `ar`/`en`.
- [ ] Test par page sous `ar` : aucun texte d'interface français (liste des chaînes fr du dictionnaire absente du HTML), metadata en arabe, contenu en base marqué `lang="fr"`.

**Acceptance Criteria :**
- Given `/ar`, `/ar/region` et `/ar/retour-en-images`, when on lit la page, then aucun texte d'interface français n'y figure (hors noms propres et contenus en base marqués `lang="fr"`).
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.
- Given `pnpm budget` avec `fr,ar`, when il tourne, then `/` ne régresse pas de plus de 1 Kio par rapport à `ea13774` (mesure consignée).

## Verification

**Commands :**
- `pnpm typecheck` -- 0 erreur.
- `pnpm test` -- vert.
- `AZZEL_LANGUES_ACTIVES=fr,ar pnpm budget` -- mesures consignées.

## Implementation Notes

- Implémentation déléguée (`implementeur`, Sonnet), relue par la session. 118 clés par langue (espaces `vitrine`, `accueil`, `region`, `retourEnImages`) ; utilitaires `interpoler`, `attributsContenuBase`, `dateCourseDansLaLangue`, `metadonneesDictionnaire`.
- Écarts acceptés : champ optionnel `detail` ajouté à `DateCourseAffichee` (`modules/inscriptions/domain.ts`) pour rédiger la date hors français ; date inconnue sous ar/en → « bientôt » ; `PRESENTATIONS_EPREUVES` (fr) conservée pour `/parcours` jusqu'à 13.3.3 ; noms propres laissés en écriture latine dans l'arabe (harmonisation avec `logoAria` « آيت عيسي » en 13.9).
- Correction de la session : le nom du partenaire est marqué `lang="fr"` sur un `<span>` interne, plus sur le `<a>` qui porte un `aria-label` arabe.
- Vérifications de la session : `pnpm typecheck` OK ; suite complète (implémenteur) 3807 tests verts ; tests ciblés rejoués verts. Budget `fr,ar` : `/` 311 402 o de chemin critique (−493 o par rapport à `ea13774`), 357 879 o de poids réel (−267 o) ; `/ar` 330 945 o et 396 815 o (avertissement non bloquant, à traiter en 13.3.4).

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-01) — relecteur unique (Sonnet) couvrant les angles adversarial, cas limites et écarts de vérification ; tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | `SectionParcours` encore en français sur `/ar` ; test « aucun français » limité aux espaces de la page | false (hors intention) | « Never » gelé : 13.3.3 |
| 2 | Libellés du lecteur vidéo après clic non testés | low | aucun environnement DOM dans le projet ; libellés typés depuis `Dictionnaire` → rejeté |
| 3 | Mois `ar-DZ` maghrébins (جانفي، فيفري…) non figés | low | choix voulu (public algérien) → reporté au glossaire 13.9 |
| 4 | Budget non consigné | false | mesure consignée (Implementation Notes) |
| 5 | Sortie fr de la date par un autre chemin que le service | low | test de parité sur 8 dates en place → rejeté |
| 6 | Fuseau d'Alger non falsifiable | false | `formats.test.ts:55,70` couvre 23:30 UTC → lendemain à Alger |
| 7 | « فيديو الترايل » : trailer compris comme la course | medium | patch : « الفيديو الترويجي » |
| 8 | « الحشد » pour « peloton » | low | patch : « مجموعة العدّائين » |
| 9 | « اتصال » pour « Contact » | low | patch : « تواصل معنا » |
| 10 | Registre singulier/pluriel mêlé | low | patch : singulier partout (le site tutoie en français) |
| 11 | Noms propres latins vs « جرجرة » ; « معبّأة » | low | patch « مُجنَّدة » ; politique des noms propres → glossaire 13.9 |
| 12 | `aria-label` du lien partenaire avec nom français | low | reporté 13.7 |
| 13 | Rien ne détecte une feuille `ar` recopiée du français | low | patch : test « aucune feuille recopiée » (`dictionnaires.test.ts`) |
| 14 | `en` non rendu au niveau des pages | low | 13.8 → rejeté |
| 15 | Identité fr non mesurée par diff HTML | low | l'implémenteur a comparé le HTML fr avant/après sur 8 cas → rejeté |
