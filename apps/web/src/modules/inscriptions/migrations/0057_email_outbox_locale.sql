-- Story 13.5.2 — langue figée des e-mails en file.
--
-- email_outbox.locale : langue du compte (account.locale) au moment de la mise en
-- file. Le worker rend le message dans cette langue, même si le coureur change de
-- langue entre-temps. Les lignes déjà présentes (et tout insert sans langue) restent
-- en français. Les clés d'unicité existantes ne changent pas : la langue n'y entre pas.
--
-- Migration nouvelle : aucune migration antérieure n'est éditée (migrateur sans checksum).
-- Numérotée 0057 : main occupe 0051 à 0055 et iam/0056_account_locale est pris.

ALTER TABLE email_outbox
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'fr'
  CHECK (locale IN ('fr', 'ar', 'en'));
