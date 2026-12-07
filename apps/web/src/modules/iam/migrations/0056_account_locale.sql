-- Story 13.4.1 — langue du compte.
--
-- account.locale : langue de la page où le compte a été créé (puis celle de
-- l'inscription, si elle est soumise dans une autre langue). Elle servira aux
-- e-mails (story 13.5). Les comptes existants et les clients natifs, qui
-- n'envoient aucune langue, restent en français.
--
-- Migration nouvelle : aucune migration antérieure n'est éditée (migrateur sans checksum).
-- Numérotée 0052 sur la branche jusqu'au 07/12/2026, puis 0056 (main occupe 0051 à 0055) :
-- IF NOT EXISTS laisse passer les bases locales qui l'ont déjà appliquée sous l'ancien nom.

ALTER TABLE account
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'fr'
  CHECK (locale IN ('fr', 'ar', 'en'));
