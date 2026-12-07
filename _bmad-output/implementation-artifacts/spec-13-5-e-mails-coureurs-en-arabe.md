---
title: 'Story 13.5 — E-mails coureurs en arabe'
type: 'feature'
created: '2026-12-02'
status: 'review'
baseline_commit: 'dc238c7'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/cadrage-13-5.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-4-1-socle-coureur-locale-chemins-sw.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Tous les e-mails coureurs partent en français, quelle que soit la langue du coureur : code de connexion, accusé d'inscription, dossier validé ou refusé, rappel de preuve, inscription expirée, rappel J-7. Le gabarit commun fige `<html lang="fr">`, sans `dir`. La file d'envoi rend le contenu au moment de l'envoi, sans mémoriser de langue. Il n'existe aucune prévisualisation des e-mails.

**Approach :** La story est livrée en deux étapes, sur une même branche, avec un commit par étape. Ce découpage a été décidé par la session sous l'autorité « toute l'épopée » donnée par le PO le 2026-12-01.

- **13.5.1 — Gabarit et contenus**
  - Le gabarit reçoit une langue, d'où découlent `lang`, `dir`, l'alignement et une police de repli arabe.
  - Les contenus des six e-mails et du code de connexion passent par les dictionnaires (espace `emails`).
  - Les dates passent par `formats.ts`.
  - Langue du code de connexion : la langue de la page qui l'a demandé, sinon `account.locale` du compte existant, sinon `fr`. Le code répond à un geste fait sur cette page.
- **13.5.2 — File, liens et prévisualisation**
  - Une migration ajoute `email_outbox.locale`, avec `fr` par défaut.
  - Chaque mise en file y fige `account.locale`.
  - Le worker rend chaque e-mail dans la langue de sa ligne.
  - Les liens vers l'espace coureur et la connexion sont préfixés par la langue.
  - Un script de prévisualisation envoie chaque e-mail en `fr` et en `ar` à Mailpit.

## Boundaries & Constraints

**Always :**
- En `fr`, objet, HTML et texte brut sont identiques octet pour octet à aujourd'hui. Les assertions existantes ne changent pas.
- HTML `ar` : `<html lang="ar" dir="rtl">`. Les cellules de mise en page portent aussi `dir="rtl"` et un alignement à droite, pour les clients qui ignorent `dir` sur `<html>`. Codes, dossards, dates et montants restent en chiffres occidentaux, isolés en `dir="ltr"`.
- Une ligne de la file déjà présente, sans langue, part en `fr` sans erreur. Une ligne `ar` part en arabe même si `account.locale` a changé entre-temps.
- Les clés d'unicité existantes de la file (rappel J-7, rappel de preuve, expiration) ne changent pas. La langue n'y entre pas.
- Les quatre sites d'insertion dans la file transmettent la langue : `insertOutboxEmail`, `insertRappelJ7`, et le SQL direct de `store.ts` pour `inscription_expiree` et `rappel_preuve`. Un test vérifie chacun.
- Pas de nouvelle dépendance.

**Never :**
- Ne pas traduire l'e-mail d'invitation des volontaires.
- Ne pas modifier les migrations existantes.
- Ne pas préfixer les liens vers l'app `apps/runners`.

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Notification ar | `buildNotificationEmail(type, payload, {langue:'ar'})` pour chacun des 6 types | objet, texte et HTML en arabe ; `lang="ar" dir="rtl"` |
| Notification fr | idem en `fr` | identique à aujourd'hui |
| Code de connexion, page ar, nouveau compte | `requestLoginCode` avec `langue='ar'` | e-mail arabe |
| Code de connexion, compte ar, sans langue (client natif) | `account.locale='ar'` | e-mail arabe |
| Code de connexion, page fr, compte ar | `langue='fr'` | e-mail français |
| Ligne de file ancienne | ligne sans locale (défaut) | envoi en français, sans erreur |
| Ligne figée | mise en file `ar`, puis locale changée en `fr` | envoi en arabe |
| Lien | e-mail ar vers l'espace | `/ar/espace-coureur` |
| Prévisualisation | script | 6 types et code de connexion × {fr, ar} visibles dans Mailpit |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-5.md`.

## Tasks & Acceptance

**Execution :**
- [x] 13.5.1 : gabarit avec langue ; espace `emails` des dictionnaires ; contenus et code de connexion localisés ; dates via `formats.ts` ; tests de la matrice (lignes 1 à 5).
- [x] 13.5.2 : migration `email_outbox.locale` ; quatre sites d'insertion ; worker ; liens ; script de prévisualisation et commande `pnpm` ; tests d'intégration (lignes 6 à 9).

**Acceptance Criteria :**
- Given `account.locale = 'ar'`, when un e-mail coureur part, then son objet, son HTML et son texte brut sont en arabe, avec un HTML en `dir="rtl"`.
- Given un e-mail déjà en file au moment de la livraison, when il est rejoué, then il part dans la langue enregistrée à sa mise en file, sans erreur.
- Given la prévisualisation Mailpit, when elle est lancée, then elle produit chaque e-mail en français et en arabe.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck`
- `pnpm test`, avec la base et Mailpit démarrés : `scripts/dev-db.sh`, `scripts/dev-mail.sh up`
- le script de prévisualisation

## Implementation Notes

- 13.5.1 (implémenteur Sonnet, relu par la session) : `langueEmail()` ramène `en` à `fr`. En arabe, les valeurs insérées (prénom, épreuve, édition) sont entourées d'isolats Unicode FSI/PDI et les suites de chiffres de LRI/PDI ; le HTML les convertit en `<bdi>` et `<span dir="ltr">`, le texte brut les garde (invisibles). Logo `aitaissi-logo-email-ar.png` rendu depuis `aitaissi-logo-negatif-ar.svg` (crème sur forêt, comme le PNG français). `epreuveSlug?` ajouté aux payloads `inscription_recue`, `dossier_valide`, `dossier_refuse` : à renseigner aux sites d'insertion en 13.5.2 pour traduire le nom d'épreuve. Sortie fr comparée octet pour octet à HEAD sur plus de 40 combinaisons (test temporaire).
- 13.5.2 (implémenteur Sonnet, relu par la session) : migration `inscriptions/0057_email_outbox_locale.sql` (CHECK fr/ar/en). `insertRappelJ7` lit `account.locale` en SQL si aucune langue n'est passée. Liens via `cheminLocalise(langueEmail(langue), …)`. Prévisualisation : `pnpm --filter web emails:preview` (transport vers `PREVIEW_SMTP_URL`, défaut Mailpit local ; tout hôte non local est refusé). Corrections de la session : à la création du dossier, la langue de la page (`langue` du corps) fige celle de l'accusé `inscription_recue`, car la route n'écrit `account.locale` qu'après la transaction ; le tableau du bouton arabe ne flotte plus (`align="right"` remplacé par `dir="rtl"`), le lien de secours se collait à côté.

## Spec Change Log

- 2026-12-07 (session) : si la story crée une migration, elle prend le numéro 0057, car `main` occupe 0051 à 0055 et `iam/0056_account_locale` est pris. Un compte réglé sur `en` reçoit le français tant que les gabarits anglais n'existent pas (13.8).

## Review Triage Log
