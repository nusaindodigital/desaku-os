# Database and Supabase Auth

## Architecture boundary

- Supabase Auth owns the `auth` schema, password hashes, identities, refresh tokens and sessions. Never create application-owned tables in `auth`.
- DESAKU OS business data stays in `public`.
- The browser uses only the Supabase publishable key. Never expose a database password, secret API key or service-role key.
- `DATABASE_URL` is a restricted server-side PostgreSQL login for existing domain services. It must not be the Supabase postgres owner or a `BYPASSRLS` role.
- `MIGRATION_DATABASE_URL` is a privileged operator-only connection for reviewed migrations and controlled provisioning.

## Migration order

For a Supabase project, apply the reviewed migration files in order:

1. `0001_platform_tenant_security.sql`
2. `0002_runtime_role_grants.sql`
3. `0005_membership_discovery_rls.sql`
4. `0006_village_core.sql`
5. `0007_territory_hierarchy_integrity.sql`
6. `0008_government_organization_integrity.sql`
7. `0009_document_archive_foundation.sql`
8. `0010_official_assignment_activation_guard.sql`
9. `0011_village_institutions_foundation.sql`
10. `0012_governance_meetings_and_followups.sql`
11. `0013_planning_documentation_foundation.sql`
12. `0014_village_legal_products.sql`
13. `0015_supabase_auth_and_membership_rls.sql`
14. `0016_rls_policy_cleanup_and_performance.sql`
15. `0017_fix_function_search_paths.sql`
16. `0018_tighten_membership_write_rls.sql`

`0003_auth_schema.sql` was the former Better Auth schema and has been retired. Do not apply it to Supabase: Supabase manages the `auth` schema. The app uses `@supabase/ssr` and the Supabase Auth API.

For local development, the plain Docker PostgreSQL container is suitable for domain-schema work but does not include Supabase Auth. Use the Supabase CLI local stack (`supabase start`) or a dedicated Supabase development project when applying Auth migrations and testing login.

## Supabase Auth configuration

Set these variables in the Next.js environment:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_TRUSTED_ORIGINS=http://localhost:3000
```

The URL and publishable key are safe for the browser. Never add a secret key or service-role key to a `NEXT_PUBLIC_` variable.

In Supabase Dashboard, configure Authentication:
- Set the Site URL for the active environment.
- Add exact redirect URLs for local and deployed origins, including `/auth/callback`.
- Disable public signups because account creation is invite/operator controlled.
- Configure production email delivery and verify password-reset messages.
- Require stronger authentication (MFA) for privileged roles before production use.

## Session and route protection

- `src/lib/supabase/client.ts`: browser client.
- `src/lib/supabase/server.ts`: request-scoped server client using Next.js cookies.
- `src/lib/supabase/proxy.ts` and `src/proxy.ts`: refresh session cookies and verify signed claims before protected requests.
- Server pages and route handlers independently call `auth.getUser()` before using identity.
- Password recovery uses PKCE callback exchange and a protected password-update page.
- Login is available; self-service signup is intentionally not exposed.
- Workspace selection stores a tenant UUID in an HttpOnly, SameSite=Strict cookie. The value is untrusted and is revalidated against the user's active membership on every server request.

## RLS verification

A transaction-scoped synthetic two-tenant check was run against the development project using the `authenticated` database role and simulated JWT claims. It verified that the user could see exactly their own membership and only the tenant where that membership is active. This is a focused policy smoke test, not a complete authorization or penetration test. Re-run broader integration tests under the deployed runtime role before production.

## Tenant isolation

The authenticated Supabase user can read only their own membership rows. Tenant, role and permission visibility is granted only when an active membership exists. Browser users cannot create memberships, assign roles, modify audit events or provision tenants.

Existing domain services use transaction-local context only after server-side identity and membership checks:

```sql
BEGIN;
SELECT set_config('app.user_id', '<verified-auth-user-uuid>', true);
SELECT set_config('app.tenant_id', '<verified-tenant-uuid>', true);
-- tenant-scoped domain statements
COMMIT;
```

Never trust a tenant ID, role, permission, approval status or user ID supplied by the browser. The direct PostgreSQL runtime role must be a non-owner member of `desaku_app`, without superuser or `BYPASSRLS` privileges. Use a separate privileged migration credential.

## Controlled workspace provisioning

`apps/web/scripts/provision-workspace.mjs` accepts only an existing Supabase Auth user UUID whose email is confirmed. It creates a tenant in `provisioning` state, attaches the identity as an active member, assigns the starter `workspace_admin` role and writes an audit event in one transaction.

Run with a protected operator environment and a privileged database connection:

```bash
export MIGRATION_DATABASE_URL='postgresql://<operator>:<secret>@<host>:5432/<database>'
pnpm --filter @desaku/web workspace:provision -- --slug hendrosari --name "Pemerintah Desa Hendrosari" --owner-user-id "<confirmed-supabase-auth-user-uuid>"
```

The script does not create credentials or set passwords. Create/invite the user through Supabase Auth first. Never insert password hashes or Auth records manually. The tenant remains in `provisioning` until its profile and activation checks are completed.

## Operational and security gates

Before production resident data:
- Verify the deployed database runtime role is not owner/superuser/`BYPASSRLS`.
- Run two-tenant RLS tests under the actual runtime role and authenticated browser role.
- Test missing tenant context, forged workspace cookies, revoked membership and cross-tenant object IDs.
- Verify Auth email confirmation, password reset, sign-out and session revocation.
- Confirm public signup is disabled and invitation/approval is controlled.
- Verify audit-event access and immutability, backups, restore and incident procedures.
- Use synthetic data only in development and staging.

The application is not security-certified and must not store real resident data until the release gates are proven.
