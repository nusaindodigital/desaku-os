# Database foundation

## Local PostgreSQL

Start the development database from the repository root:

```bash
docker compose up -d postgres
```

The container is exposed on host port `5433` to avoid colliding with a developer's local PostgreSQL service on `5432`. The credentials in compose are disposable local-only values; never reuse them outside local development.

## Initial migration

Apply `migrations/0001_platform_tenant_security.sql` with a dedicated migration/owner credential:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/0001_platform_tenant_security.sql
```

Do not run application queries using the migration owner. Before any application data is added, create a separate runtime role with only required table/sequence privileges and without superuser, table ownership or `BYPASSRLS`.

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
