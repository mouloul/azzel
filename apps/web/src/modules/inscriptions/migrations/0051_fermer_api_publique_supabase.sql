-- Alerte Supabase « rls_disabled_in_public » (01/12/2026) — fermeture de l'API
-- publique (PostgREST) sur le schéma public.
--
-- Sur Supabase, les privilèges par défaut du rôle `postgres` accordent TOUS les
-- droits sur chaque nouvelle table aux rôles `anon` et `authenticated`, ceux que
-- l'API REST endosse avec la clé publique (anon key). Azzel n'utilise pas cette
-- API : l'application se connecte en `azzel_app`, les migrations et l'export en
-- propriétaire. Constat avant correctif :
--   - schema_migrations : sans RLS, lisible / modifiable / vidable via l'API ;
--   - login_code_ip_request (politique ALL USING true) : lisible et effaçable via
--     l'API, ce qui exposait des IP et permettait de contourner la limitation ;
--   - organisation (SELECT USING true) : lisible via l'API.
--
-- Correctif : RLS activé sur schema_migrations (sans FORCE : le runner, propriétaire,
-- n'est pas filtré) et retrait de tous les droits de `anon` / `authenticated` sur le
-- schéma public, y compris pour les objets créés par les migrations à venir.
-- Les rôles n'existent pas en développement local : le bloc est conditionnel.

ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  role_api name;
BEGIN
  FOREACH role_api IN ARRAY ARRAY['anon', 'authenticated']::name[] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_api) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', role_api);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', role_api);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', role_api);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', role_api);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', role_api);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', role_api);
    END IF;
  END LOOP;
END
$$;
