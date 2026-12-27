# DESAKU OS — Database Schema Blueprint

**Status:** Logical schema blueprint v0.2; not executable production DDL  
**Supersedes:** No prior draft is deleted; this document consolidates and extends the canonical model and initial ERD.  
**Scope:** All 20 modules, with initial focus on platform, identity, village core and population foundations.

## 1. Core database rules

1. PostgreSQL is the proposed relational database baseline; final provider and deployment are still open.
2. Every tenant-owned table has a non-null `tenant_id`.
3. Tenant identity is resolved from authenticated membership on the server, never trusted from request payloads.
4. Cross-tenant references are prevented by composite foreign keys and RLS.
5. Global reference data is explicitly distinguished from tenant-owned reference data.
6. Sensitive identifiers are stored separately from ordinary profile attributes.
7. Historical records are retained through effective dates, events and versions rather than destructive overwrite.
8. Migrations are versioned, reviewed, forward-only by default, and tested against production-equivalent roles.
9. No resident production data is loaded until privacy, legal, migration and security gates are passed.

## 2. Tenant model decision

**Pilot decision:** one tenant represents one village-government workspace. The tenant owns exactly one active village profile for the pilot.

This keeps access and records unambiguous for the first release. If later a legal/operational customer needs to administer multiple villages, introduce an organization/account grouping above independent village tenants. Do not weaken tenant isolation by making records loosely shared across villages.

Platform-level entities (global users, tenant catalog, plans and global reference catalogs) are not ordinary tenant-owned records. Access to them uses separate service permissions and narrowly scoped administrative paths.

## 3. Naming, keys and common columns

- Table and column names: lowercase snake_case, plural table names.
- Internal primary keys: UUID.
- Tenant-owned tables: `tenant_id UUID NOT NULL`.
- Common timestamps: `created_at`, `updated_at` as timestamptz.
- Actor columns: `created_by_user_id`, `updated_by_user_id` where attribution is required.
- Effective-dated records: `valid_from`, nullable `valid_to`, and status.
- Workflow records: explicit status, submitted/reviewed/approved timestamps and actor references only where the workflow requires them.
- Use composite unique constraints such as `UNIQUE (tenant_id, id)` to support tenant-safe foreign keys.
- Never use NIK, KK, email, phone number or a human-readable document number as the internal primary key.
- Avoid nullable tenant keys on tenant-owned data. Global data belongs in clearly named global catalogs.

## 4. Logical table catalogue

The table names below are proposed. Exact columns, constraints, indexes and retention rules require module-level validation.

### A. Platform and identity

| Table | Scope | Purpose / important rules |
|---|---|---|
| `platform_users` | Global | Login identity; no village resident data |
| `tenants` | Platform | Tenant lifecycle, status and plan reference |
| `tenant_villages` | Tenant | One pilot village profile; unique tenant relationship |
| `tenant_memberships` | Tenant | User membership, approval/status and validity |
| `roles` | Tenant or controlled system | Role definitions; tenant roles cannot grant platform permissions |
| `permissions` | Global catalog | Stable capability codes |
| `role_permissions` | Tenant/system | Role-to-permission grants |
| `membership_roles` | Tenant | Role assignments to a membership, optional org scope |
| `access_grants` | Tenant/platform | Time-bound exceptional access with reason, approver and expiry |
| `sessions` / provider references | Provider-dependent | Prefer external identity provider session controls; avoid duplicating secrets |

### B. Village core and territory

| Table | Scope | Purpose / important rules |
|---|---|---|
| `village_profiles` | Tenant | Official identity, jurisdiction and contact details |
| `government_units` | Tenant | Village office and organizational units |
| `official_assignments` | Tenant | Effective-dated office-holder assignments |
| `territories` | Tenant | Village/dusun/RW/RT hierarchy; cycle prevention |
| `territory_codes` | Tenant | Verified official codes and source provenance |
| `village_settings` | Tenant | Locale, timezone and approved local configuration |

### C. Population and family

| Table | Scope | Purpose / important rules |
|---|---|---|
| `residents` | Tenant | Internal resident record; no NIK as primary key |
| `resident_identifiers` | Tenant, restricted | Encrypted NIK and other identifiers; keyed lookup token only after cryptographic review |
| `resident_attributes` | Tenant, restricted by field | Optional typed extension attributes; not a generic substitute for core fields |
| `households` | Tenant | Household record; KK identifier is a protected identifier reference |
| `household_memberships` | Tenant | Effective-dated resident/household relationship |
| `addresses` | Tenant | Address components and territory reference |
| `resident_addresses` | Tenant | Effective-dated resident address assignment |
| `population_events` | Tenant | Verified event taxonomy and workflow |
| `population_event_participants` | Tenant | Resident roles in an event |
| `population_event_evidence` | Tenant | Evidence references and verification status |

### D. Reference data and migration lineage

| Table | Scope | Purpose / important rules |
|---|---|---|
| `reference_domains` | Global/jurisdiction | Versioned controlled vocabularies and source authority |
| `reference_values` | Global/jurisdiction | Values with effective dates and status |
| `tenant_reference_overrides` | Tenant | Approved local labels/options where permitted |
| `source_systems` | Platform/tenant | Source-system registry |
| `source_code_mappings` | Tenant or migration project | Reviewed source-to-target code crosswalk |
| `migration_batches` | Tenant | Batch state, source hash reference and reconciliation |
| `migration_records` | Tenant, restricted | Source record keys and target linkage; avoid raw personal values |
| `migration_issues` | Tenant, restricted | Unmapped/invalid exceptions, reason and resolution |

### E. Services, correspondence and administration

| Table | Scope | Purpose / important rules |
|---|---|---|
| `service_types` | Tenant | Approved service catalogue and required evidence |
| `service_requests` | Tenant | Citizen application, private applicant data and tracking token |
| `service_request_events` | Tenant | Append-only status history |
| `service_assignments` | Tenant | Responsible unit/user and assignment history |
| `letter_types` | Tenant | Letter category and numbering rules |
| `letter_templates` | Tenant | Versioned templates and authorized fields |
| `letters` | Tenant | Draft and workflow record |
| `letter_approvals` | Tenant | Approval/rejection decisions and reason |
| `letter_issuances` | Tenant | Immutable issue snapshot and final document reference |
| `administrative_registers` | Tenant | Register definitions and numbering sequences |
| `register_entries` | Tenant | Incoming/outgoing and other approved register records |
| `dispositions` | Tenant | Assignment and follow-up of correspondence |

### F. Governance, planning and institutions

| Table | Scope | Purpose / important rules |
|---|---|---|
| `meetings` | Tenant | Agenda, date, location and organizer |
| `meeting_participants` | Tenant, restricted as needed | Invitees and attendance |
| `meeting_minutes` | Tenant | Versioned minutes and approval |
| `meeting_decisions` | Tenant | Decision records and responsible follow-up |
| `action_items` | Tenant | Owner, due date, status and evidence |
| `planning_proposals` | Tenant | Aspirations/proposals and source |
| `planning_priorities` | Tenant | Deliberation ranking and rationale |
| `planning_documents` | Tenant | RPJMDes/RKPDes and related document versions |
| `planning_indicators` | Tenant | Non-financial progress indicators |
| `legal_products` | Tenant | Draft legal product metadata and lifecycle |
| `legal_product_reviews` | Tenant | Review comments, authority and decisions |
| `institutions` | Tenant | BPD and other village institution records |
| `institution_memberships` | Tenant, restricted | Membership, term and role history |

### G. Assets, social assistance and personnel

| Table | Scope | Purpose / important rules |
|---|---|---|
| `assets` | Tenant | Asset inventory record, not accounting ledger |
| `asset_assignments` | Tenant | Custodian/location history |
| `asset_inspections` | Tenant | Condition and evidence |
| `asset_movements` | Tenant | Transfer/repair/disposal workflow |
| `assistance_programs` | Tenant, restricted | Program criteria reference and period |
| `assistance_cases` | Tenant, highly restricted | Proposed/verified cases and review state |
| `assistance_verifications` | Tenant, highly restricted | Verification evidence and decision attribution |
| `assistance_distributions` | Tenant, highly restricted | Distribution event and exception record |
| `personnel_profiles` | Tenant, restricted | Personnel administration data |
| `personnel_assignments` | Tenant, restricted | Office/role and effective dates |
| `personnel_events` | Tenant, restricted | Appointment, change, leave or other approved event |

### H. Archive, public information, reporting, AI and integration

| Table | Scope | Purpose / important rules |
|---|---|---|
| `documents` | Tenant | Metadata, classification, storage key and retention category |
| `document_versions` | Tenant | Immutable file versions, checksum and uploader |
| `document_links` | Tenant | Typed link to owning domain record; tenant-safe FK strategy |
| `retention_rules` | Global/jurisdiction/tenant | Approved retention schedule and source |
| `publications` | Tenant | Public content with review and publication state |
| `publication_revisions` | Tenant | Content history and approval |
| `report_definitions` | Tenant/system | Authorized report definitions and data scope |
| `report_runs` | Tenant | Parameters, actor, result location and expiry |
| `knowledge_sources` | Tenant | Approved, permission-classified knowledge source |
| `ai_interactions` | Tenant, minimized | Metadata/provenance; avoid retaining prompts containing sensitive data by default |
| `integration_connections` | Tenant | Connector metadata; secrets held in managed secret store |
| `integration_jobs` | Tenant | Transfer state, idempotency and reconciliation |
| `audit_events` | Tenant/platform | Append-oriented security and business audit |
| `outbox_events` | Tenant/platform | Reliable event delivery |
| `idempotency_records` | Tenant | Duplicate request protection |

## 5. Relationship rules

- A tenant has one pilot village profile; village-owned records point to tenant, not to user-supplied village labels.
- A user may have memberships in multiple tenants. One request resolves one active tenant context.
- A membership may have multiple roles; roles grant permissions but do not override workflow separation of duties.
- A resident can have multiple identifiers, household memberships, address assignments, event participations and service/letter references over time.
- A household contains many time-bounded memberships; concurrent active head/member constraints must be tested under concurrent transactions.
- A territory has a parent in the same tenant; reject cycles and invalid type nesting.
- A document is tenant-owned and has immutable versions. Links to business records must be type-safe and tenant-safe.
- Official issuances point to immutable document versions and template versions.
- All workflow status changes have event history; do not rely solely on mutable current-status fields.
- All external source mappings retain source-system and batch provenance.

## 6. Sensitive data classification baseline

| Class | Examples | Baseline handling |
|---|---|---|
| Public-approved | Published village announcements and approved public datasets | Explicit publication approval; review for personal data |
| Internal | Meeting schedules, operational registers | Authenticated tenant access and role checks |
| Confidential | Personnel details, internal deliberations, service request evidence | Narrow role access, audit, controlled export |
| Restricted personal | NIK, KK, birth details, family relationships, identity scans | Field-level permissions, encryption, masking, purpose logging |
| Highly restricted | Social-assistance case evidence and other high-impact sensitive records | Dedicated roles, stronger review, minimal display/export, heightened audit |

Classification must be refined through a formal data inventory and privacy review; this table is a conservative baseline, not a legal classification opinion.

## 7. RLS and composite relationship pattern

Illustrative SQL only; adapt to approved schema and test under the application runtime role:

```sql
-- Every tenant-owned parent should expose a composite key:
ALTER TABLE residents
  ADD CONSTRAINT residents_tenant_id_id_uk UNIQUE (tenant_id, id);

-- Child records must reference both tenant and parent ID:
ALTER TABLE household_memberships
  ADD CONSTRAINT household_memberships_resident_fk
  FOREIGN KEY (tenant_id, resident_id)
  REFERENCES residents (tenant_id, id);

-- RLS must be enabled and forced on tenant-owned tables:
ALTER TABLE residents ENABLE ROW LEVEL SECURITY;
ALTER TABLE residents FORCE ROW LEVEL SECURITY;

CREATE POLICY residents_tenant_policy ON residents
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
```

Production requirements:
- Runtime role is not owner, superuser or BYPASSRLS.
- Tenant context is set transaction-locally only after server-side membership validation.
- Missing tenant context fails closed.
- Composite FKs cover every tenant-owned relationship, not just residents.
- Review SECURITY DEFINER functions, views, triggers, partitions, maintenance jobs and connection pooling.
- Global/platform tables use separate explicit policies and service permissions; do not give tenant runtime broad platform access.

## 8. Indexing and concurrency candidates

- Index tenant-scoped list paths with `(tenant_id, status, created_at)` or other measured filters.
- Index foreign-key columns with tenant ID.
- Use partial unique indexes only when lifecycle semantics are confirmed.
- Use exclusion constraints or transactional checks for non-overlapping effective date ranges where appropriate.
- Use optimistic concurrency/version columns for important workflow records.
- Avoid indexing plaintext NIK/KK. A keyed exact-match token requires cryptographic review, key rotation and access audit.
- Do not partition audit tables until volume and retention requirements justify the operational complexity.

## 9. Unresolved before physical DDL

- Exact framework, migration tool and deployment/connection-pool behavior.
- Authentication provider and global user identity mapping.
- Tenant membership approval and platform operator access design.
- Legal role/authority and data retention matrix.
- Exact resident fields and authoritative source mapping.
- Identifier encryption and keyed lookup design with key management.
- Global versus jurisdiction-specific reference catalog ownership.
- File storage, malware scanning, backup and deletion controls.
- Population event taxonomy and household/address correction rules.
- Whether public portal submissions can be anonymous or require verified identity.

No physical schema is approved until these decisions and tests are resolved.
