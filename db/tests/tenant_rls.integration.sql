-- RLS integration test. Run as the migration owner after migrations 0001, 0002 and 0005:
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/tests/tenant_rls.integration.sql
-- The transaction is rolled back; all test fixtures are synthetic.
BEGIN;

INSERT INTO tenants (id, slug, name, status) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'rls-test-a', 'Synthetic Tenant A', 'active'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'rls-test-b', 'Synthetic Tenant B', 'active');

INSERT INTO tenant_memberships (id, tenant_id, user_id, status) VALUES
('aaaaaaaa-0001-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'synthetic-user-a', 'active'),
('bbbbbbbb-0001-4bbb-8bbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-b', 'active');

INSERT INTO roles (id, tenant_id, code, name) VALUES
('aaaaaaaa-0002-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'operator', 'Synthetic Operator A'),
('bbbbbbbb-0002-4bbb-8bbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'operator', 'Synthetic Operator B');

INSERT INTO audit_events (tenant_id, actor_user_id, action, object_type, outcome)
VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'synthetic-user-a', 'test.seed', 'test', 'success'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-b', 'test.seed', 'test', 'success');

SET LOCAL ROLE desaku_app;\n\nDO LANGUAGE plpgsql 'DECLARE is_super boolean; is_bypass boolean; BEGIN\n  SELECT rolsuper, rolbypassrls INTO is_super, is_bypass FROM pg_roles WHERE rolname = current_user;\n  IF is_super OR is_bypass THEN RAISE EXCEPTION ''FAIL: runtime role is privileged''; END IF;\nEND';

-- Missing user and tenant contexts must not expose tenant-owned rows.
DO LANGUAGE plpgsql 'DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 0 THEN RAISE EXCEPTION ''FAIL: missing context exposed % memberships'', n; END IF;
  SELECT count(*) INTO n FROM tenants;
  IF n <> 0 THEN RAISE EXCEPTION ''FAIL: missing context exposed % tenants'', n; END IF;
END';

-- Membership discovery is limited to the authenticated user's active memberships.
SELECT set_config('app.user_id', 'synthetic-user-a', true);
DO LANGUAGE plpgsql 'DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 1 THEN RAISE EXCEPTION ''FAIL: user A expected 1 membership, got %'', n; END IF;
  SELECT count(*) INTO n FROM tenants;
  IF n <> 1 THEN RAISE EXCEPTION ''FAIL: user A expected 1 visible tenant, got %'', n; END IF;
  SELECT count(*) INTO n FROM tenants WHERE id = ''bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'';
  IF n <> 0 THEN RAISE EXCEPTION ''FAIL: user A can discover tenant B''; END IF;
END';

SELECT set_config('app.tenant_id', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);

DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 membership, got %', n; END IF;

  SELECT count(*) INTO n FROM roles;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 role, got %', n; END IF;

  SELECT count(*) INTO n FROM audit_events;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 audit event, got %', n; END IF;
END
$$;

-- A cross-tenant write must be rejected by WITH CHECK.
DO $$
BEGIN
  BEGIN
    INSERT INTO audit_events (tenant_id, actor_user_id, action, object_type, outcome)
    VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-a', 'test.cross_tenant', 'test', 'success');
    RAISE EXCEPTION 'FAIL: cross-tenant insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- expected RLS WITH CHECK violation
  END;
END
$$;

-- A row belonging to tenant B must not be visible while tenant A is active.
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships
  WHERE tenant_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: tenant A can see tenant B membership'; END IF;
END
$$;

RESET ROLE;
ROLLBACK;

\echo 'PASS: tenant RLS isolation checks completed (synthetic data rolled back).'
