# DESAKU OS — Target Technical Architecture

**Status:** Proposed architecture baseline for implementation planning  
**Scope:** All 20 product modules  
**Pilot context:** Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik, Jawa Timur  
**Core principle:** Modular monolith first; strict domain boundaries; tenant isolation at every data and service boundary.

## 1. Architecture decisions

| Decision | Proposed baseline | Why | Revisit when |
|---|---|---|---|
| Application shape | Modular monolith | One deployable product is easier to build, test, operate and secure for the pilot | Independent scaling, team ownership or fault isolation demonstrably requires extraction |
| Data store | PostgreSQL | Strong relational integrity, transactions, mature indexing and row-level security | Only if measured workload or integration needs justify a change |
| API | Versioned server-side API; REST as default | Clear contracts for web clients, integrations and future mobile clients | Specific domain needs justify another protocol |
| Tenant boundary | Tenant-scoped records + composite relationships + PostgreSQL RLS | Defense in depth; application filtering alone is insufficient | Not optional; any exception requires documented security review |
| Identity | Standards-based authentication with server-validated sessions/tokens | Avoid custom password/session security | Provider selection after deployment and cost assessment |
| Authorization | RBAC plus contextual constraints | Roles are understandable; sensitive actions need record, scope and workflow checks | Revisit after pilot role validation |
| File storage | Private object storage abstraction | Documents must not be publicly addressable by default | Provider selected after cost, region, backup and operational review |
| Async work | Durable job queue with idempotent handlers | Imports, exports, notifications and reports should not block requests | Introduce only where an actual asynchronous workflow exists |
| Frontend | Responsive web application, Bahasa Indonesia first | Broad device access and simpler deployment | Native mobile only if validated requirements demand it |
| Observability | Structured logs, metrics, traces and audit events with PII minimization | Operations must be diagnosable without leaking resident data | Provider selected after hosting decision |

These are proposed engineering defaults, not claims about existing implementation. Vendor and framework choices remain open until the repository, deployment environment, operational budget and team capability have been assessed.

## 2. System context

```mermaid
flowchart TB
  U[Village staff and authorized officials]
  P[Residents and public visitors]
  OP[Platform operations]
  WEB[DESAKU OS Web Client]
  API[Application API]
  AUTH[Identity and Authorization]
  DB[(PostgreSQL)]
  FILES[(Private Object Storage)]
  JOBS[Background Worker]
  EXT[Approved External Systems]
  OBS[Logs, Metrics and Traces]
  AUDIT[Security Audit Trail]

  U --> WEB
  P --> WEB
  OP --> WEB
  WEB --> API
  API --> AUTH
  API --> DB
  API --> FILES
  API --> JOBS
  JOBS --> DB
  JOBS --> FILES
  API --> EXT
  JOBS --> EXT
  API --> OBS
  JOBS --> OBS
  API --> AUDIT
  JOBS --> AUDIT
```

The public portal and authenticated workspace may share a deployment initially, but public routes must use a separate, explicit publication boundary. Never expose private database records merely by hiding navigation items.

## 3. Application layers

1. **Presentation:** page layouts, forms, tables, navigation, client-side validation and accessible interaction.
2. **Transport:** API routing, request parsing, schema validation, versioning, rate limiting and response serialization.
3. **Identity:** session/token verification, user identity and membership resolution.
4. **Authorization:** permission checks, tenant context, organizational scope and workflow-state checks.
5. **Application use cases:** commands and queries orchestrating domain behavior and transactions.
6. **Domain modules:** business rules, entities, state transitions and invariants.
7. **Infrastructure:** PostgreSQL repositories, object storage, queue, email/SMS adapters, integrations and observability.

Do not put authorization rules only in the UI or only in generic route middleware. Each use case must enforce the specific capability and record-level constraints it requires.

## 4. Domain module boundaries

| Domain package | Owns | Must not own |
|---|---|---|
| Platform | Tenant lifecycle, plan/configuration, platform operations | Village resident workflows |
| Identity & Access | Users, memberships, roles, permissions, access grants | Business decisions belonging to village modules |
| Village Core | Village profile, organization, territory and reference data | Authoritative external population registry |
| Population | Resident, household, relationships, address and population events | Direct mutation of Dukcapil/SIAK master records |
| Services | Service catalogue, applications, requirements, assignment and decision workflow | Unrelated resident master-data ownership |
| Correspondence | Templates, drafts, numbering, review and issue records | Authority to sign on behalf of officials |
| General Administration | Incoming/outgoing registers, agenda and disposition | Financial ledger |
| Meetings | Invitations, attendance, minutes, decisions and action items | Planning approval authority outside defined roles |
| Planning | Aspirations, deliberation outputs, plan documents and indicators | Siskeudes accounting or payment execution |
| Legal Products | Draft regulations, legal review, approval and publication record | Legal opinion without authorized review |
| Assets | Asset register, custodian, location, condition and lifecycle | APBDes accounting, depreciation ledger or Siskeudes replacement |
| Social Assistance | Program administration, verification and distribution evidence | Independent determination of statutory eligibility |
| Personnel | Personnel records, positions and approved lifecycle workflows | Unrestricted access to personal records |
| Institutions | BPD and other institution records and workflows | Cross-role disclosure of restricted deliberations |
| Archive | Records metadata, classification, retention and access | Ownership of every domain's business rules |
| Public Information | Approved public content and datasets | Direct publication of unreviewed private records |
| Reporting | Authorized operational aggregates and report snapshots | Unscoped cross-tenant analytics |
| Knowledge & AI | Retrieval from authorized sources, citations and draft assistance | Autonomous official decisions |
| Integration | Connectors, mappings, credentials references and transfer jobs | Bypassing domain validation or authorization |

A domain owns its data and business rules. Cross-domain interaction uses explicit application services or documented events, not arbitrary table writes.

## 5. Recommended repository organization

The exact folder names can adapt to the selected framework, but preserve these boundaries:

```text
apps/
  web/                    # Responsive web client
  api/                    # Versioned HTTP API and composition root
  worker/                 # Background job process
packages/
  contracts/              # Shared request/response schemas and API types
  auth/                   # Identity integration and authorization primitives
  database/               # Migrations, connection and tenant context
  ui/                     # Shared accessible UI components
  observability/           # Structured logging, metrics and tracing
  config/                 # Validated environment configuration
modules/
  platform/
  identity-access/
  village-core/
  population/
  services/
  correspondence/
  general-administration/
  meetings/
  planning/
  legal-products/
  assets/
  social-assistance/
  personnel/
  institutions/
  archive/
  public-information/
  reporting/
  knowledge-ai/
  integrations/
  shared-kernel/
infra/
  local/
  deployment/
  monitoring/
docs/
  architecture/
  security/
  product/
  legal/
  data/
tests/
  architecture/
  security/
  integration/
  end-to-end/
```

This is a target layout, not a claim that these directories already exist. Avoid creating empty scaffolding until the runtime/framework decision and first vertical slice are approved.

## 6. Request lifecycle

1. Receive request; apply transport limits and schema validation.
2. Authenticate identity; reject invalid or expired sessions.
3. Resolve one active tenant membership from trusted server-side identity data.
4. Establish transaction-scoped tenant context.
5. Authorize permission, record scope and allowed workflow transition.
6. Execute one application use case and enforce domain invariants.
7. Persist business changes and audit event atomically where feasible.
8. Commit transaction; enqueue durable follow-up work using an outbox or equivalent reliable pattern where needed.
9. Return a minimal response; never expose internal errors or sensitive fields.
10. Record operational telemetry with identifiers redacted or pseudonymized.

## 7. Data architecture

- Use UUID or another non-guessable internal identifier for externally addressable records; do not rely on sequential IDs as authorization.
- Every tenant-owned row carries a non-null tenant key.
- Use composite unique constraints and foreign keys to prevent cross-tenant relationships.
- Use explicit migration files and reviewed schema changes; no production schema mutation from application startup.
- Store timestamps consistently (UTC) and render using the tenant's configured timezone; pilot default is Asia/Jakarta.
- Use decimal/numeric types for quantities requiring exact precision; avoid floating point for monetary values even though DESAKU OS is not an accounting ledger.
- Model reference data with source, effective date and version where rules can change.
- Preserve provenance and change history for legally significant records.
- Avoid broad JSON blobs for core relationships, identity fields and workflow state. JSON is for bounded, versioned extension data only.
- Define deletion, correction, archival and retention behavior before collecting real data.

## 8. API conventions

- Prefix public application APIs with `/api/v1`.
- Use resource-oriented routes and explicit action endpoints for workflow transitions.
- Validate every request and response against schemas.
- Use stable error codes and correlation IDs; do not reveal whether another tenant's object exists.
- Use pagination with bounded page sizes; require filters for potentially large resident/report queries.
- Apply idempotency keys to create/submit/issue/import operations where retries could duplicate actions.
- Use optimistic concurrency or version fields for concurrent edits to important records.
- Do not accept `tenant_id`, `role`, `permissions`, `approved_by` or `issued_by` as trusted authority from client payloads.
- API documentation must state authentication, permission, tenant scope, validation and audit behavior for each endpoint.

## 9. File and document lifecycle

1. Authorize upload intent and create a tenant-scoped upload record.
2. Upload to private quarantine/object storage with size/type limits.
3. Verify content signature, malware scan where available and safe filename handling.
4. Bind file to an authorized domain record only after validation.
5. Serve through an authorization-checked download endpoint or short-lived signed URL.
6. Record sensitive access and export activity.
7. Apply retention, legal hold and deletion policy.

Never trust a filename extension or client MIME type alone. Never use a public bucket for resident identity scans, social-assistance evidence, personnel files or internal documents.

## 10. Background jobs and reliable events

Potential asynchronous workloads: bulk import validation, report generation, archive processing, notification delivery, scheduled retention review and approved integrations.

- Queue payloads contain job ID, tenant ID, initiating actor/service, correlation ID, schema version and idempotency key — no unnecessary resident payload.
- Revalidate permission and record state when executing sensitive delayed actions.
- Use bounded retries, exponential backoff, dead-letter handling and operator-visible failure state.
- Make handlers idempotent.
- Use transactional outbox/inbox patterns when a database write and event publication must not diverge.
- Prevent cross-tenant worker context reuse.
- A failed notification must not roll back an already approved official decision unless the workflow explicitly requires it.

## 11. Authentication and account lifecycle

Provider selection is open. Whichever provider is selected must support:
- secure password handling or federated identity;
- verified account recovery;
- MFA for privileged roles where feasible/required by risk;
- session revocation and device/session review;
- invite and approval lifecycle for tenant membership;
- rate limiting and protection against credential stuffing;
- secure cookie/token storage and CSRF protection appropriate to the chosen client architecture;
- audit events for login, logout, recovery, MFA and privilege changes.

Do not build custom cryptography or store raw access tokens/passwords in browser local storage.

## 12. Deployment topology

Start with a small, maintainable deployment:
- web/API application;
- worker process only when async jobs are introduced;
- managed or properly operated PostgreSQL;
- private object storage;
- managed secrets/configuration;
- automated backups with tested restore;
- TLS termination, security headers and rate limiting;
- centralized logs/metrics and uptime/backup alerts.

Separate development, test/staging and production environments. Production resident data must never be copied into development. Use synthetic fixtures. Keep secrets out of Git, build logs and client bundles. Choose hosting region and data-processing contracts only after a documented privacy/legal review.

## 13. Test strategy

**Unit:** domain rules, status transitions, validation, calculations and permission decisions.  
**Integration:** database transactions, foreign keys, RLS, storage authorization, queue idempotency and external adapters.  
**Contract:** API request/response schemas, error codes and version compatibility.  
**Security:** cross-tenant IDOR, missing tenant context, pooled connection context bleed, mass assignment, privilege escalation, file URL leakage, export scope, rate limits and audit completeness.  
**End-to-end:** complete service, correspondence, meeting/planning, asset and public-publication journeys.  
**Operational:** backup restore, migration rollback/forward strategy, job recovery, secret rotation and incident runbooks.

Tests must execute under production-equivalent least-privilege roles. A test run as database owner is not evidence that RLS works.

## 14. Architecture decision records required

Before production implementation, record decisions for:
1. Frontend/backend framework and runtime versions.
2. Authentication provider and session model.
3. Hosting region, data-processing terms and backup ownership.
4. PostgreSQL hosting and connection pooling behavior with RLS.
5. Object storage, malware scanning and retention.
6. Queue technology and transactional delivery strategy.
7. Email/WhatsApp/SMS notification provider and consent/contract boundaries.
8. E-signature/QR verification model and legal validity.
9. Monitoring, log retention and incident response.
10. Licensing and third-party dependency governance.

## 15. Exit criteria before first production data

- Approved framework/provider decisions and environment separation.
- Tenant-owned table inventory and RLS policy tests.
- Membership/role/permission matrix approved by pilot stakeholders.
- Authentication recovery, MFA strategy and privileged access controls.
- File upload/download security and retention rules.
- Audit events for sensitive actions.
- Automated tests for cross-tenant reads, writes, relations, files, jobs and exports.
- Backup restore demonstrated from an isolated backup.
- Privacy/legal review and data processing responsibilities documented.
- Pilot acceptance criteria and support/incident procedures approved.

**No production resident data until these gates are met.**
