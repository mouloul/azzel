# AGENTS.md — Conventions projet Azzel

## Recette par épopée (règle applicable à TOUTES les épopées)

À la **clôture de chaque épopée** (dernière story `done`), produire un document de scénarios de recette :

- **Emplacement :** `_bmad-output/implementation-artifacts/scenarios-recette-epic-<N>.md`
- **Contenu :** un module par story — préconditions, étapes numérotées concrètes (navigateur, Mailpit, psql selon le cas), résultat attendu par étape, cases à cocher, tableau de synthèse final (module × statut × observations). Rédigé pour un testeur humain : aucune connaissance du code requise.
- **Prérequis d'environnement en tête de document** (commandes exactes : dev-db.sh, dev-mail.sh, db:migrate, variables d'env).
- **Statut :** le document est livré avec le commit de clôture de l'épopée et référencé dans le rapport de session.
- Référence : `scenarios-recette-epic-1.md` (épopée 1) sert de gabarit.

Cette règle s'applique aussi aux épopées à venir (2 vitrine, 3 volontaires, 4 chrono, 5 PC, 6 app coureurs, 7 extérieur).

## Délégation aux sous-agents (`.claude/agents/`)

La session principale orchestre : elle parle à l'utilisateur, décide, relit et committe. Le travail verbeux part chez des sous-agents à contexte vide, qui rendent un rapport court au format fixe.

| Situation | Qui |
|---|---|
| Modification de moins de ~20 lignes dans des fichiers déjà lus | la session, directement |
| Plus de 3 fichiers inconnus à lire pour cadrer une tâche | `eclaireur` (lecture seule) |
| Question de documentation externe demandant plusieurs pages | `chercheur` |
| Modification cadrée de plus de ~20 lignes ou multi-fichiers | `implementeur` |
| Relecture d'un changement risqué (RLS, chrono, hors-ligne, paiement, migration) | `relecteur` |

- **Pas d'imbrication :** aucun sous-agent n'a l'outil `Agent` ; tout passe par la session.
- **Reprendre plutôt que relancer :** une correction repart chez le même `implementeur` (SendMessage avec son nom ou son ID), qui garde son contexte.
- **Deux tours de correction au maximum**, puis la question remonte à l'utilisateur.
- **Relecture par la session :** avant d'accepter un rapport, la session lit le diff réel, ouvre au moins deux des chemins cités et rejoue `pnpm typecheck` et les tests concernés.
- **Brief court :** la consigne passée à un sous-agent tient en quelques lignes (objectif, périmètre, validation) ; on joint le rapport de l'éclaireur plutôt que de le résumer.
