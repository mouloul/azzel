-- Numéro d'assistance réglable par l'organisation.
--
-- Jusqu'ici ce numéro n'existait que dans l'environnement du déploiement : le
-- changer imposait un redéploiement, en pleine préparation de l'épreuve. Il
-- est désormais saisi depuis l'administration. Vide = on retombe sur la
-- variable d'environnement, puis sur le numéro par défaut (repli côté code).
-- Ce n'est pas un réglage numérique : il reste hors du journal des réglages.

ALTER TABLE edition
  ADD COLUMN IF NOT EXISTS telephone_assistance text;

ALTER TABLE edition
  DROP CONSTRAINT IF EXISTS edition_telephone_assistance_longueur;

ALTER TABLE edition
  ADD CONSTRAINT edition_telephone_assistance_longueur
  CHECK (telephone_assistance IS NULL OR char_length(telephone_assistance) <= 32);
