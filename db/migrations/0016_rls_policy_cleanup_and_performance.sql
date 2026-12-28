-- Consolidate legacy transaction-context policies with Supabase Auth RLS.
-- Keep direct domain services restricted to their verified transaction context.
BEGIN;
DROP POLICY IF EXISTS tenant_memberships_self_discovery ON public.tenant_memberships;
DROP POLICY IF EXISTS tenants_visible_to_active_member ON public.tenants;
DROP POLICY IF EXISTS tenant_memberships_runtime_tenant_scope ON public.tenant_memberships;
CREATE POLICY tenant_memberships_runtime_scope ON public.tenant_memberships
  FOR ALL TO desaku_app
  USING (
    tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid)
    OR user_id = (SELECT NULLIF(current_setting('app.user_id', true), ''))
  )
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
DROP POLICY IF EXISTS tenants_runtime_user_scope ON public.tenants;
CREATE POLICY tenants_runtime_user_scope ON public.tenants
  FOR SELECT TO desaku_app
  USING (EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = tenants.id
      AND m.user_id = (SELECT NULLIF(current_setting('app.user_id', true), ''))
      AND m.status = 'active'
  ));
DROP POLICY IF EXISTS roles_runtime_tenant_scope ON public.roles;
CREATE POLICY roles_runtime_tenant_scope ON public.roles FOR ALL TO desaku_app
  USING (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid))
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
DROP POLICY IF EXISTS role_permissions_runtime_tenant_scope ON public.role_permissions;
CREATE POLICY role_permissions_runtime_tenant_scope ON public.role_permissions FOR ALL TO desaku_app
  USING (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid))
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
DROP POLICY IF EXISTS membership_roles_runtime_tenant_scope ON public.membership_roles;
CREATE POLICY membership_roles_runtime_tenant_scope ON public.membership_roles FOR ALL TO desaku_app
  USING (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid))
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
DROP POLICY IF EXISTS audit_events_runtime_tenant_scope ON public.audit_events;
CREATE POLICY audit_events_runtime_tenant_scope ON public.audit_events FOR ALL TO desaku_app
  USING (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid))
  WITH CHECK (tenant_id = (SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid));
COMMIT;
