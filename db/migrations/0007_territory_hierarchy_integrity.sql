-- Enforce the village territory tree at the database boundary.
-- A village is the only root; dusun -> village, RW -> dusun, RT -> RW.
BEGIN;

CREATE UNIQUE INDEX territories_one_village_root_per_tenant_idx
  ON territories (tenant_id)
  WHERE territory_type = 'village';

CREATE OR REPLACE FUNCTION enforce_territory_hierarchy()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  expected_parent_type text;
  actual_parent_type text;
BEGIN
  IF NEW.territory_type = 'village' THEN
    IF NEW.parent_id IS NOT NULL THEN
      RAISE EXCEPTION 'Village territory must be a root'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  expected_parent_type := CASE NEW.territory_type
    WHEN 'dusun' THEN 'village'
    WHEN 'rw' THEN 'dusun'
    WHEN 'rt' THEN 'rw'
  END;

  SELECT territory_type INTO actual_parent_type
  FROM territories
  WHERE tenant_id = NEW.tenant_id AND id = NEW.parent_id;

  IF actual_parent_type IS DISTINCT FROM expected_parent_type THEN
    RAISE EXCEPTION 'Invalid parent type for territory %: expected %, got %',
      NEW.territory_type, expected_parent_type, COALESCE(actual_parent_type, 'missing')
      USING ERRCODE = 'check_violation';
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.id = NEW.parent_id THEN
    RAISE EXCEPTION 'Territory cannot be its own parent'
      USING ERRCODE = 'check_violation';
  END IF;

  IF EXISTS (
    WITH RECURSIVE ancestors(id, parent_id) AS (
      SELECT id, parent_id
      FROM territories
      WHERE tenant_id = NEW.tenant_id AND id = NEW.parent_id
      UNION ALL
      SELECT parent.id, parent.parent_id
      FROM territories AS parent
      JOIN ancestors AS child ON parent.id = child.parent_id
      WHERE parent.tenant_id = NEW.tenant_id
    )
    SELECT 1 FROM ancestors WHERE id = NEW.id
  ) THEN
    RAISE EXCEPTION 'Territory hierarchy cycle detected'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END
$function$;

CREATE TRIGGER territories_enforce_hierarchy
BEFORE INSERT OR UPDATE OF tenant_id, parent_id, territory_type
ON territories
FOR EACH ROW
EXECUTE FUNCTION enforce_territory_hierarchy();

COMMIT;
