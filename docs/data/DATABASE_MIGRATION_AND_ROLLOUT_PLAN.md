# DESAKU OS — Database Migration and Rollout Plan

**Status:** Proposed staged migration plan  
**Purpose:** Turn the logical data model into a controlled, testable PostgreSQL schema and later migrate approved Hendrosari records without risking the legacy source.

## 1. Migration principles

- Schema migrations and resident-data migrations are separate workstreams.
- No direct production writes until schema, security, privacy, legal and recovery gates pass.
- The original SISDADUK database remains untouched; all inspection and extraction use authorized copies.
- No password guessing, database-password removal, executable patching or publishing legacy binaries/database files.
- Unknown fields, codes, relationships and conflicting records are quarantined, never silently coerced.
- Each data batch is traceable, idempotent, reconcilable and reversible at batch level.
- Use synthetic fixtures for development and CI. Never copy real resident data into development or public GitHub issues.

## 2. Workstream A — schema migration

### A0. Repository and runtime reconnaissance
- Inspect existing repository files, workflows, package manifests and deployment configuration.
- Confirm whether application code or database migrations already exist before scaffolding.
- Choose runtime, framework, migration tool and PostgreSQL connection strategy.
- Record decisions in ADRs, including pool mode and transaction-local tenant context.
- Exit: reproducible local environment and explicit toolchain decision.

### A1. Foundation schema
- Platform tenants and village profile.
- Global users and tenant memberships.
- Role/permission catalog and membership role assignments.
- Audit events, idempotency and minimal configuration.
- Tenant composite keys, foreign keys and RLS from the first tenant-owned table.
- Exit: schema can create two isolated test tenants; unauthorized cross-tenant queries/writes fail under runtime role.

### A2. Village core
- Government organization and effective-dated assignments.
- Territory hierarchy and validated reference data.
- Exit: hierarchy constraints, cycle checks and effective-date tests pass.

### A3. Population core
- Residents, restricted identifiers, households, memberships, addresses and population events.
- Field-level access, masking, audit and history.
- Exit: tests cover identifier reveal, corrections, overlapping memberships and tenant isolation.

### A4. Document and service foundation
- Private document metadata/versioning and storage adapter.
- Service catalogue, requests, status events and attachments.
- Correspondence templates, drafts, approval and immutable issuance.
- Exit: end-to-end service-to-document journey and file access controls pass.

### A5. Governance and remaining modules
- Meetings, planning, legal products, assets, social assistance, personnel, institutions.
- Archive, public information, reports, AI knowledge sources and integrations.
- Exit: each module meets its own definition of ready and security acceptance tests.

### A6. Operational hardening
- Backup/restore, monitoring, key rotation, retention, job recovery and incident runbooks.
- Exit: recovery exercise and security review completed.

## 3. Workstream B — legacy SISDADUK data migration

### B0. Authority and source protection
- Confirm data ownership, legal basis, authorized operators and purpose of migration.
- Record source-copy provenance, file hash, access controls and retention.
- Confirm whether the password-protected Access database can be opened through an authorized method. Do not attempt bypass.
- Exit: written authority and safe source access path.

### B1. Physical schema discovery
- Export table, column, index, relation and type metadata from a read-only copy.
- Preserve exact source names and types.
- Separate confirmed physical schema evidence from static EXE SQL strings and DOCX token inferences.
- Exit: schema evidence register with confidence and source artifact references.

### B2. Data dictionary and mapping
For every source field, document:
- source database/table/column and source type;
- verified meaning and supporting evidence;
- target entity/attribute;
- transformation and validation rule;
- sensitivity and purpose;
- null/invalid/duplicate handling;
- confidence, reviewer and approval status.

Do not infer SISDADUK's 41 resident column meanings from ordinal order or template tokens alone.

### B3. Secure profiling
- Run profiling in a controlled environment with least privilege.
- Produce aggregate counts and quality summaries only.
- Identify duplicate identifiers, missing values, unknown codes, invalid formats, orphan records, conflicting addresses and historical membership anomalies.
- Do not export raw NIK/KK or resident rows into Git, tickets, chat or ordinary logs.
- Exit: reviewed data-quality report and exception inventory.

### B4. Staging dry-run
- Import into a dedicated isolated staging tenant.
- Use a stable source record key plus source-system and batch identifiers.
- Encrypt protected fields before persistence.
- Quarantine unresolved rows with reason codes and restricted access.
- Re-run same batch to prove idempotency.
- Exit: no duplicate creation on repeat; rejected rows are explainable.

### B5. Reconciliation and owner review
- Compare source/target counts by entity and status.
- Reconcile exclusions, duplicates, unmapped values and rejected records.
- Review masked samples through an authorized UI with the data owner.
- Sign off mapping version, exception handling and cutover plan.
- Exit: signed reconciliation and acceptance evidence.

### B6. Cutover and rollback
- Agree source freeze or delta-capture window.
- Take and verify target backup.
- Run approved import with recorded batch ID.
- Validate counts, key workflows, audit and tenant isolation.
- If failed, reverse only the isolated batch or restore the target backup; never repair by editing the original source.
- Exit: owner acceptance, restore point and operational sign-off.

## 4. Migration batch state machine

```text
created
  -> source_verified
  -> mapped
  -> dry_run
  -> validated
  -> approved
  -> importing
  -> reconciled
  -> completed

Any pre-completion state may transition to blocked or rejected with a reason.
A completed batch is not silently re-run as a new import; use an explicit correction batch.
```

Store batch metadata and counts, not raw source row payloads, in ordinary logs.

## 5. Minimum migration control tables

| Table | Key fields (logical) | Purpose |
|---|---|---|
| `migration_batches` | tenant, source system, source hash reference, mapping version, state, actor, timestamps | Trace one import run |
| `migration_records` | batch, source record key token, target type/id, outcome | Idempotency and source-target linkage |
| `migration_field_mappings` | source table/column, target field, transform, evidence, confidence, approval | Approved crosswalk |
| `migration_issues` | batch, source key token, issue code, restricted detail, resolution | Quarantine and remediation |
| `migration_reconciliations` | batch, category, source count, imported count, excluded count, exception count, reviewer | Explainable reconciliation |

Source key tokens must not contain personal identifiers in plaintext. Restrict access to source mapping and exception details.

## 6. Rollback and recovery

- Schema rollback: prefer forward-fix migrations; destructive rollback is prohibited after data is written unless a reviewed recovery procedure exists.
- Data batch rollback: use batch-to-target lineage and a transactionally safe reverse operation, or restore the target to a verified pre-import snapshot.
- File migration rollback: keep source and target object manifests and checksums; delete only batch-owned target objects after authorization.
- Application rollback: maintain backward-compatible migrations across deploy versions; do not roll back application code to a schema it cannot read.
- Recovery tests must run in an isolated environment and be recorded.

## 7. Mandatory gates before importing real data

- [ ] Written authority, purpose and legal basis confirmed.
- [ ] Source copy and physical schema verified; no password bypass.
- [ ] Data dictionary and mapping approved field by field.
- [ ] Sensitive data classification, encryption and key management approved.
- [ ] Tenant RLS and cross-tenant FK tests pass.
- [ ] Import is idempotent and batch-reversible.
- [ ] Aggregate reconciliation and exception workflow pass.
- [ ] Backup restore is demonstrated.
- [ ] Pilot data owner signs off.
- [ ] Incident and support runbooks are available.

## 8. Immediate implementation sequence

1. Inspect repository for code, toolchain, migrations and CI before creating scaffolding.
2. Select framework and migration tool based on team capability and deployment constraints.
3. Build schema tests before implementing production repositories.
4. Implement tenant context and RLS test harness first.
5. Add tenant, membership, role and audit foundation.
6. Add village core, then population core with synthetic fixtures.
7. Build the first complete vertical slice (login → tenant selection → permission check → village dashboard → audit).
8. Only then implement resident workflows and later module slices.
