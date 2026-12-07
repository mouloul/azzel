---
title: 'Story 13.10 — Amazigh (tamaziɣt) sous /ta, sélecteur en liste déroulante'
type: 'feature'
created: '2026-12-07'
status: 'review'
baseline_commit: 'e5f5c5b'
route: 'dispatch'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-8-anglais.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Le PO demande une quatrième langue, l'amazigh, et un sélecteur moins encombrant : quatre liens côte à côte dans l'en-tête prennent trop de place.

**Approach (décisions PO du 07/12/2026) :**
- La langue s'appelle « Amazigh » ; le site affiche « Tamaziɣt », jamais « kabyle ». Le texte est la variante kabyle en écriture latine berbère.
- Les pages sont servies sous `/ta`.
- Les dates et les nombres s'affichent comme en français.
- Le sélecteur de langue devient une liste déroulante.
- Même périmètre que l'anglais (13.8) : vitrine, parcours, résultats, inscription, preuve, espace coureur, e-mails coureurs, décharge et règlement indicatifs, contenus éditables par langue.

## Boundaries & Constraints

**Always :**
- Le segment d'URL `ta` désigne le tamoul en BCP 47. L'attribut HTML `lang` vaut donc `kab` (`baliseLang`), pour les lecteurs d'écran et les moteurs de recherche.
- Écriture latine berbère (ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ č ǧ), sans tifinagh. Polices auto-hébergées couvrant ces glyphes.
- En `fr`, `ar` et `en`, les sorties restent identiques à avant la story. Seuls changent le sélecteur (liste déroulante) et le décompte des langues.
- Les traductions (dictionnaire, règlement, décharge, wilayas) sont des brouillons, relus par un locuteur du comité avant l'activation en production. Ils sont aussi dans le fichier Excel de relecture.

**Never :**
- Ne pas activer `ta` en production (`AZZEL_LANGUES_ACTIVES`, hors code) avant cette relecture.
- Ne pas traduire l'admin ni la PWA volontaires.

## Tasks & Acceptance

- [x] Dictionnaire `ta.ts` (974 textes), socle `LANGUES`, `baliseLang`, formats, libellés de course.
- [x] Site : attribut lang, logo amazigh, polices latin-ext, wilayas et pays, activation `/ta`.
- [x] Données et e-mails : migration 0061 (contraintes de langue + seed règlement et décharge), contenus éditables, e-mails `ta`.
- [x] Sélecteur de langue en liste déroulante (repli sans JavaScript).

**Acceptance Criteria :**
- Given `AZZEL_LANGUES_ACTIVES=fr,ar,en,ta`, when on ouvre `/ta`, then la page est en amazigh, `lang="kab"`, dates au format français.
- Given l'en-tête, when on ouvre le sélecteur, then les langues actives sont proposées dans une liste déroulante, chacune dans sa langue (« Tamaziɣt »).
- Given un compte réglé sur `ta`, when un e-mail coureur part, then il est en amazigh avec des liens `/ta`.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Implementation Notes

- Trois volets en parallèle (implémenteurs Sonnet, relus par la session), réunis sur `feat/13-10-amazigh` : sélecteur (1a4869e), site (b4ab02d), données et e-mails (9c7419f).
- Barlow Condensed n'a pas ɛ ɣ ḍ ṭ ẓ ṛ ṣ ḥ (ni leurs capitales), même en latin-ext : ces lettres sont servies par Inter sous le même nom de famille (`unicode-range`). Dans le logo, Ɛ est dessiné à partir du 3 de Barlow, en miroir. À valider avec le graphiste.
- Migration `0061_langue_amazighe.sql` : contraintes de langue étendues à `ta`, seed amazigh du règlement v3 (62 paragraphes) et de la décharge v2 (12 paragraphes).
- Suite complète verte après fusion (4374 tests, 5 ignorés), typecheck OK. `/ta`, `/ta/parcours`, `/ta/region`, `/ta/resultats` et `/ta/connexion` vérifiés sur le serveur de développement (`lang="kab"`, dates au format français).
- Non vérifié : menu natif ouvert sur iOS et macOS, thème sombre du sélecteur, rendu des e-mails `ta` dans Gmail et Outlook.
