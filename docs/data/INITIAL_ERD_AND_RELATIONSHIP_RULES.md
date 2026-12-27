# DESAKU OS — Initial ERD and Relationship Rules

**Status:** logical ERD draft, not executable DDL  
**Version:** 0.1  
**Scope:** tenant, village, resident, household, territory, population events, documents, correspondence, service requests and audit  
**Important:** all entities/relationships are proposals. Legal and operational validation is still required. SISDADUK source mappings remain unverified.

## 1. ERD (logical)

~~~mermaid
erDiagram
  TENANTS ||--|| VILLAGES : owns
  TENANTS ||--o{ USER_MEMBERSHIPS : has
  TENANTS ||--o{ RESIDENTS : scopes
  TENANTS ||--o{ HOUSEHOLDS : scopes
  TENANTS ||--o{ TERRITORIES : scopes
  TENANTS ||--o{ DOCUMENTS : scopes
  TENANTS ||--o{ LETTERS : scopes
  TENANTS ||--o{ SERVICE_REQUESTS : scopes
  TENANTS ||--o{ AUDIT_EVENTS : scopes

  RESIDENTS ||--o{ RESIDENT_IDENTIFIERS : has
  RESIDENTS ||--o{ HOUSEHOLD_MEMBERSHIPS : joins
  HOUSEHOLDS ||--o{ HOUSEHOLD_MEMBERSHIPS : contains
  RESIDENTS ||--o{ RESIDENT_ADDRESSES : has
  ADDRESSES ||--o{ RESIDENT_ADDRESSES : assigned
  TERRITORIES ||--o{ TERRITORIES : parent_of
  TERRITORIES ||--o{ ADDRESSES : locates

  POPULATION_EVENTS ||--o{ POPULATION_EVENT_PARTICIPANTS : includes
  RESIDENTS ||--o{ POPULATION_EVENT_PARTICIPANTS : participates
  POPULATION_EVENTS ||--o{ POPULATION_EVENT_EVIDENCE : supported_by
  DOCUMENTS ||--o{ POPULATION_EVENT_EVIDENCE : evidence

  RESIDENTS ||--o{ LETTERS : subject_of
  LETTERS ||--o{ LETTER_APPROVALS : reviewed_by
  LETTERS ||--o| LETTER_ISSUANCES : issued_as
  DOCUMENTS ||--o{ LETTER_ISSUANCES : final_file

  SERVICE_REQUESTS ||--o{ SERVICE_REQUEST_EVENTS : progresses
  SERVICE_REQUESTS ||--o{ SERVICE_ATTACHMENTS : has
  DOCUMENTS ||--o{ SERVICE_ATTACHMENTS : attachment

  USER_MEMBERSHIPS ||--o{ AUDIT_EVENTS : actor
~~~

## 2. Relationship and integrity rules

### Tenant boundary
- Every tenant-owned table carries a non-null tenant_id, except explicitly global reference catalogs.
- Composite foreign keys should include tenant_id where appropriate, so a resident from tenant A cannot be linked to a household, letter, or document link in tenant B.
- Database row-level security is necessary but not sufficient by itself: API authorization, background jobs, storage access and exports must also enforce tenant scope.
- Tenant identifiers must be derived from authenticated membership, not trusted from request payloads.

### Resident and household
- Resident UUID is the internal identity; NIK is not a primary key.
- NIK and KK are protected identifier records, encrypted at rest and masked by default.
- Household membership is effective-dated. Historical memberships remain available to authorized roles.
- Enforce at most one active household-head membership per household unless an approved policy explicitly says otherwise.
- Prevent or flag overlapping active household memberships for the same resident; exceptional cases require review.

### Territory and address
- Territory is a tenant-scoped hierarchy with constrained types and cycle prevention.
- Address text may remain unresolved where legacy information is ambiguous; do not infer RT/RW/dusun from free text without a reviewed mapping.
- Resident address assignments are effective-dated and preserve provenance.

### Events and corrections
- Population events use explicit status transitions and authorized review.
- An event may involve multiple residents, so participants are modeled separately.
- Evidence is stored as controlled document references, not embedded raw files in resident rows.
- Approved corrections are auditable and versioned. Do not silently overwrite issued document snapshots.

### Documents and official records
- Documents have classification, retention category, checksum, uploader and tenant scope.
- Issuance points to a final immutable document version.
- A file link must be authorized by checking both the owning record and tenant before download.
- Avoid publicly enumerable document IDs or storage paths.

## 3. Suggested uniqueness and indexing (provisional)

These are design candidates, not final constraints:
- user_memberships: unique (tenant_id, user_id) where membership is active, subject to multi-role model.
- resident_identifiers: unique (tenant_id, identifier_type, lookup_token) only for verified active identifiers, subject to legal/business rules and duplicate-resolution workflow.
- household_memberships: index (tenant_id, household_id, valid_to) and (tenant_id, resident_id, valid_to).
- resident_addresses: index (tenant_id, resident_id, valid_to).
- population_events: index (tenant_id, event_type, event_date, status).
- letters: index (tenant_id, status, created_at) and (tenant_id, resident_id, created_at).
- service_requests: unique random tracking token; index (tenant_id, status, submitted_at).
- audit_events: index (tenant_id, entity_type, entity_id, occurred_at); consider partitioning only after volume evidence.

Never index or expose raw NIK/KK in ordinary application search. Any keyed lookup token design needs cryptographic review and key rotation.

## 4. Unresolved architecture decisions

- Whether a village is exactly one tenant in every commercial/operational case, or whether an organization may administer multiple villages.
- How platform operators are represented without giving them implicit access to resident data.
- Whether reference catalogs are global, jurisdiction-specific, or versioned by source authority.
- How public portal identities and assisted-counter requests are represented.
- Document storage provider, encryption, malware scanning, retention and backup architecture.
- Exact data retention, archival and deletion policy.
- Required constraints for official population identifiers and household membership.

## 5. Acceptance tests to implement with the schema

1. Cross-tenant foreign-key attempts fail.
2. A user cannot read another tenant's resident by guessing a UUID.
3. A user cannot download a document from another tenant by changing the storage key or document ID.
4. A resident correction creates an auditable version/event.
5. A historical household membership remains queryable to authorized roles.
6. Concurrent updates cannot create two active household heads unintentionally.
7. An issued letter snapshot cannot be modified by ordinary update APIs.
8. Public tracking tokens cannot be enumerated.
9. Audit events do not contain raw NIK, KK, passwords or full sensitive payloads.
10. Background jobs and exports enforce the same tenant boundaries as interactive APIs.

## 6. Next gate

Do not create production SQL migrations from this logical diagram until:
- legal mapping is updated from authoritative current texts;
- roles and approval authority are validated with the pilot village;
- security threat model is reviewed;
- source data mappings have evidence and confidence;
- schema tests are designed alongside implementation.
