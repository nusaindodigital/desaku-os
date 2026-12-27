# DESAKU OS — Full Product Scope and Module Blueprint

**Version:** 0.2  
**Pilot:** Desa Hendrosari, Menganti, Gresik  
**Product promise:** Urusan Desa, Lebih Mudah.  
**Design principle:** Fitur lengkap di belakang, sederhana di depan.

This document reaffirms the original product scope. DESAKU OS is a village-government operating workspace, not a correspondence-only application. The modules below are a product scope baseline; individual legal forms, fields, deadlines and authority rules remain subject to current national/local legal verification and pilot-user validation.

## 1. Product-wide capabilities

These are platform capabilities shared across modules, not optional add-ons:
- Multi-tenant village workspaces and tenant isolation.
- Authentication, user membership, roles, permission matrix and delegated authority.
- Village profile, organization, officials, terms/assignments and territory configuration.
- Task inbox, workflow engine, status/assignment/due dates, notifications and escalation rules.
- Global permission-aware search.
- Configurable forms, reference data, document templates and numbering rules.
- Digital archive, versioning, metadata, retention and access logs.
- Reports, dashboards, export controls and data-quality indicators.
- Audit trail for sensitive reads, changes, approvals, exports and administrative actions.
- Public portal and assisted/offline service-counter workflows.
- AI assistant with citations, provenance, uncertainty disclosure and human approval.
- Import/export framework with preview, validation, duplicate detection, reconciliation and rollback.

## 2. Full module scope

| ID | Module | Main capabilities | Main outputs / linked records | Scope notes |
|---|---|---|---|---|
| M00 | Platform and tenant management | Tenant provisioning, subscription/status, village workspace, platform operations, feature flags, tenant configuration | Tenant and village configuration | Platform operators must not receive routine unrestricted access to resident data. |
| M01 | User, role and authority management | User invitations, approval, roles, granular permissions, organizational assignment, delegation, access review, account lifecycle | Memberships, roles, permission grants, delegation records | Role names must reflect legal organization; actions require explicit authority. |
| M02 | Village profile and government organization | Village identity, office profile, organization chart, officials, terms, appointment/delegation records, institutions | Village profile, organization, official assignment records | Effective-dated and traceable. |
| M03 | Territory and regional structure | Dusun/RW/RT hierarchy, territory codes, boundaries/optional maps, effective dates, assignment of officials | Territory register and maps | Do not infer administrative boundaries from unverified data. |
| M04 | Population and family administration | Resident profiles, household/KK references, household membership, identity/document verification, family relationships, address history, population events and corrections | Resident/family records, mutation/event registers, demographic statistics | Respect Dukcapil authority; no unsupported SIAK integration claim. Protect NIK/KK. |
| M05 | Public service and citizen requests | Service catalog, online application, assisted counter, requirements, attachments, tracking, correction, assignment, decision and delivery | Service requests, tracking, service metrics | Smartphone is not mandatory; only applicant-safe status is public. |
| M06 | Correspondence and official documents | Letter catalog, templates, autofill, preview, validation, numbering, approval, authorized signature/TTE reference, QR verification, issuance and archive | Drafts, approvals, issued immutable documents | Not the whole product; one connected module. AI cannot approve or sign. |
| M07 | General administration and registers | Incoming/outgoing correspondence agenda, general registers/books, activity registers, office administration, controlled numbering and reports | Register entries, agenda books, administrative reports | Exact registers/formats must be mapped to current rules and local SOP. |
| M08 | Meetings and deliberations | Agenda, invitations, invitees, attendance, agenda items, minutes, decisions, action owners, follow-up and approval | Meeting files, attendance, minutes, decision/action register | QR attendance optional; manual fallback. |
| M09 | Planning and development documentation | RPJMDes/RKPDes documentation, proposals, priorities, deliberation results, activity plans, indicators, progress evidence and versioning | Planning documents, deliberation linkage, progress reports | No APBDes ledger or financial accounting; no hard-coded cycle before legal verification. |
| M10 | Village legal products and decisions | Perdes, Perkades, village-head decisions, drafts, legal review, harmonization workflow, approval, promulgation/publication, version and status | Legal-product register and authoritative document versions | Legal validation and official authority required. |
| M11 | Asset inventory | Asset register, category, source/acquisition reference, location, custodian, condition, photos, movement, inspection and supporting documents | Asset inventory, movement history, inventory reports | Inventory only; no depreciation/accounting/financial ledger unless separately authorized and scoped. |
| M12 | Social assistance administration | Program catalog, eligibility/recipient records, proposal, verification, review, decision, distribution evidence and complaints | Program/recipient register, verification trail, reports | Highly restricted personal data; avoid public recipient disclosure. Does not execute financial payments. |
| M13 | Village personnel administration | Personnel profiles, positions, appointment/term history, attendance/leave if authorized, training, documents and performance administration | Personnel register, term/assignment history, administrative reports | Access restricted; employment/health-related data minimized. |
| M14 | BPD and village institutions | BPD membership/terms, institution profiles, meetings, proposals, oversight records, recommendations and follow-up | Institutional records, meeting and oversight register | Separate institutional permissions and confidential materials. |
| M15 | Digital archive and records management | Repository, metadata, classification, version, retention schedule, access class, search, disposition workflow and legal hold | Official archive, access and retention logs | Apply verified ANRI/local schedules; never invent retention periods. |
| M16 | Public information and village portal | Public profile, approved announcements, public documents, information requests, disclosure review, redaction and publication history | Public pages, information request records, publication register | Public/private classification and PDP review before publication. |
| M17 | Reports and analytics | Population aggregates, service performance, correspondence volumes, meeting follow-up, planning progress, asset inventory and operational dashboards | Permission-filtered reports and exports | Aggregate by default; no unrestricted personal-data export. |
| M18 | AI assistant and knowledge center | Regulatory search with citations, drafting, summarization, data-quality hints, document classification suggestions and natural-language help | Drafts, cited answers, review tasks and provenance | AI is assistive only; never invent records/laws or execute official decisions. |
| M19 | Integration and data exchange | Controlled CSV/XLSX/PDF imports/exports, schema validation, API registry, job monitoring, reconciliation and connector governance | Import batches, exports, integration logs and exceptions | Siskeudes, Dukcapil/SIAK, Prodeskel or other integrations only after official authorization and documented contract. |

## 3. Cross-module journeys

1. **Resident data to service:** verified resident/family record → service request → staff review → missing evidence/correction → decision → delivery → archive.
2. **Resident data to letter:** resident record → letter draft → validation → approval → authorized issuance/signature → immutable archive → QR verification where appropriate.
3. **Meeting to planning:** meeting invitation → attendance → minutes → decisions/action owners → planning document linkage → progress evidence → report.
4. **Village legal product:** initiative → draft → legal review → authorized approval → promulgation/publication → versioned archive.
5. **Asset lifecycle:** inventory entry → evidence → location/custodian → inspection → movement/update → reconciliation report.
6. **Social assistance administration:** program setup → proposed recipient → eligibility verification → authorized decision → distribution evidence → complaint/appeal → restricted report.
7. **Personnel and authority:** official appointment → effective-dated position → role/delegation assignment → task routing → end-of-term revocation and archival history.
8. **Public information:** draft content → disclosure/privacy review → authorized publication → information request → response/redaction → archive.

## 4. Navigation model

Primary navigation is intentionally limited to user-facing work areas:
- Beranda
- Pelayanan
- Penduduk
- Pemerintahan
- Administrasi
- Perencanaan
- Aset
- Arsip
- Laporan
- Pusat Bantuan

Detailed features appear contextually within each work area. Pengaturan is available only to authorized administrators. BPD, personnel, legal products and institutions may be nested under Pemerintahan/Administrasi based on pilot usability tests. This avoids a first-level menu with twenty modules while preserving the full capability scope.

## 5. Delivery sequence (dependency-led, not feature deletion)

### Foundation gate
- Tenant/user/role/permission, village profile, organization and territory.
- Audit, secure file handling, task/workflow primitives, notification preferences.
- Reference-data and template configuration.
- Database isolation and security test harness.

### Pilot operations gate
- Resident/family administration with privacy controls and import reconciliation.
- Public/assisted service request workflow.
- Correspondence and general administration registers.
- Archive and document lifecycle.
- Meeting and deliberation records.

### Governance and planning gate
- Planning documentation, legal products, BPD and village institutions.
- Personnel administration and asset inventory.
- Social assistance administration.
- Public information portal and reporting.

### Intelligence and ecosystem gate
- AI regulatory knowledge center and drafting assistance.
- Approved data exchange/integrations.
- Advanced analytics and regional aggregation only with governance agreements.

All modules remain in the product roadmap. Sequence reflects prerequisites, legal risk and operational value; it does not narrow the intended product to correspondence.

## 6. Explicit exclusions

- Village financial accounting, APBDes execution ledger, cashbook, payment processing or Siskeudes replacement.
- Unapproved direct connection to Dukcapil/SIAK or other government systems.
- Automatic legal approval, official signing or eligibility decisions by AI.
- Public exposure of restricted resident, social-assistance, personnel or BPD data.
- Features included solely because competitors advertise them, without validated operational/legal value.

## 7. Module acceptance gate

Every module must have:
- A documented user/problem and responsible role.
- Verified legal basis or explicit “not legally mandated / optional operational support” status.
- Workflow and status model.
- Data dictionary, sensitivity classification and retention source.
- Permission matrix and tenant-isolation tests.
- UX acceptance criteria and accessibility checks.
- Audit and recovery behavior.
- Import/export and integration boundary.
- Pilot-user sign-off before production.
