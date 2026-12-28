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
6. `0006_village_core.sql`
7. `0007_territory_hierarchy_integrity.sql`
8. `0008_government_organization_integrity.sql`
9. `0009_document_archive_foundation.sql`
10. `0010_official_assignment_activation_guard.sql`
11. `0011_village_institutions_foundation.sql`
12. `0012_governance_meetings_and_followups.sql`
13. `0013_planning_documentation_foundation.sql`
14. `0014_village_legal_products.sql`

The runtime login is used by both Better Auth and the application. The connection pool sets `search_path=auth,public`; Better Auth stores identity/session data in `auth`, while DESAKU OS business tables remain in `public`.

## Authentication schema verification

After installing dependencies, run:

```bash
pnpm --filter @desaku/web auth:check
```

The SQL in migration 0003 is an initial hand-authored schema based on Better Auth's documented core tables. The CLI schema check is mandatory; reconcile any difference by creating a new forward-only migration. Do not edit an already-applied migration in a deployed database.


## Controlled first workspace provisioning

The operator bootstrap utility is in `apps/web/scripts/provision-workspace.mjs`. It does not create passwords or identities. It accepts only an existing Better Auth user whose email is verified, creates a tenant in `provisioning` state, attaches that user as an active member, seeds a starter role/permission catalogue, assigns only the `workspace_admin` role, and writes an audit event in one transaction.

Run it from the repository root after migrations 0001, 0002, 0003 and 0005 have been applied:

```bash
export MIGRATION_DATABASE_URL='postgresql://<operator>:<secret>@<host>:5432/<database>'
pnpm --filter @desaku/web workspace:provision -- --slug hendrosari --name "Pemerintah Desa Hendrosari" --owner-user-id "<verified-better-auth-user-id>"
```

Use a secret manager or a protected shell environment for the connection string; never commit it, paste it into chat, or use the runtime `DATABASE_URL`. The script is intentionally operator-run and is not exposed through an HTTP route. It is safe to retry only after checking whether the slug already exists; duplicate slugs abort without mutation.

The created workspace remains `provisioning` and is not shown in the normal active-workspace picker until a separate village-profile onboarding/activation workflow is implemented and reviewed. The bootstrap role is a workspace administration role, not a legal village office appointment and does not grant authority to approve or sign official documents. Role grants are starter defaults requiring review against the village's approved organizational structure and separation-of-duties rules.

This utility is not yet a production identity-provisioning flow. The first verified Better Auth identity must be created through a separately reviewed operator procedure using Better Auth-supported APIs; never insert password hashes or account rows by hand.

## Village core schema (migration 0006)

Migration `0006_village_core.sql` adds tenant-scoped foundations for:
- `village_profiles`: verified official identity and contact/profile data; status starts at draft.
- `territories`: village, dusun, RW and RT hierarchy with tenant-safe parent references.
- `government_units`: organizational units and their hierarchy.
- `official_assignments`: effective-dated office/position assignments; a workspace admin role is not treated as a legal appointment.

All four tables enforce RLS and grant runtime access only through `desaku_app`. CI seeds synthetic records for two tenants and tests absent-context isolation, tenant-local reads and cross-tenant insert rejection. These tests do not establish the legal correctness of a village's real organizational chart or office-holder data.

Do not populate official codes, boundaries, office holders or legal-document references from guesses. The onboarding workflow must collect evidence and preserve source/provenance before a profile can be marked verified or active.


## Territory hierarchy integrity (migration 0007)

Migration `0007_territory_hierarchy_integrity.sql` enforces the territory parent chain in PostgreSQL, not only in the UI: a village is a root, dusun belongs to a village, RW belongs to a dusun, and RT belongs to an RW. It also limits each tenant to one village root and rejects parent-type violations and hierarchy cycles. The trigger executes with the caller's database privileges and does not bypass RLS.

The constraint is structural; it does not validate official boundary codes or prove that the entered territory names match government records.


## Government organization integrity (migration 0008)

Migration `0008_government_organization_integrity.sql` adds database-enforced safeguards for the organization module:
- One root `village_government` unit per tenant; non-root units require an active parent.
- Organization parent cycles are rejected. Institutions cannot contain child units.
- Active assignments for the same office code within the same unit cannot have overlapping effective dates, including concurrent writes.

The migration intentionally does not prescribe a statutory organization chart, position list, term length or appointment authority. Those must be validated against current national and local regulations and the village's approved legal documents before real office-holder data is entered. Assignment history is retained; do not overwrite ended appointments.


## Document archive foundation (migration 0009)

The initial archive data model separates document metadata from immutable file-version metadata. Each version records a tenant-scoped opaque storage key, filename, MIME type, byte size, SHA-256 checksum and malware-scan state. Documents carry a classification and controlled review status. Official assignments can reference an evidence document through a tenant-safe composite foreign key.

This migration does not implement binary upload, object storage, virus scanning or document verification UI. A document must not be treated as verified merely because metadata exists. The storage adapter must enforce private access, opaque keys, checksum validation, size/type allowlists, malware scanning and immutable versioning before pilot use.


Migration `0010_official_assignment_activation_guard.sql` prevents an assignment from being marked active without a named office holder. Activation through the API additionally requires a verified appointment document with at least one clean-scanned version and the separate `official_assignments.verify` permission. Planned assignments cannot be treated as appointments.


## BPD and village institutions foundation (migration 0011)

Migration `0011_village_institutions_foundation.sql` adds tenant-isolated institution profiles and membership-term records. Institution categories are reference classifications only; they do not declare that every institution is mandatory or legally equivalent. Member records intentionally omit NIK, KK, birth date, address and phone fields. Active membership rows require an appointment-evidence reference, but legal verification and member-management UI/API are not yet implemented. Treat names and terms as restricted data and do not seed real member information before the access matrix and applicable legal basis are approved.


## Meetings, deliberations and follow-ups (migration 0012)

Migration `0012_governance_meetings_and_followups.sql` adds tenant-scoped meeting, agenda, attendance, decision and follow-up records. It supports BPD internal meetings, BPD-village coordination, village deliberation, planning deliberation and other meeting types. Confidentiality is explicit. Attendance stores names and attendance state only; it does not collect NIK/KK. A recorded decision is not automatically an approved or signed legal decision. APIs, UI, institution-specific visibility, notifications and signature workflows remain future work.


## Planning documentation foundation (migration 0013)

Migration `0013_planning_documentation_foundation.sql` adds planning cycles (RPJMDes/RKPDes), proposals and ranked priorities. Proposals and priorities can reference deliberation decisions; proposals may reference a tenant territory. Composite tenant foreign keys and FORCE RLS protect all three tables. The migration intentionally does not encode statutory calendar deadlines or make a proposal/priority a budget allocation. API/UI, role checks, complete legal review and pilot validation remain outstanding. This is not an APBDes ledger or Siskeudes replacement.


## Village legal products foundation (migration 0014)

Migration `0014_village_legal_products.sql` adds a tenant-scoped register for draft village legal products, review history and document-version references. It does not prove legal validity or confer approval/signature authority. The API, role catalogue and UI are still under development; legal procedure and Kabupaten Gresik requirements must be verified before real records are entered.
