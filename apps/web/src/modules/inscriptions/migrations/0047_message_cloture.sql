-- Message annonçant la clôture des inscriptions.
--
-- La date réelle (registration_closes_at) reste en base : elle pilote la
-- fermeture. Mais elle n'est pas toujours arrêtée, donc ce que le public lit
-- avant la clôture est un texte libre saisi par l'organisation depuis
-- l'administration. Vide = aucune mention affichée (pas de repli sur la date).
-- Ce n'est pas un réglage numérique : il reste hors du journal des réglages.

ALTER TABLE edition
  ADD COLUMN IF NOT EXISTS message_cloture text;

ALTER TABLE edition
  DROP CONSTRAINT IF EXISTS edition_message_cloture_longueur;

ALTER TABLE edition
  ADD CONSTRAINT edition_message_cloture_longueur
  CHECK (message_cloture IS NULL OR char_length(message_cloture) <= 160);
