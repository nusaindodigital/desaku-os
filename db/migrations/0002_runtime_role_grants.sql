-- Create a non-owner runtime group and grant only required tenant-scoped access.
-- Apply after 0001 with the migration owner. The role has no LOGIN and no BYPASSRLS.
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'desaku_app') THEN
    CREATE ROLE desaku_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
  END IF;
END
$$;

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO desaku_app;

-- Deliberately do not grant broad tenant-directory reads. A future tenant
-- selector must resolve memberships through a narrowly scoped server-side flow.
GRANT SELECT, INSERT, UPDATE ON tenant_memberships TO desaku_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON roles TO desaku_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON role_permissions TO desaku_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON membership_roles TO desaku_app;
GRANT SELECT, INSERT ON audit_events TO desaku_app;

-- Application sessions must be explicitly granted membership in desaku_app by
-- the deployment operator. Do not grant this group to browser/client identities.
-- The migration role can assume it in local integration tests.
GRANT desaku_app TO CURRENT_USER;

COMMIT;
