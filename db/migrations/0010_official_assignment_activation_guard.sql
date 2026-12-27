-- Enforce minimum integrity for active office-holder records.
BEGIN;
ALTER TABLE official_assignments
  ADD CONSTRAINT official_assignments_active_holder_required
  CHECK (status <> 'active' OR (holder_display_name IS NOT NULL AND length(trim(holder_display_name)) >= 2));
COMMIT;
