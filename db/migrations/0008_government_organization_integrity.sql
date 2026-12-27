-- Government organization integrity: tenant-local hierarchy and non-overlapping active office terms.
-- Deliberately does not prescribe a statutory village organizational chart.
BEGIN;

CREATE UNIQUE INDEX government_units_one_root_per_tenant_idx
  ON government_units (tenant_id)
  WHERE unit_type = 'village_government';

CREATE OR REPLACE FUNCTION enforce_government_unit_hierarchy()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
DECLARE
  parent_active boolean;
  parent_type text;
BEGIN
  IF NEW.unit_type = 'village_government' THEN
    IF NEW.parent_unit_id IS NOT NULL THEN
      RAISE EXCEPTION 'Village government unit must be a root'
        USING ERRCODE = 'check_violation';
    END IF;
  ELSE
    IF NEW.parent_unit_id IS NULL THEN
      RAISE EXCEPTION 'Non-root government unit requires a parent'
        USING ERRCODE = 'check_violation';
    END IF;
    SELECT is_active, unit_type INTO parent_active, parent_type
    FROM government_units
    WHERE tenant_id = NEW.tenant_id AND id = NEW.parent_unit_id;
    IF parent_type IS NULL OR parent_active IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Government unit parent must exist and be active'
        USING ERRCODE = 'check_violation';
    END IF;
    IF parent_type = 'institution' THEN
      RAISE EXCEPTION 'Institution cannot contain child government units'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.id = NEW.parent_unit_id THEN
    RAISE EXCEPTION 'Government unit cannot be its own parent'
      USING ERRCODE = 'check_violation';
  END IF;

  IF EXISTS (
    WITH RECURSIVE ancestors(id, parent_unit_id) AS (
      SELECT id, parent_unit_id
      FROM government_units
      WHERE tenant_id = NEW.tenant_id AND id = NEW.parent_unit_id
      UNION ALL
      SELECT parent.id, parent.parent_unit_id
      FROM government_units parent
      JOIN ancestors child ON parent.id = child.parent_unit_id
      WHERE parent.tenant_id = NEW.tenant_id
    )
    SELECT 1 FROM ancestors WHERE id = NEW.id
  ) THEN
    RAISE EXCEPTION 'Government unit hierarchy cycle detected'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END
$function$;

CREATE TRIGGER government_units_enforce_hierarchy
BEFORE INSERT OR UPDATE OF tenant_id, parent_unit_id, unit_type
ON government_units
FOR EACH ROW EXECUTE FUNCTION enforce_government_unit_hierarchy();

CREATE OR REPLACE FUNCTION prevent_overlapping_active_official_assignments()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.status = 'active' THEN
    PERFORM pg_advisory_xact_lock(
      hashtextextended(NEW.tenant_id::text || ':' || NEW.government_unit_id::text || ':' || NEW.office_code, 0)
    );
    IF EXISTS (
      SELECT 1
      FROM official_assignments existing
      WHERE existing.tenant_id = NEW.tenant_id
        AND existing.government_unit_id = NEW.government_unit_id
        AND existing.office_code = NEW.office_code
        AND existing.status = 'active'
        AND existing.id IS DISTINCT FROM NEW.id
        AND daterange(existing.valid_from, CASE WHEN existing.valid_to IS NULL THEN NULL ELSE existing.valid_to + 1 END, '[)')
            && daterange(NEW.valid_from, CASE WHEN NEW.valid_to IS NULL THEN NULL ELSE NEW.valid_to + 1 END, '[)')
    ) THEN
      RAISE EXCEPTION 'Active assignment date range overlaps another holder for this office'
        USING ERRCODE = 'exclusion_violation';
    END IF;
  END IF;
  RETURN NEW;
END
$function$;

CREATE TRIGGER official_assignments_prevent_overlap
BEFORE INSERT OR UPDATE OF tenant_id, government_unit_id, office_code, valid_from, valid_to, status
ON official_assignments
FOR EACH ROW EXECUTE FUNCTION prevent_overlapping_active_official_assignments();

COMMIT;
