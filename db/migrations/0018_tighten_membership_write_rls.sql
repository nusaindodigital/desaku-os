-- Keep self-membership discovery read-only for the runtime role.
-- Membership writes require a verified transaction-local active tenant context.
BEGIN;
DROP POLICY IF EXISTS tenant_memberships_runtime_scope ON public.tenant_memberships;
CREATE POLICY tenant_memberships_runtime_read_scope ON public.tenant_memberships
  FOR SELECT TO desaku_app
  USING (
    tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid)
    OR user_id = (SELECT NULLIF(current_setting('app.user_id', true), ''))
  );
CREATE POLICY tenant_memberships_runtime_insert_scope ON public.tenant_memberships
  FOR INSERT TO desaku_app
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
CREATE POLICY tenant_memberships_runtime_update_scope ON public.tenant_memberships
  FOR UPDATE TO desaku_app
  USING (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid))
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
COMMIT;
