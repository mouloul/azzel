-- Story 13.4.1 — langue du compte.
--
-- account.locale : langue de la page où le compte a été créé (puis celle de
-- l'inscription, si elle est soumise dans une autre langue). Elle servira aux
-- e-mails (story 13.5). Les comptes existants et les clients natifs, qui
-- n'envoient aucune langue, restent en français.
--
-- Migration nouvelle : aucune migration antérieure n'est éditée (migrateur sans checksum).

ALTER TABLE account
  ADD COLUMN locale text NOT NULL DEFAULT 'fr'
  CHECK (locale IN ('fr', 'ar', 'en'));
