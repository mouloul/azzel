-- Décision de l'organisation (06/12/2026) : les épreuves s'appellent par leur
-- distance. « La Grande Boucle » devient « Le 28 km », « La Boucle Moyenne »
-- devient « Le 13 km ». Les slugs (longue, moyenne) ne bougent pas : URL,
-- dossards et classements restent stables.
--
-- La garde couvre tous les libellés semés depuis 0002 (la prod a gardé
-- « La Longue » / « La Moyenne ») : un nom saisi à la main par une autre
-- organisation n'est pas écrasé.

UPDATE epreuve
SET name = 'Le 28 km'
WHERE slug = 'longue'
  AND name IN ('La Longue — 35 km', 'La Longue', 'La Grande Boucle');

UPDATE epreuve
SET name = 'Le 13 km'
WHERE slug = 'moyenne'
  AND name IN ('La Moyenne — 12 km', 'La Moyenne', 'La Boucle Moyenne');
