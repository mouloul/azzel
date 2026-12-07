---
title: 'Story 13.4.3 — Acceptations, preuve et fil d étapes en arabe'
type: 'feature'
created: '2026-12-01'
status: 'done'
baseline_commit: '7328627'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-13-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/cadrage-13-4.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-13-4-2-erreurs-connexion-inscription.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem :** Sous `/ar`, plusieurs écrans sont encore en français :
- la page d'acceptations (cadre, cases, boutons, erreurs) ;
- la preuve (page, formulaire, tutoriel de paiement, confirmation d'envoi, messages du numéro de transaction et du format de fichier) ;
- le fil d'étapes partagé (libellés, états, `aria-label`).

Leurs liens internes ramènent vers les URL françaises.

**Approach :** Traduire ces écrans dans les dictionnaires. Les erreurs passent par la table `erreurs` de la 13.4.2. Les liens internes passent par `cheminLocalise`. Le fil d'étapes reçoit la langue et ses libellés. Le texte des documents juridiques (décharge, règlement) n'est pas traduit ici : c'est la 13.6. Sous `ar` et `en`, il reste affiché en français, marqué `lang="fr" dir="ltr"`.

## Boundaries & Constraints

**Always :**
- En `fr`, le rendu est identique. Les assertions existantes ne changent pas.
- Composants client : libellés en props.
- Montants, numéros de transaction, tailles de fichier et dates en chiffres occidentaux, via `formats.ts`. Numéro de transaction isolé en `dir="ltr"`.
- Le texte de la décharge et du règlement (contenus en base) est enveloppé dans `lang="fr" dir="ltr"` sous `ar` et `en`.

**Never :**
- Ne pas modifier l'enregistrement des acceptations ni les documents juridiques (13.6).
- Ne pas toucher à l'espace coureur (13.4.4).

## I/O & Edge-Case Matrix

| Scénario | Entrée | Attendu |
|---|---|---|
| Acceptations ar | `/ar/acceptations` | interface en arabe, texte juridique marqué `lang="fr"` |
| Preuve ar | `/ar/preuve`, état initial et après envoi | aucun texte d'interface français |
| Numéro de transaction invalide sous ar | `preuve.numero_transaction_invalide` | message arabe |
| Fil d'étapes ar | étape courante | libellés et `aria-label` arabes, liens `/ar/…` |
| fr | les trois écrans | identiques |

</frozen-after-approval>

## Code Map

Voir `cadrage-13-4.md` §1 à §3 :
- `app/[lang]/acceptations/*` ;
- `app/[lang]/preuve/*` ;
- `components/fil-etapes.tsx` ;
- `modules/inscriptions/{numero-transaction,proof-format}.ts`.

## Tasks & Acceptance

**Execution :**
- [ ] `AssistanceButton` des pages de la story : `libelle` et `mention` passés depuis le dictionnaire `assistance` (13.4.1) ; style de `.assistance-mention` (une seule fois, en 13.4.2).
- [ ] Dictionnaires : `acceptations`, `preuve`, `filEtapes` (et les codes manquants dans `erreurs`).
- [ ] Écrans et fil d'étapes traduits, liens localisés.
- [ ] Tests : matrice et « aucun français sous ar » (avec garde non vide).

**Acceptance Criteria :**
- Given `/ar/acceptations` et `/ar/preuve`, when on les parcourt, then libellés, aides, validations et erreurs sont en arabe.
- Given la suite complète, when elle tourne, then elle est verte et `pnpm typecheck` passe.

## Verification

**Commands :**
- `pnpm typecheck` ;
- `pnpm test`.

## Implementation Notes

- Implémentation confiée à l'implémenteur (Sonnet), relue par la session.
- Fil d'étapes : `FilEtapes` reçoit `langue` ; `LIBELLES_ETAPE` est supprimé au profit de `filEtapes` du dictionnaire. Liens via `cheminLocalise`.
- Acceptations :
  - texte juridique (contenu en base) enveloppé dans `lang="fr" dir="ltr"` hors fr ;
  - versions des documents isolées en `ValeurLtr` (`dejaAcceptes` découpé sur `{decharge}` puis `{reglement}` : l'ordre des jetons doit rester celui-ci dans chaque langue) ;
  - la route `acceptances` lit `langue` (`langueDuCorps`) pour localiser `prochaineEtape`.
- Preuve : erreurs par code (`erreurs.preuve`, `erreurs.acceptances`), règle du numéro de transaction (`numero-transaction.ts`), unité de taille paramétrable (`formatKiloBytes(octets, unite)`), dates via `dateHeureDansLaLangue`.
- Vocabulaire : « BaridiMob » en latin ; « dossier validé » = « مصادق عليه » (distinct de l'acceptation des documents).
- Écarts acceptés : infographie SVG BaridiMob avec texte français incrusté (signalé au PO) ; pas de bandeau « documents en français » avant la 13.6.
- Vérifications de la session : `pnpm typecheck` OK ; suite complète verte, 3975 tests (282 fichiers), rejouée par la session après corrections de revue.

## Spec Change Log

## Review Triage Log

Passe 1 (2026-12-07) : relecteur unique (Sonnet). Tri par la session.

| # | Constat | Verdict | Preuve / route |
|---|---|---|---|
| 1 | `etapesEdossard` encore en français (`e-dossard/page.tsx:168`) | defer | hors périmètre → 13.4.4 |
| 2 | Versions de `dejaAcceptes` non isolées en LTR hors fr | low | patch |
| 3 | `dir="ltr"` forcé sur un montant suffixé en arabe (tutoriel guichet) | low | patch |
| 4 | « BaridiMob » transcrit en arabe ; « validation » confondue avec l'acceptation | low | patch |
| 5 | Test de date de clôture trop lâche (« 2027 ») | low | patch : chaîne exacte |
| 6 | Découpage des modèles sur jetons fragile si l'ordre change | info | avertissement de maintenance (notes) |
| 7 | Texte juridique hors fr | conforme | `lang="fr" dir="ltr"` vérifié |
| 8 | Repli d'erreur | low | patch (lot 2-5) |
| 9 | Assertions de test perfectibles | info | faiblesses mineures, non retenues |
| 10-12 | Sortie fr, absence de fuite serveur, documents | conforme | 11 (bandeau documents) signalé au PO → 13.6 |
