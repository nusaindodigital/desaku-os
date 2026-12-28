-- Pin search_path on trigger functions to trusted schemas.
BEGIN;
ALTER FUNCTION public.enforce_territory_hierarchy() SET search_path = pg_catalog, public;
ALTER FUNCTION public.enforce_government_unit_hierarchy() SET search_path = pg_catalog, public;
ALTER FUNCTION public.prevent_overlapping_active_official_assignments() SET search_path = pg_catalog, public;
COMMIT;
