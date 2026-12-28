-- Supabase Auth integration and tenant-membership RLS.
-- Supabase owns the auth schema. Never create Better Auth tables in auth.
BEGIN;

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS user_profiles_select_self ON public.user_profiles;
CREATE POLICY user_profiles_select_self ON public.user_profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS user_profiles_update_self ON public.user_profiles;
CREATE POLICY user_profiles_update_self ON public.user_profiles
  FOR UPDATE TO authenticated USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));
GRANT SELECT (id,full_name,created_at,updated_at) ON public.user_profiles TO authenticated;
GRANT UPDATE (full_name,updated_at) ON public.user_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created_desaku ON auth.users;
CREATE TRIGGER on_auth_user_created_desaku
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenants_select_active_members ON public.tenants;
CREATE POLICY tenants_select_active_members ON public.tenants
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = tenants.id AND m.user_id = (SELECT auth.uid())::text AND m.status = 'active'
  ));

DROP POLICY IF EXISTS tenant_memberships_isolation ON public.tenant_memberships;
DROP POLICY IF EXISTS tenant_memberships_select_self ON public.tenant_memberships;
CREATE POLICY tenant_memberships_select_self ON public.tenant_memberships
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid())::text);
DROP POLICY IF EXISTS tenant_memberships_runtime_tenant_scope ON public.tenant_memberships;
CREATE POLICY tenant_memberships_runtime_tenant_scope ON public.tenant_memberships
  FOR ALL TO desaku_app
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS roles_isolation ON public.roles;
DROP POLICY IF EXISTS roles_select_active_members ON public.roles;
CREATE POLICY roles_select_active_members ON public.roles
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = roles.tenant_id AND m.user_id = (SELECT auth.uid())::text AND m.status = 'active'
  ));
DROP POLICY IF EXISTS roles_runtime_tenant_scope ON public.roles;
CREATE POLICY roles_runtime_tenant_scope ON public.roles
  FOR ALL TO desaku_app
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS permissions_read_authenticated ON public.permissions;
CREATE POLICY permissions_read_authenticated ON public.permissions FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS permissions_read_runtime ON public.permissions;
CREATE POLICY permissions_read_runtime ON public.permissions FOR SELECT TO desaku_app USING (true);

DROP POLICY IF EXISTS role_permissions_isolation ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_select_active_members ON public.role_permissions;
CREATE POLICY role_permissions_select_active_members ON public.role_permissions
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = role_permissions.tenant_id AND m.user_id = (SELECT auth.uid())::text AND m.status = 'active'
  ));
DROP POLICY IF EXISTS role_permissions_runtime_tenant_scope ON public.role_permissions;
CREATE POLICY role_permissions_runtime_tenant_scope ON public.role_permissions
  FOR ALL TO desaku_app
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS membership_roles_isolation ON public.membership_roles;
DROP POLICY IF EXISTS membership_roles_select_active_members ON public.membership_roles;
CREATE POLICY membership_roles_select_active_members ON public.membership_roles
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = membership_roles.tenant_id AND m.user_id = (SELECT auth.uid())::text AND m.status = 'active'
  ));
DROP POLICY IF EXISTS membership_roles_runtime_tenant_scope ON public.membership_roles;
CREATE POLICY membership_roles_runtime_tenant_scope ON public.membership_roles
  FOR ALL TO desaku_app
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS audit_events_isolation ON public.audit_events;
DROP POLICY IF EXISTS audit_events_runtime_tenant_scope ON public.audit_events;
CREATE POLICY audit_events_runtime_tenant_scope ON public.audit_events
  FOR ALL TO desaku_app
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.tenants, public.tenant_memberships, public.roles,
  public.permissions, public.role_permissions, public.membership_roles TO authenticated;

COMMIT;
