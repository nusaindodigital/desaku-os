# Database foundation

## Local PostgreSQL

Start the development database from the repository root:

```bash
docker compose up -d postgres
```

The container is exposed on host port `5433` to avoid colliding with a developer's local PostgreSQL service on `5432`. The credentials in compose are disposable local-only values; never reuse them outside local development.

## Initial migration

Apply migrations 0001 and 0002 with a dedicated migration/owner credential (the local Compose bootstrap user is privileged and for development only):

```bash
psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/0001_platform_tenant_security.sql\npsql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/0002_runtime_role_grants.sql
```

Do not run application queries using the migration owner. The migration owner needs narrowly controlled migration privileges (including the ability to administer RLS-protected schema changes). The application runtime must use a separate login that is a member of the non-login `desaku_app` group and is not a superuser, table owner or `BYPASSRLS` role.\n\nCreate a local runtime login with a unique local-only password after migrations 0001 and 0002:\n\n```bash\npsql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -v runtime_password="$DESAKU_LOCAL_RUNTIME_PASSWORD" -f db/local/create-runtime-login.sql\n```\n\nSet `DATABASE_URL` to this restricted runtime login. Never point the web application at `MIGRATION_DATABASE_URL`.

## Tenant context contract

After the server has authenticated a user and verified an active membership, set the tenant context inside the same database transaction as the tenant-scoped query:

```sql
BEGIN;
SELECT set_config('app.tenant_id', '<verified-tenant-uuid>', true);
-- tenant-scoped statements only
COMMIT;
```

The third argument to `set_config` makes the setting transaction-local. Never accept the tenant UUID as proof of membership from a browser request. Do not use session-wide `SET` with a pooled connection.

## Security gates still outstanding

- Runtime role and explicit GRANT/REVOKE policy (migration 0002 adds the non-owner role; the global tenant directory is intentionally not readable by it).
- Automated two-tenant tests executed as the actual runtime role (`db/tests/tenant_rls.integration.sql` uses synthetic fixtures and rolls back).
- Tests for absent/invalid tenant context, cross-tenant foreign keys and writes.
- Review of tenant provisioning and membership bootstrap, including the no-tenant-context path.
- Migration rollback and restore rehearsal.
- Audit immutability and sensitive-field minimization review.

No resident records are seeded by this migration.


## Membership discovery and active workspace

Apply `migrations/0005_membership_discovery_rls.sql` after the auth schema migration. It permits a user-context query to discover only their own active memberships; the tenant directory remains hidden from the runtime role except for tenants with an active membership matching the transaction-local `app.user_id`.

The web server sets `app.user_id` only from a validated Better Auth session. The browser cannot choose that value. Active workspace selection is stored in a signed, HttpOnly, SameSite=Strict cookie, and every server-side resolution rechecks the user's active membership. The cookie is a selector, not an authorization grant.

Before production:
- Add automated tests for forged/expired active-workspace cookies and revoked memberships.
- Add CSRF and origin tests for workspace selection.
- Verify policies and grants under the actual restricted runtime login.
- Ensure the application and Better Auth connection pools use the restricted runtime login, never the migration owner.


## Migration order

Apply reviewed migrations in this order:

1. `0001_platform_tenant_security.sql`
2. `0002_runtime_role_grants.sql`
3. Create the local runtime login with `db/local/create-runtime-login.sql`.
4. `0003_auth_schema.sql`
5. `0005_membership_discovery_rls.sql`

The runtime login is used by both Better Auth and the application. The connection pool sets `search_path=auth,public`; Better Auth stores identity/session data in `auth`, while DESAKU OS business tables remain in `public`.

## Authentication schema verification

After installing dependencies, run:

```bash
pnpm --filter @desaku/web auth:check
```

The SQL in migration 0003 is an initial hand-authored schema based on Better Auth's documented core tables. The CLI schema check is mandatory; reconcile any difference by creating a new forward-only migration. Do not edit an already-applied migration in a deployed database.
