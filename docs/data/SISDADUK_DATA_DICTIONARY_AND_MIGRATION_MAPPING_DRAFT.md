# DESAKU OS — SISDADUK Data Dictionary & Migration Mapping (Draft 0.1)

**Status:** Design draft; not an executable migration specification.  
**Source:** Static analysis of the user-supplied SISDADUK 3.0.1.3 package, recorded in [SISDADUK static reconstruction](../research/SISDADUK_STATIC_SCHEMA_RECONSTRUCTION.md).  
**Scope:** Resident and household data migration into DESAKU OS.  
**Privacy:** No real resident records, NIK, KK, credentials, serial values, or source database are included.

## 1. Decision summary

SISDADUK is evidence of an existing village population-data workflow, not a schema that DESAKU OS should copy. The available static evidence identifies a 41-column `penduduk` insert/select, a 15-column `dhkp` insert, a 21-column `lainnya` insert, reference lookups, family-card workflows, population forms, and report staging objects.

The physical Access catalogue has **not** been decoded. Consequently, every legacy field mapping remains unverified until the database schema and form/report bindings are inspected. Do not write a production importer against guessed column meanings.

DESAKU OS should use a descriptive, normalized, tenant-scoped model with explicit provenance, review, event history, and controlled migration batches.

## 2. Evidence and confidence vocabulary

| Label | Meaning | Permitted use |
|---|---|---|
| E1 — Static code evidence | SQL/string or resource text directly observed in the supplied binaries | Record the observed identifier/count/query; do not claim runtime success |
| E2 — UI/report binding evidence | Form control, report field, or template binding mapped to a label | Candidate field meaning; verify against physical schema |
| E3 — Physical schema evidence | Actual Access table/column/type/index/relationship metadata | May define source structure |
| E4 — Anonymized data profiling | Counts, nulls, duplicates, code distributions on a protected copy | May inform validation and migration rules |
| E5 — Reconciled pilot | Authorized sample migrated and reconciled by village data owner | May approve operational mapping |
| P — Proposed target design | DESAKU OS domain design, not a claim about SISDADUK | Use as design proposal only |

Confidence must be assigned per field and per transformation, not once for an entire table.

## 3. Legacy source inventory

| Legacy object | Current evidence | Confidence | Open question |
|---|---|---|---|
| `penduduk` | INSERT and SELECT list 41 coded columns, `b`–`z` and `aa`–`ap` | E1 | Physical types, keys, exact labels, nullability, indexes, constraints |
| `dhkp` | INSERT lists 15 coded columns, `b`–`p` | E1 | Exact meaning and whether it is master, event, or report data |
| `lainnya` | INSERT lists 21 columns, `a`–`u`; category filters include `pejabat`, `pass`, `version` | E1 | Whether it mixes settings, credentials, reference data, or other records |
| `translate` | `code`, `txt`, `section`; observed sections AGAMA, PENDIDIKAN, PEKERJAAN | E1 | Complete code sets, uniqueness, historical code changes |
| `arsip` | Dynamic CREATE statement with counter key and generic string fields | E1 | Whether the object is persisted, what it archives, retention and access rules |
| Form/report staging names | Names include F-1 and KTP-related objects | E1 | Physical persistence, concurrency, lifecycle, source bindings |

**Important:** Code-level object names are not proof that all objects physically exist in the supplied database. Some may be temporary or dynamically created.

## 4. Proposed DESAKU OS canonical domains

The following is a target-domain proposal, not a reconstruction of SISDADUK columns.

### 4.1 Resident identity — `residents`

Suggested attributes:
- Internal UUID primary key.
- Tenant/village scope.
- NIK encrypted at rest; searchable only through a keyed, access-controlled lookup token where justified.
- Display name and verified name components.
- Birth place/date with field-level access policy.
- Sex and other legally required identity attributes only where the applicable source and legal basis are verified.
- Religion, education, occupation and other classifications as foreign keys to versioned reference tables.
- Record status and verification status.
- Created/updated actor and timestamps.

Do not expose raw NIK in ordinary list/search results. Mask by default and audit authorized full-value access.

### 4.2 Household and membership — `households`, `household_memberships`

Suggested attributes:
- Household internal UUID.
- KK number protected as sensitive data.
- Membership links resident to household.
- Relationship-to-household-head as a controlled reference.
- Effective-from/effective-to dates.
- Membership status and evidence/source.
- Change reason, reviewer and audit metadata.

Do not make a family card number the primary key. People may move between households; preserve history instead of overwriting the previous relationship.

### 4.3 Address and territory — `resident_addresses`, `territories`

Suggested attributes:
- Address record and effective period.
- Dusun, RW, RT and administrative area references.
- Address verification state and source.
- Previous address history retained where lawful and necessary.

Do not infer territory from free-text address when an authoritative territory reference exists.

### 4.4 Population events — `population_events`

Suggested event types (subject to legal and operational validation):
- Birth, death, arrival, departure, household formation/change, identity correction, and other locally required events.
- Event date, recorded date, source document/evidence, affected resident(s), reviewer, approval status and resulting changes.

Events should be append-only or correction-versioned. A current resident status must be explainable from approved events and corrections.

### 4.5 Reference data — `reference_codes`

Suggested attributes:
- Domain/section, stable internal code, label, effective dates, source authority, active status and version.
- Preserve the original SISDADUK code as a source-system value during migration.
- Map legacy values to target values through an explicit, reviewable crosswalk.

Do not silently translate unknown or retired values to a convenient default.

## 5. Preliminary mapping matrix

| Legacy evidence | Candidate target | Mapping status | Required proof before implementation |
|---|---|---|---|
| `penduduk` 41 coded fields | `residents`, `household_memberships`, `resident_addresses`, possibly `population_events` | Unmapped | E2 form/report bindings plus E3 schema |
| `dhkp` 15 coded fields | Unknown; do not assign a target table yet | Unmapped | Table metadata, UI labels, report usage |
| `lainnya` 21 coded fields | Split into settings/reference/security domains only after inspection | Unmapped; high sensitivity | Schema and category-level record profiling; never migrate secrets by default |
| `translate` code/label/section | `reference_codes` | Candidate | Full distinct code list, duplicates, effective dates, official crosswalk |
| F-1/KTP staging objects | Document application payloads or temporary export staging | Unmapped | Determine if persisted; inspect report bindings and lifecycle |
| `arsip` | Document archive metadata only if confirmed | Unmapped | Physical schema, usage, retention and access review |

No source field is approved for automated migration in this draft.

## 6. Migration pipeline (proposed)

1. **Source preservation:** keep the original package read-only; record cryptographic hashes and custody metadata.
2. **Safe copy:** create a separate working copy; never operate on the only original.
3. **Schema-only extraction:** export table names, columns, types, indexes, relationships and constraints. Do not export personal values for this step.
4. **Binding reconstruction:** map coded columns to form labels, report fields and validation logic.
5. **Anonymized profiling:** on an authorized copy, profile nulls, duplicates, invalid formats, code frequencies and household references. Remove direct identifiers before sharing results.
6. **Crosswalk approval:** village data owner reviews every legacy-to-target field and code mapping.
7. **Dry-run import:** import to an isolated staging tenant with synthetic or anonymized data; produce row-level outcomes without exposing sensitive values.
8. **Reconciliation:** compare source/target totals by approved dimensions, rejected rows, duplicate candidates and household membership. Never rely on one aggregate count alone.
9. **Controlled pilot:** small authorized batch, human review, rollback rehearsal and documented sign-off.
10. **Production cutover:** only after legal basis, access controls, backup/restore, incident response, and reconciliation acceptance are signed off.

## 7. Validation and exception handling

Every imported row must end in one of these explicit states:
- `accepted`: all required mappings and validations pass.
- `needs_review`: ambiguous identity, code, household link, or conflicting source values.
- `rejected`: structurally invalid or legally impermissible data.
- `duplicate_candidate`: possible match requiring authorized human resolution.

Minimum checks:
- Source row identifier retained for traceability, but never used as the target primary key.
- Required-field and format checks based on verified rules.
- Duplicate detection that does not automatically merge people.
- Household head/member consistency and orphan relationship checks.
- Reference-code resolution with unknown values quarantined.
- Date and event chronology checks.
- Sensitive data masking in logs and error reports.
- Idempotent batch execution and resumability.
- Explicit rollback/reversal plan; never delete source records as part of import.

## 8. Security and governance gates

Before any real-data migration:
- Confirm lawful purpose and authority for each data category.
- Establish controller/processor responsibilities and access roles.
- Use encryption in transit and at rest; protect keys separately.
- Enforce tenant isolation in database policies and server-side authorization.
- Restrict raw NIK/KK access to specific tasks and roles; log reads, exports and changes.
- Prohibit real SISDADUK database, spreadsheets, credentials, serial values or unredacted exports in public GitHub/issues.
- Define retention, correction, subject-rights handling, incident response and backup restoration.
- Verify the current legal requirements and local government agreements; this document is not a legal opinion.

## 9. Acceptance criteria for a migration-ready specification

- [ ] Physical Access schema extracted and independently checked.
- [ ] Every legacy field has a label, type, nullability and evidence reference.
- [ ] Every target mapping has a named reviewer and confidence level.
- [ ] Unknown codes and ambiguous identities are quarantined, not guessed.
- [ ] Anonymized profiling report is complete.
- [ ] Synthetic-data dry run passes validation and idempotency tests.
- [ ] Tenant isolation and role access tests pass.
- [ ] Backup restoration and rollback rehearsal pass.
- [ ] Source-to-target reconciliation is signed off by the authorized village data owner.
- [ ] Legal/privacy review and operational approval are documented.

## 10. Immediate blocker and next evidence needed

The immediate blocker is **physical Access schema extraction**. Static SQL strings cannot tell us the true column types, keys, constraints or complete field meanings.

The safest next evidence is a schema-only export from a read-only copy of `sisdaduk301.db`. It should contain metadata only—not resident rows, NIK, KK, names, addresses, passwords or serial/license values. Once that is available, this draft can be upgraded into a field-level mapping specification.

**Conclusion:** DESAKU OS will preserve the useful population and household workflows evidenced in SISDADUK while adopting a safer, clearer, auditable data model. No production migration should begin until the physical schema and field mappings are verified.


## 11. New E2 evidence — Word template bindings

A separate static review of bundled DOCX templates found human-readable label/token pairings. See [SISDADUK Word Template Binding Findings](../research/SISDADUK_WORD_TEMPLATE_BINDING_FINDINGS.md).

Candidate mappings observed:
- `[c.e]` → full name.
- `[c.m]` → place of birth.
- `[c.n]` → date of birth.
- `[c.p]` → sex.
- `[c.q]` → religion.
- `[c.s]` → occupation.
- `[c.j]` → address.
- `[c.k]` / `[c.l]` → RT / RW.
- `[b.e]` / `[b.f]` / `[b.g]` → village / subdistrict / regency profile values.

These are template token bindings, not verified Access column mappings. The token resolver must be traced before any source-field mapping is approved. Some regional example DOCX files contain populated personal data; their values were excluded from the research report.

