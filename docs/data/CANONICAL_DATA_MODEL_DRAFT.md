# DESAKU OS — Canonical Data Model (Draft 0.1)

**Status:** proposed target model; not a physical database migration or production schema  
**Pilot:** Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik  
**Product principle:** Fitur lengkap di belakang, sederhana di depan.  
**Source boundary:** SISDADUK details are limited to static code/query and template evidence. The protected Access database's physical catalogue has not been inspected. No legacy field ordinal is treated as a verified mapping.

## 1. Decisions and non-decisions

### Decisions

1. Use descriptive domain entities rather than SISDADUK's one-letter column names.
2. Separate a person's identity, household membership, address, and population events.
3. Preserve history for identity corrections, household changes, territory changes, and administrative events.
4. Keep village/tenant scope explicit on every tenant-owned record and enforce it in the database.
5. Treat NIK and KK numbers as highly sensitive identifiers: encrypted at rest, masked by default, access-controlled, and excluded from ordinary logs and URLs.
6. Preserve source lineage for imported data and make migration reviewable and reversible at batch level.
7. Separate authoritative master data from document snapshots and workflow/staging data.
8. Do not import legacy account credentials or secret/configuration values.

### Not decided yet

- Final database engine, exact SQL types, physical partitioning, encryption/key-management implementation.
- National identifier uniqueness and validation policy, including how duplicate or invalid historical identifiers are resolved.
- Which resident attributes are mandatory, optional, or legally collected for each service.
- Exact event taxonomy and retention periods.
- Whether any legacy object such as dhkp or lainnya represents a durable business domain.
- Physical source-to-target mappings from SISDADUK.

These require legal review, field validation, and technical architecture decisions.

## 2. Domain map

| Domain | Core entities | Purpose |
|---|---|---|
| Tenant and village configuration | tenants, villages, village_settings | Isolate each village and hold local configuration |
| Government organization | government_units, official_assignments, roles, user_memberships | Model offices, terms/assignments, and authorized users |
| Territory | territories, territory_assignments | Dusun, RW, RT and effective-dated hierarchy |
| Resident | residents, resident_identifiers, resident_attributes | Person identity and controlled identifiers |
| Household | households, household_memberships | KK/household grouping and membership history |
| Address | addresses, resident_addresses | Normalized address and address history |
| Population administration | population_events, population_event_participants, population_event_evidence | Birth/death/move/correction and other approved changes |
| Reference data | reference_domains, reference_values, source_code_mappings | Versioned values for religion, education, occupation, relationships, etc. |
| Correspondence | letter_types, letter_templates, letters, letter_approvals, letter_issuances | Draft, review, approval, issuance, immutable output |
| Citizen service | service_types, service_requests, service_request_events, service_attachments | Public/assisted requests and controlled processing |
| Archive | documents, document_versions, document_links, retention_rules | Controlled document storage and retention |
| Audit | audit_events, access_events | Trace changes, approvals, access and sensitive actions |
| Migration | migration_batches, migration_records, migration_field_mappings, migration_issues | Provenance, reconciliation, exception handling |

## 3. Entity contracts (logical, not physical SQL)

### 3.1 Tenant and village

**tenants**
- Internal UUID identifier.
- Tenant status: active/suspended/closed.
- Created and updated timestamps.

**villages**
- Internal UUID and tenant reference.
- Official code, nullable until verified against an authoritative reference.
- Village, district, regency and province names.
- Timezone, default Asia/Jakarta and configurable only by authorized platform operation.
- Created and updated timestamps.

**Invariant:** a tenant's users, residents, letters, documents, and records cannot reference another tenant's rows. A tenant ID supplied by the client is never trusted as authorization; server-side membership and database row policies must enforce access.

### 3.2 Resident identity

**residents**
- Internal UUID and tenant reference.
- Display name and verified name components where required.
- Birth place/date with access controls.
- Sex code as a controlled reference, only where justified.
- Record status and verification status.
- Created/updated actor and timestamps.

**resident_identifiers**
- Internal UUID, tenant and resident references.
- Identifier type, e.g. NIK, with extensible controlled type list.
- Encrypted value; ciphertext only at rest.
- Keyed lookup token for exact-match lookup only if approved by security design; never a plain hash of NIK.
- Optional masked display.
- Valid-from/valid-to, verification status and source reference.
- Created actor and timestamp.

Do not make NIK the internal primary key. Do not put full NIK in logs, URLs, analytics, error reports, or notification previews. Full-value display and lookup require explicit purpose-bound permission and audit.

**resident_attributes** (only if flexible attributes are genuinely needed)
- Use typed/controlled attributes with provenance and effective dates.
- Do not use a generic JSON bag as a substitute for core identity fields or relational integrity.

### 3.3 Household and membership

**households**
- Internal UUID and tenant reference.
- KK identifier reference to protected identifier record, nullable during incomplete migration.
- Household status and timestamps.

**household_memberships**
- Internal UUID, tenant, household and resident references.
- Relationship code.
- Household-head flag, constrained so active membership rules do not permit multiple heads unless policy explicitly supports it.
- Valid-from/valid-to, status and source event.
- Created actor and timestamp.

A resident may have multiple historical household memberships, but overlapping active memberships must be detected and reviewed. Do not delete the old membership when a resident moves.

### 3.4 Territory and address

**territories**
- Internal UUID, tenant and optional parent reference.
- Territory type: village, dusun, RW, RT or another verified administrative unit.
- Official code (nullable), name and effective dates.

**addresses**
- Internal UUID and tenant reference.
- Territory reference, nullable for unresolved legacy address.
- Address text and optional postal code.
- Structured components only where validated and operationally useful.

**resident_addresses**
- Internal UUID, tenant, resident and address references.
- Address type, valid-from/valid-to, verification status and source event.

Free-text legacy addresses must not be silently split into dusun/RW/RT without a reviewed rule and reconciliation.

### 3.5 Population events and corrections

**population_events**
- Internal UUID and tenant reference.
- Event type, event date and recorded timestamp.
- Status: draft, submitted, reviewed, approved, rejected or cancelled.
- Reason, source document/system reference.
- Created, reviewed and approved actors and timestamps.

**population_event_participants**
- Event, resident and participant-role references.

**population_event_evidence**
- Event and document references, evidence type and verification status.

The exact event types and approval rules must be derived from current regulations and village SOPs. Corrections should create a reviewable new version/event; avoid silent destructive overwrite.

### 3.6 Reference data

**reference_domains** and **reference_values**
- Domain, stable internal value code, display label, effective dates, active status, authority/source and version.
- Store the original SISDADUK code as a source-system value in a crosswalk, not as the new internal primary key.

**source_code_mappings**
- Source system, source domain, source code and source label.
- Target reference value.
- Mapping status, confidence, reviewer, review timestamp and evidence reference.

Unknown/retired codes go to a migration exception queue; never silently map them to a default.

### 3.7 Correspondence and immutable issuance

**letters**
- Internal UUID, tenant, letter type, optional resident reference.
- Status, draft payload and template version.
- Creator, submission timestamp and other timestamps.

**letter_approvals**
- Letter, step, decision, actor, reason and action timestamp.

**letter_issuances**
- Internal UUID, letter, official number, issue timestamp and issuer.
- Final document reference, content digest, signature method and signature reference.

An issued document is an immutable snapshot. Later corrections create a new controlled version or replacement workflow; they do not silently rewrite the issued file.

### 3.8 Citizen service requests and archive

**service_requests**
- Internal UUID, tenant, service type and non-enumerable tracking token.
- Protected requester contact details.
- Status, submission timestamp, assignee and close timestamp.
- Avoid sequential/publicly enumerable tracking IDs.

**service_request_events**
- Request status transitions, actor, timestamp, reason and internal/public visibility.

**documents**, **document_versions**, **document_links**
- Store metadata, storage key, checksum, media type, classification, uploader, timestamps and retention category.
- Keep file bytes in controlled object storage; never expose raw storage paths.
- Link documents to requests, population events, letters, meetings, legal products, or other records via explicit typed relationships or safe association tables.

## 4. Relationships (conceptual)

- One tenant owns one village workspace and many users, residents, territories, documents, letters, requests and audit events.
- One resident can have many identifiers over time, household memberships, addresses, event participations and letters.
- One household can have many memberships over time.
- Territories form a parent-child hierarchy; addresses point to a territory where known.
- Population events can involve multiple residents and evidence documents.
- Letters reference a resident and a versioned template; approval steps lead to a single issuance snapshot.
- Service requests have a sequence of status events and associated evidence.
- Every sensitive or official action emits an audit event.

## 5. Cross-cutting invariants

1. **Tenant isolation:** every tenant-owned entity has a tenant reference; foreign keys and policies prevent cross-tenant references.
2. **Server-side authorization:** UI hiding is not a security boundary. Enforce role/permission checks in API and database.
3. **No raw identifiers in logs:** mask NIK/KK; use non-reversible, keyed lookup tokens only if security review approves.
4. **History:** effective-dated memberships and addresses; versioned corrections; immutable issued snapshots.
5. **Provenance:** imported values retain source system, source record key, import batch, mapping version, and review status.
6. **Idempotent migration:** stable source keys and batch-scoped idempotency prevent duplicate imports.
7. **Least privilege:** separate resident search, sensitive identifier reveal, correction, approval, issuance, export and admin permissions.
8. **Audit:** log actor, tenant, action, entity, timestamp, outcome, reason and correlation ID; avoid copying sensitive payloads into audit messages.
9. **Retention:** retention and deletion follow verified legal schedules; no arbitrary purge of official records.
10. **Backup and recovery:** tenant-aware backups, tested restore, encryption and documented recovery objectives.

## 6. SISDADUK evidence-to-domain mapping (all preliminary)

| SISDADUK evidence | Proposed domain | Status |
|---|---|---|
| penduduk: 41 coded columns and CRUD query strings | Resident, household, address and possibly event domains | E1 only; exact field map unavailable |
| translate(code, txt, section) for AGAMA, PEKERJAAN, PENDIDIKAN | Reference data and source-code crosswalk | E1; code list and labels not fully profiled |
| dhkp: 15 coded columns | Unassigned pending UI/report usage and physical schema | Unknown |
| lainnya: 21 coded columns; category values include settings-like and security-sensitive names | Split only after review into settings/reference/security or other domains | High risk; do not import wholesale |
| F-1/F-2/KTP-named staging/query objects | Population-event forms, evidence and workflow staging | E1; persistence/lifecycle unknown |
| arsip dynamic CREATE statement | Archive/document domain candidate | E1; storage and retention unknown |
| DOCX tokens such as [c.e], [b.e], [c.j] with adjacent labels | Template rendering inputs | E2 label inference; resolver and source fields unverified |

No field-level source-to-target mapping is approved by this draft.

## 7. Migration architecture

### Phase A — inventory and protect
- Work from a verified copy of the source database.
- Hash source copy and record file format/version.
- Do not copy executables, passwords, licenses, or resident rows into Git.
- Obtain physical schema metadata through an authorized read-only route.

### Phase B — map and profile
- Create a field-level crosswalk with source table/column, source type, target entity/attribute, transformation, validation, sensitivity, confidence, evidence and reviewer.
- Profile only in an approved secure environment. Report aggregate counts and exceptions, not raw identifiers.
- Identify duplicates, invalid formats, unknown codes, orphan memberships and conflicting addresses.

### Phase C — dry-run
- Import into a separate staging tenant/database.
- Use idempotent source keys and batch IDs.
- Keep rejected/unmapped rows quarantined with reason.
- Validate counts and referential integrity; no production write.

### Phase D — reconcile and approve
- Reconcile source totals and target totals by category, with explainable exclusions.
- Village data owner reviews samples through masked UI.
- Require sign-off for mappings, transformations, exceptions and cutover.

### Phase E — cutover and rollback
- Freeze source changes for agreed cutover window or define a delta process.
- Take verified backup.
- Execute import once with recorded batch ID.
- Verify totals, samples, audit and service continuity.
- Roll back by reversing the isolated migration batch or restoring the target backup; never modify the original SISDADUK database.

## 8. Acceptance criteria before production schema approval

- [ ] Physical SISDADUK schema evidence (E3) or a documented reason why a particular mapping cannot be obtained.
- [ ] Every migrated field has an evidence reference and confidence rating.
- [ ] Unknown codes and malformed identifiers are quarantined, not silently coerced.
- [ ] Household and address histories are preserved.
- [ ] NIK/KK are encrypted, masked and purpose-authorized.
- [ ] Tenant isolation tests cover direct IDs, list/search, exports, files and background jobs.
- [ ] Role tests cover read, reveal, correct, approve, issue and export separately.
- [ ] Migration is idempotent and batch-reversible.
- [ ] Aggregate reconciliation and village-owner sign-off are recorded.
- [ ] Backup restoration is tested.

## 9. Immediate next work

1. Convert this logical model into an ER diagram and field-level dictionary after reviewing the legal and operational domain boundaries.
2. Build a traceable mapping template for the 41-column resident adapter, but leave source column names/meanings blank until proven.
3. Independently verify legal requirements for population registration, population administration, village records and personal-data protection.
4. Validate the proposed household/address/event model with Hendrosari operators before physical schema implementation.
