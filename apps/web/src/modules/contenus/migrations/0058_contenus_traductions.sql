-- Story 13.7 — contenus éditables par langue.
-- contenu_vitrine reste la source française (aucune écriture ici). Une
-- traduction arabe ou anglaise d'un bloc vit dans contenu_vitrine_traduction :
-- une ligne par (organisation, slug, langue), titre ET corps toujours
-- renseignés (une traduction est complète ou absente), avec les bornes du
-- français. Lue par les pages publiques sous /ar et /en ; absente, la page
-- retombe sur le français (lang="fr").
-- RLS et droits : même politique que contenu_vitrine (0014). L'organisation
-- est portée par le GUC app.organisation_id, comme partout.

CREATE TABLE contenu_vitrine_traduction (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES organisation (id),
  slug text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('ar', 'en')),
  titre text NOT NULL CHECK (char_length(titre) BETWEEN 1 AND 120),
  corps text NOT NULL CHECK (char_length(corps) BETWEEN 1 AND 20000),
  -- Précision milliseconde : la version fait l'aller-retour client (ISO) → JS
  -- Date → SQL sans perte, condition du verrou optimiste (voir 0014).
  updated_at timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
  UNIQUE (organisation_id, slug, locale),
  -- Une traduction n'existe que pour un bloc français existant ; si le bloc
  -- français disparaît, ses traductions partent avec lui.
  FOREIGN KEY (organisation_id, slug)
    REFERENCES contenu_vitrine (organisation_id, slug) ON DELETE CASCADE
);

ALTER TABLE contenu_vitrine_traduction ENABLE ROW LEVEL SECURITY;
ALTER TABLE contenu_vitrine_traduction FORCE ROW LEVEL SECURITY;
CREATE POLICY contenu_vitrine_traduction_org_isolation ON contenu_vitrine_traduction FOR ALL
  USING (organisation_id = nullif(current_setting('app.organisation_id', true), '')::uuid)
  WITH CHECK (organisation_id = nullif(current_setting('app.organisation_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON contenu_vitrine_traduction TO azzel_app;
