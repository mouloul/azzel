# Cadrage 13.5 (éclaireur, 2026-12-02) — résumé fidèle

## E-mails coureurs
- `apps/web/src/modules/notifications/email-contents.ts`
  - Types (l.8-18) : `inscription_recue`, `dossier_valide`, `dossier_refuse`, `rappel_j7`, `rappel_preuve`, `inscription_expiree`. `invitation_volontaire` est hors périmètre.
  - `contenuNotification` (l.166) : texte français en dur ; boutons l.193, 226, 337, 379.
  - `buildNotificationEmail(type, payload, options)` (l.384) passe par `rendreEmail`.
  - Dates en dur : `formaterEcheanceAlger` (l.131), `formaterDateCourseFr` (l.153).
  - Liens : `ESPACE_COUREUR_PATH`, `readEspaceCoureurUrl`, `readConnexionUrl`, `readRunnersAppUrl` (l.71-87).
- Code de connexion : `apps/web/src/modules/iam/email.ts`
  - `LOGIN_CODE_EMAIL_SUBJECT`, `buildLoginCodeEmailText`, `contenuCodeConnexion`, `buildLoginCodeEmailHtml`, `sendLoginCodeEmail(email, code)` (l.16-43, 85).
  - Envoi SMTP direct, sans passer par la file.
  - `modules/iam/service.ts:79-117` : `requestLoginCode` appelle `sendCode(email, code)`. `context.langue` est lu mais ignoré. `SendCodeFn` est l.54.
- Gabarit commun : `apps/web/src/lib/email-gabarit.ts`
  - `ContenuEmail` (l.41), `rendreEmailTexte` (l.103), blocs HTML (l.168-200), `rendreEmailHtml` (l.224, `<html lang="fr">` en dur, pas de `dir`), `rendreEmail` (l.264).
  - Police Barlow, latine (l.217-222).

## File d'envoi
- Table `email_outbox` (`modules/inscriptions/migrations/0007_email_outbox.sql`, plus `claimed_at` en 0013). Elle stocke le type et le payload : le rendu se fait au worker (`worker.ts:52-63`, `contentFor`). Aucune colonne de langue.
- Sites d'INSERT :
  - `outbox-store.ts` : `insertOutboxEmail` (l.97-110), `insertRappelJ7` (l.240-255, `ON CONFLICT` sur `payload->>'dateCourse'`), SELECT l.136, `OutboxRow` l.35, `InsertOutboxInput` l.49 ;
  - SQL direct dans `modules/inscriptions/store.ts:985` (`inscription_expiree`, `UPDATE … FROM account a`) et `:1046` (`rappel_preuve`, `JOIN account a`).
- Lecture du compte :
  - `inscription_recue` : `store.ts:1562` (`SELECT email FROM account`), puis `:1572` ;
  - décisions : `store.ts:1989` et `:2120` ;
  - rappel J-7 : `rappel-j7.ts:166`, via `listCoureurs` (jointure `account`).

## Tests sensibles
- `modules/notifications/notifications.test.ts` : objets, corps, `espaceCoureurUrl` l.55, 72, 99, 117, 121-133, 428.
- `outbox.integration.test.ts` : sonde Mailpit l.47-88.
- `rappel-j7.test.ts`, `lib/email-gabarit.test.ts`, `missions.integration.test.ts` (`invitation_volontaire`), `iam.integration.test.ts`.
- Les tests de `iam/email` et de `service` n'ont pas été lus.

## Mailpit
- `scripts/dev-mail.sh` démarre seulement Mailpit (SMTP 2525, interface 8026). Aucun script de prévisualisation.
- `notifications/send-cli.ts` et `j7-cli.ts` vident la file d'envoi. `sendEmail` est dans `iam/email.ts:53`.
