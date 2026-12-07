-- Les contenus éditoriaux des parcours suivent les nouveaux noms d'épreuves
-- (« Le 28 km », « Le 13 km »). Un titre retouché depuis /admin/contenus
-- n'est pas écrasé.

UPDATE contenu_vitrine
SET titre = 'Le 28 km'
WHERE slug = 'parcours-longue' AND titre IN ('Trail long', 'La Grande Boucle');

UPDATE contenu_vitrine
SET titre = 'Le 13 km'
WHERE slug = 'parcours-moyenne' AND titre IN ('Trail moyen', 'La Boucle Moyenne');
