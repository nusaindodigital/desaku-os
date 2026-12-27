# Multi-Tenant Security and RLS Blueprint

**Status:** Architecture blueprint — not an implementation or security certification  
**Product:** DESAKU OS  
**Principle:** Secure by default; tenant isolation is enforced at the data and service boundaries, not merely by the user interface.

## 1. Security objectives

1. A user belonging to one village tenant cannot read, change, export, enumerate, or infer another tenant's data.
2. Every privileged action is authorized server-side against an explicit permission and tenant context.
3. Personal and population data are collected and exposed only for a documented, legitimate purpose.
4. Sensitive actions are attributable, reviewable, and resistant to tampering.
5. Backups, imports, exports, background jobs, files, search indexes, and analytics preserve the same tenant boundary as the primary database.
6. Platform operators have narrowly scoped, auditable access; routine support does not imply unrestricted access to resident records.

## 2. Trust boundaries and threat model

| Boundary | Main threats | Required controls |
|---|---|---|
| Browser/mobile client | Forged tenant ID, altered role, stale session, IDOR | Treat client values as untrusted; derive identity and memberships from verified session |
| API/service layer | Missing authorization, mass assignment, confused deputy | Central authorization middleware/service; explicit DTO allowlists; deny by default |
| Database | Cross-tenant query, unsafe views/functions, connection context leakage | Tenant-scoped keys, RLS, transaction-local context, restrictive grants |
| Object storage | Guessable URLs, cross-tenant file access | Tenant-prefixed object keys, private buckets, short-lived signed URLs after authorization |
| Background jobs | Lost tenant context, replay, duplicate processing | Explicit immutable tenant/job context, idempotency keys, scoped service identities |
| Import/export | Data leakage, malicious files, bulk overexposure | Permission-gated jobs, validation/quarantine, export manifests, expiry and audit |
| Search/analytics/cache | Shared index or cache key leaks | Tenant namespace in every key/filter; no global resident search |
| Platform operations | Support misuse, compromised operator account | Just-in-time access, reason/ticket, approval where appropriate, time limit, audit |
| Integrations | Overbroad tokens, webhook spoofing | Per-tenant credentials, signature verification, least privilege, rotation and revocation |

### Abuse cases to test

- Change a URL, request body, header, or GraphQL/API identifier to another tenant's ID.
- Reuse a valid object ID from a different tenant.
- Invoke an endpoint directly while hiding its UI control.
- Reuse a signed file URL after expiry or after access is revoked.
- Run a delayed job after a user's membership is revoked.
- Cause pooled database connections to reuse a previous request's tenant context.
- Query counts, autocomplete, error messages, exports, and reports to infer another tenant's data.
- Attempt privilege escalation through self-assigned role, tenant, approval status, or ownership fields.

## 3. Identity, tenant and membership model

Recommended logical entities:

- `platform_users`: global login identity.
- `tenants`: one village-government workspace; stable internal ID and lifecycle status.
- `tenant_memberships`: user-to-tenant relationship, status, start/end dates.
- `roles`: tenant-scoped role definitions or controlled system roles.
- `permissions`: atomic capabilities such as `resident.read`, `resident.update`, `letter.issue`.
- `role_permissions`: role-to-permission mapping.
- `membership_roles`: membership-to-role assignment, optionally scoped to organizational unit.
- `access_grants`: temporary exceptional grants with reason, approver and expiry.
- `audit_events`: append-oriented record of security-relevant activity.

A person may have memberships in multiple tenants. A request must resolve exactly one active tenant context, except explicitly designed platform-level operations. Never infer tenant from a user-editable profile field.

## 4. Authorization model

Use RBAC for the baseline, with contextual constraints where needed:

- **Who:** verified user and active tenant membership.
- **What:** permission required by the operation.
- **Which records:** tenant ownership plus organizational scope, record state and purpose where applicable.
- **When:** membership and grant validity, session status, and workflow state.
- **Why:** purpose/reason for sensitive or exceptional access.

Example capability names (illustrative, not final role assignments):

- `resident.read_basic`, `resident.read_sensitive`, `resident.create`, `resident.update`
- `service.request.read`, `service.request.assign`, `service.request.verify`, `service.request.complete`
- `letter.draft`, `letter.review`, `letter.approve`, `letter.issue`
- `archive.read`, `archive.restrict`, `archive.export`
- `tenant.user.manage`, `tenant.settings.manage`
- `platform.tenant.provision`, `platform.support.request_access`

Do not equate a job title with blanket access. A village head, secretary, operator, BPD member, or public-information officer should receive only the permissions required for their actual duties and legal authority. Final role mapping must be validated with pilot stakeholders and applicable rules.

## 5. Database tenant isolation and RLS

For a PostgreSQL implementation:

1. Put `tenant_id` on every tenant-owned row, including join tables, workflow records, attachments metadata, audit events and import/export jobs.
2. Use composite uniqueness and foreign keys such as `(tenant_id, resident_id)` referencing a unique `(tenant_id, id)` parent key. This prevents cross-tenant relationships even if application code makes a mistake.
3. Enable and force row-level security on tenant-owned tables.
4. Application runtime roles must not own protected tables, be superusers, or have `BYPASSRLS`.
5. Define both `USING` and `WITH CHECK` policies. Reads/updates/deletes must be scoped; inserts and changed rows must be constrained to the active tenant.
6. Set tenant context transaction-locally (for example with `SET LOCAL`) only after server-side membership validation. Never trust a raw client-supplied tenant ID.
7. Fail closed if tenant context is absent, malformed, or ambiguous.
8. Test policies under the actual runtime role, not only as a database owner.
9. Review views, functions, triggers, partitions and SECURITY DEFINER routines for RLS bypass paths.
10. Use separate migration/administration credentials; never expose them to the application client.

Illustrative policy pattern only (adapt names and test before use):

```sql
ALTER TABLE resident_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE resident_records FORCE ROW LEVEL SECURITY;

CREATE POLICY resident_records_tenant_scope
ON resident_records
USING (
  tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
)
WITH CHECK (
  tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
);
```

This example is not production-ready DDL. A missing setting should return no rows / reject writes; validate UUID handling and transaction-pool behavior in the selected database stack.

## 6. Files, jobs, search, exports and integrations

- Store files privately. Object paths should include an immutable tenant identifier, but path naming alone is not authorization.
- Before issuing a signed URL, authorize the user against the file record and tenant. Keep URL lifetime short and log sensitive downloads.
- Each queue message must carry tenant ID, initiating user/service identity, permission snapshot or revalidation rule, correlation ID and idempotency key.
- Revalidate access for delayed or high-risk jobs; do not let a queued job inherit broad platform credentials.
- Include tenant ID in cache keys, search filters, analytics partitions and report parameters. A missing tenant filter must fail closed.
- Exports require a dedicated permission, purpose, field-level minimization, expiry, audit event and secure delivery. Avoid permanent public links.
- Webhooks must be tenant-bound, signed, replay-resistant and independently revocable.
- Never send resident data to external AI or analytics providers unless the data flow, legal basis, contract, minimization, retention and user-facing disclosure have been reviewed and approved.

## 7. Population data and privacy controls

Treat NIK, KK number, birth details, family relationships, addresses, contact information, disability/health-related details, social-assistance records and identity-document scans as sensitive personal data or high-impact personal information requiring strict controls.

- Separate basic directory fields from highly restricted identifiers and documents.
- Mask identifiers by default in lists, logs, notifications and exports.
- Use field-level authorization for full identifiers and identity scans.
- Encrypt in transit and at rest; manage keys separately from application data.
- Do not place NIK/KK or document contents in URLs, analytics events, application logs, error traces or AI prompts.
- Define purpose, legal basis, data owner/controller responsibilities, retention, correction, access and deletion/archival processes before production.
- Establish breach response, incident escalation and evidence preservation.
- Use synthetic or irreversibly anonymized records in development and demos.
- Do not assume village systems may alter authoritative Dukcapil/SIAK records; respect the legal and operational boundary.

## 8. Audit and accountability

Record at minimum: actor, tenant, action, object type/ID, timestamp, outcome, source channel, correlation ID, reason where required, and relevant before/after diff with sensitive values redacted.

Audit:
- authentication and session/security events;
- membership, role, permission and exceptional-grant changes;
- sensitive resident record views and edits;
- document approval, signing/issuance and cancellation;
- imports, exports, bulk changes and file downloads;
- platform support access and tenant lifecycle operations;
- integration credential creation, rotation and revocation.

Audit records should be append-only to ordinary application roles, protected from tenant administrators deleting evidence, retained according to an approved schedule, and monitored for unusual patterns. Avoid copying full personal data into audit payloads.

## 9. Platform operator access

- Platform operators are not automatically tenant administrators.
- Tenant support access must be requested for a defined reason and scope.
- Prefer tenant-admin-approved, time-bound, read-only access; require stronger approval for write access.
- Show an active support-access indicator where appropriate.
- Log every access and action; notify the tenant contact for sensitive access according to policy.
- Emergency access must be exceptional, time-limited, justified and reviewed afterward.
- Break-glass credentials must be protected, tested and monitored.

## 10. Security verification gates

| Gate | Required test/evidence | Release rule |
|---|---|---|
| Tenant isolation | Automated cross-tenant read/write/delete/relationship tests across every tenant-owned table | Zero unauthorized access |
| API authorization | Direct endpoint tests for each permission and role; IDOR and mass-assignment tests | Deny by default |
| RLS | Runtime-role tests with tenant context absent, valid, switched and pooled | No bypass or context bleed |
| Storage | Cross-tenant object retrieval and expired/revoked signed URL tests | No unauthorized file access |
| Jobs | Tenant context, revocation, replay and duplicate-job tests | No cross-tenant execution |
| Export/search/cache | Tenant filter omission and cache-key collision tests | Fail closed |
| Audit | Verify sensitive actions produce complete, redacted, append-only events | Evidence complete |
| Privacy | Field exposure, masking, retention and synthetic-data checks | Approved data handling |
| Operations | Backup restore, key rotation, incident response and access review exercises | Recovery proven |

## 11. Required implementation artifacts before production

- Data classification and processing inventory.
- Permission catalogue and approved role matrix.
- Tenant-owned table inventory and RLS policy catalogue.
- Threat model and abuse-case test suite.
- Secure file and export design.
- Audit event schema and retention schedule.
- Incident response and breach notification runbook.
- Backup, restore and disaster-recovery evidence.
- Privacy impact assessment where required.
- Independent security review before handling real resident data.

## 12. Decisions intentionally left open

This blueprint does not select a database vendor, authentication provider, frontend framework, hosting platform or encryption product. Those choices must follow repository inspection, deployment constraints, cost, Indonesian data-protection obligations and tested tenant isolation. Do not turn illustrative SQL into production migrations without an approved schema and executable tests.
