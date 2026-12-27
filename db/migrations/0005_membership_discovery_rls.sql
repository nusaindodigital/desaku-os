-- Allow an authenticated user to discover only their own active memberships.
-- app.user_id is set only by trusted server code after Better Auth session validation.
BEGIN;

CREATE POLICY tenant_memberships_self_discovery
ON tenant_memberships
FOR SELECT
USING (
  user_id = NULLIF(current_setting('app.user_id', true), '')
  AND status = 'active'
);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;

CREATE POLICY tenants_visible_to_active_member
ON tenants
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM tenant_memberships AS membership
    WHERE membership.tenant_id = tenants.id
      AND membership.user_id = NULLIF(current_setting('app.user_id', true), '')
      AND membership.status = 'active'
  )
);

GRANT SELECT ON tenants TO desaku_app;

COMMIT;
