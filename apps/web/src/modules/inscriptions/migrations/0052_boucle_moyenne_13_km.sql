-- La Boucle Moyenne s'aligne sur son relevé GPX : distance_km passe de 12,0 à 13,0.
--
-- Décision du PO (2026-11-05, migration 0040) : les chiffres publiés suivent le
-- relevé GPX. La longue est passée de 35,0 à 28,0 à ce moment-là ; la moyenne
-- est restée à 12,0 parce que son tracé court n'était pas défini — parcours.json
-- ne portait alors qu'une duplication provisoire du relevé de la longue.
--
-- Depuis le 15/11/2026 la moyenne a son PROPRE relevé (parcours.json,
-- epreuves.moyenne.distanceM = 13 010,5 m) et la mention « tracé provisoire »
-- a été retirée : la vitrine annonce 13 km. Mais le formulaire d'inscription et
-- l'e-dossard lisent la COLONNE distance_km, jamais le relevé
-- (modules/inscriptions/store.ts → service.ts) : un coureur lisait 13 km sur la
-- vitrine puis 12 km au moment de choisir son épreuve, et la propriété
-- distanceKm de l'événement « inscription-envoyee » remontait 12 dans Umami.
--
-- Mise à jour conditionnée à la valeur ET au libellé semés : une épreuve
-- ajustée à la main par l'organisation n'est pas écrasée (même garde que 0040
-- et 0046).

UPDATE epreuve
SET distance_km = 13.0
WHERE slug = 'moyenne'
  AND distance_km = 12.0
  AND name = 'La Boucle Moyenne';
