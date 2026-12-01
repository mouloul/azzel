-- Décharge de santé et acceptation des risques, 2e édition (2027), fournie par
-- le comité d'organisation. Remplace le texte provisoire v1 posé par
-- 0003_documents.sql. La version passe à v2 : les acceptations déjà
-- enregistrées gardent la trace de la version acceptée, aucune ré-acceptation
-- n'est forcée.

UPDATE document
SET
  version = 'v2',
  content = $doc$DÉCHARGE DE SANTÉ ET ACCEPTATION DES RISQUES
TRAIL AÏT AÏSSI – 2ᵉ ÉDITION 2027

Date : Vendredi 26 mars 2027
Lieu : AÏT AÏSSI, YAKOUREN

Dans le cadre de ma participation au Trail Aït Aïssi, je reconnais et accepte les conditions suivantes :

1. Je certifie être physiquement apte à participer à une épreuve de trail en milieu naturel et sur un parcours présentant des difficultés techniques et physiques.

2. Je ne présente, à ma connaissance, aucune contre-indication médicale à la pratique de la course à pied en compétition.

3. Je reconnais être conscient(e) des risques liés à cette discipline, notamment les chutes, blessures, fatigue, déshydratation et conditions météorologiques.

4. Je suis informé(e) qu'il est fortement recommandé de ne pas participer à cette épreuve en étant à jeun. Compte tenu de l'effort physique intense et prolongé, il est conseillé de prendre un repas adapté avant la course et de veiller à une bonne hydratation afin de limiter les risques pour ma santé.

5. Je m'engage à respecter le règlement de la course, les consignes de sécurité et les instructions des organisateurs et des équipes de secours.

6. Je m'engage à signaler aux organisateurs tout problème de santé ou toute difficulté susceptible de compromettre ma sécurité pendant l'épreuve.

7. Je reconnais participer volontairement à cette compétition et avoir pris connaissance des risques inhérents à la pratique du trail.

ACCEPTATION OBLIGATOIRE

En cochant la case prévue à cet effet sur le formulaire d'inscription, je confirme avoir lu, compris et accepté la présente décharge.$doc$,
  updated_at = now()
WHERE slug = 'decharge'
  AND organisation_id IN (SELECT id FROM organisation WHERE slug = 'ait-aissi');
