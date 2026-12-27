# DESAKU OS — Three-Workflow Interaction Blueprint (Draft)

**Status:** Product design draft — pending legal mapping and field validation  
**Pilot context:** Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik  
**Product principle:** Fitur lengkap di belakang, sederhana di depan.  
**Scope note:** This document defines interaction behavior, not a final legal SOP. Approval authority, mandatory fields, numbering rules, retention, and signature requirements must be confirmed against current national and local rules before production.

## 1. Design objectives

The first usable release should make three frequent tasks understandable to a village operator without requiring the operator to understand database tables or internal system states:

1. Create and issue an authorized village letter.
2. Find a resident/family record and submit a controlled correction.
3. Receive, verify, process, and close a citizen service request.

The interface must show the current status, the responsible role, the next action, and any blocker. Save-and-resume is required for unfinished work. A user must never be able to bypass an approval or signature requirement merely because a button is visible.

## 2. Shared interaction patterns

### 2.1 Workspace

The signed-in workspace opens on **Pekerjaan Saya**, not a module directory. It contains:
- Tasks assigned to the current user.
- Items waiting for the user's review or approval.
- Drafts recently edited by the user.
- Today's agenda and due dates, if available.
- Quick actions allowed by the user's permissions.

Each task row should display: task title, resident/request reference where appropriate, current status, assigned role/person, age or due date, and one clear next action.

### 2.2 Status vocabulary

Use plain Indonesian labels consistently. Proposed states:
- **Draf** — not yet submitted.
- **Menunggu pemeriksaan** — submitted and awaiting a designated reviewer.
- **Perlu perbaikan** — returned with a reason and requested changes.
- **Menunggu persetujuan** — complete and awaiting an authorized approver.
- **Disetujui** — approved, but not necessarily issued or signed.
- **Siap diterbitkan** — all required checks are complete.
- **Diterbitkan** — final document issued; immutable issued snapshot exists.
- **Ditolak** — rejected with reason and actor recorded.
- **Dibatalkan** — cancelled with reason and actor recorded.
- **Diarsipkan** — retained in archive under applicable access and retention rules.

Do not collapse approval, signature, issuance, and archive into one ambiguous “Selesai” state. Configure the exact transitions per document/service type after legal review.

### 2.3 Common controls

- Autosave or explicit save with visible saved timestamp.
- Draft recovery after navigation or session interruption.
- Inline validation next to the field; summary of blockers at top.
- Confirmation before irreversible actions.
- Every correction, status transition, approval, download of sensitive records, and access denial is auditable.
- No hard deletion of issued records from normal user workflows.
- Sensitive identifiers (NIK/KK) are masked by default and revealed only with an explicit permission and purpose.
- Search results reveal the minimum information needed to distinguish matching residents.
- Do not place full NIK, KK, or sensitive personal data in URLs, analytics, logs, or notification previews.

## 3. Workflow A — Create and issue a village letter

### A1. Entry points

- Quick action: **Buat Surat**.
- From a resident profile: **Buat surat untuk penduduk ini**.
- From a citizen request: **Proses permohonan** (only if the request type maps to an available letter workflow).

The system must preserve the originating request/resident context and avoid asking the operator to re-enter known data.

### A2. Screen sequence

**Screen 1 — Pilih jenis surat**
- Show only letter types available to the user's village and role.
- Search by common name and category.
- Each item shows a short purpose and whether additional requirements are commonly needed.
- Do not show disabled/obsolete templates as selectable.

**Screen 2 — Pilih penduduk**
- Search by name, masked NIK, or family reference according to permission.
- Disambiguate duplicate names using minimum necessary attributes (for example, dusun/RT and masked identifier).
- Show a concise resident confirmation card.
- If the person is not found, offer a controlled “data penduduk belum ditemukan” path; do not silently create a duplicate resident.

**Screen 3 — Lengkapi data yang belum tersedia**
- Prefill fields from the authoritative resident/family record.
- Mark each field as sourced from resident data, entered for this letter, or derived.
- Ask only for missing information required by the selected letter.
- Do not allow an operator to overwrite master population data from the letter form. Provide a separate correction request/action.
- Where evidence is required, show the requirement and attach/upload control; legal basis and accepted evidence must be configured per letter type after verification.

**Screen 4 — Periksa dan pratinjau**
- Display a completeness checklist and a readable document preview.
- Validate required fields, date formats, numbering configuration, template version, and any configured cross-field rules.
- Clearly identify warnings versus blocking errors.
- The preview must identify draft status and must not look like an issued official document.

**Screen 5 — Simpan atau ajukan**
- **Simpan draf** keeps the work private to authorized users and allows resumption.
- **Ajukan pemeriksaan/persetujuan** routes to the configured role and records the submission snapshot.
- Require a reason when returning or rejecting.
- The submitting operator cannot approve their own work unless a documented policy explicitly permits it; default policy is separation of duties.

**Screen 6 — Review and approval**
- Reviewer sees the document, source data, attachments, validation results, and change history.
- Reviewer can approve, return for correction, or reject with a mandatory reason.
- Approver identity and timestamp are recorded.
- Approval does not automatically mean the document is signed or issued.

**Screen 7 — Signature/issuance and archive**
- Show only the legally and operationally authorized signature/issuance method.
- If electronic signature integration is not configured and authorized, do not simulate a digital signature; use the approved offline process and record its status honestly.
- On issuance, create an immutable final document snapshot with template version, numbering, issuer/approver, timestamps, and integrity metadata.
- Store the final document and related evidence in the archive with access controls and retention classification.
- Allow authorized users to download or print; log sensitive downloads.

### A3. Permission boundaries

- Operator: search permitted residents, prepare drafts, attach evidence, submit, respond to returned corrections.
- Reviewer/secretary role: inspect, return, and recommend/approve only if delegated.
- Head of village or other authorized official: approve/sign/issue only within verified authority and configured delegation.
- Archive manager: classify and manage archival metadata; cannot alter the content of an issued snapshot.
- Platform administrator: technical administration only; no routine access to resident content by default.

Exact role mapping must be validated against village organizational structure and written delegation.

### A4. Acceptance tests

1. An operator can create a draft for an existing resident without retyping resident master data.
2. A duplicate-name search presents enough masked context to select the correct person without exposing full identifiers.
3. Missing required data blocks submission and identifies the exact fields.
4. A letter draft cannot modify the master resident record.
5. An operator without approval permission cannot approve by direct URL/API request.
6. A returned letter requires a reason and returns to an actionable correction state.
7. A reviewer can see source values, entered values, attachments, and change history.
8. A draft preview is visibly marked as draft and cannot be mistaken for an issued letter.
9. Issuance creates a stable final snapshot; later template edits do not rewrite previously issued documents.
10. Unauthorized users cannot view/download the letter or its attachments, including by guessing an ID.
11. Every approval, rejection, return, issuance, and sensitive download creates an audit event.
12. If electronic signature is not configured, the UI does not claim that a digital signature has been applied.

## 4. Workflow B — Find a resident/family and correct data safely

### B1. Entry points

- Menu **Penduduk** → **Cari penduduk**.
- From a letter workflow when data is missing or appears incorrect.
- From a service request that requires identity verification.

### B2. Search and result list

Search fields are permission-aware:
- Name.
- NIK (masked or partial search where technically safe).
- Family/KK reference.
- Dusun, RW, RT.
- Other approved local identifiers.

Results should show minimum identifying context: name, masked NIK, family head/relationship where permitted, and dusun/RT. Avoid exposing full household membership in broad search results.

### B3. Resident profile

Use clear sections:
- Identitas dasar.
- Keluarga/relasi rumah tangga.
- Alamat dan wilayah.
- Status/keterangan kependudukan.
- Riwayat perubahan.
- Dokumen pendukung (restricted).

Show data provenance where available: source, last update, updater, and verification status. Distinguish “data tercatat” from “data telah diverifikasi”. The product must not claim that its records are synchronized with Dukcapil unless an authorized integration and agreement actually exist.

### B4. Correction journey

1. User selects **Ajukan perubahan data**.
2. User selects the field(s) to correct and enters proposed value(s).
3. System displays current value and proposed value side by side.
4. User supplies a reason and supporting evidence where required by configured policy.
5. System checks required fields, formats, duplicates, and consistency rules.
6. Request is submitted to an authorized verifier.
7. Verifier reviews evidence and change history, then approves or returns/rejects with reason.
8. Approved changes update the authoritative record through a controlled transaction and append a non-destructive history event.
9. Linked workflows should use the new value only after the correction is approved; already issued documents remain unchanged.

Do not expose a generic edit button to every operator. Do not overwrite source history. Do not infer legal identity facts from AI or fuzzy matching.

### B5. Acceptance tests

1. Search results are scoped to the user's village/tenant and permitted wilayah.
2. Full NIK is masked by default; reveal is permission-checked and audited.
3. Duplicate candidates are not automatically merged.
4. A correction records old value, proposed value, reason, submitter, reviewer, evidence reference, and timestamps.
5. Unauthorized users cannot update a resident through UI, API, or direct object reference.
6. A pending correction does not silently replace the current authoritative value.
7. Approval updates the record atomically and preserves the prior value in history.
8. A rejected/returned correction does not change the authoritative record.
9. A letter already issued remains an immutable snapshot after resident data changes.
10. Exports and reports follow the same permission and masking rules as the profile screen.

## 5. Workflow C — Receive and process a citizen service request

### C1. Channels

Potential channels:
- Public service portal.
- Assisted counter entry by an authorized operator.
- Internal handoff from another workflow.

Channel availability is configuration-dependent. Do not require residents to have a smartphone or account to access assisted counter service.

### C2. Public request journey

**Screen 1 — Pilih layanan**
- Show only services published by the village.
- Explain purpose, requirements, expected next step, and whether the request can be submitted online.
- Avoid promising a completion time unless the village has approved and can meet the service standard.

**Screen 2 — Identitas dan kontak**
- Collect only the minimum data needed for the service.
- Explain why each sensitive field is required.
- Verify identity through an approved method; do not treat possession of a phone number alone as proof of legal identity.
- Provide privacy notice and contact for assistance.

**Screen 3 — Persyaratan**
- Show a checklist before upload.
- Support assisted submission for residents who cannot upload documents.
- Validate file type/size and scan uploads for malware in the backend.
- Do not expose uploaded evidence through public URLs.

**Screen 4 — Tinjau dan kirim**
- Show a summary and consent/acknowledgement where appropriate.
- Generate a non-guessable tracking code.
- Do not expose NIK or sensitive personal details in the tracking code.

**Screen 5 — Status permohonan**
- Show status, last update, requested follow-up, and safe contact channel.
- Public tracking must disclose only information belonging to that request and must resist enumeration.
- Provide an assisted counter route if the resident loses the tracking code.

### C3. Staff processing journey

1. New request appears in a role-scoped inbox.
2. Operator checks completeness and identity evidence.
3. If incomplete, return with a clear checklist; do not silently reject.
4. If complete, assign a responsible role and next action.
5. If a letter is needed, start Workflow A while retaining the request relationship.
6. Reviewer/authorized official completes the required approval/signature/issuance process.
7. Operator marks the request fulfilled only after the service output is actually delivered or made available through the approved channel.
8. Close the request with completion timestamp, delivery method, and reference to the issued artifact.
9. Keep request and document archive linked but apply their own access and retention rules.

### C4. Acceptance tests

1. Public service catalog shows only active, published service types.
2. A resident can submit through an assisted operator without creating a public account.
3. A request receives a non-sequential, non-guessable tracking identifier.
4. Tracking access does not reveal another resident's request by changing an ID.
5. Incomplete requests are returned with a specific checklist and reason.
6. Staff inbox is scoped by tenant, role, and assigned wilayah where applicable.
7. A request linked to a letter can be traced to the letter's current state without duplicating resident data.
8. A request cannot be marked fulfilled before a required output exists or an authorized exception is recorded.
9. Delivery method and completion timestamp are recorded.
10. Uploaded evidence is private, access-controlled, and malware-scanned before processing.
11. Resident-facing notifications do not contain full NIK, KK, or sensitive document content.
12. A resident without internet access has an equivalent assisted service path.

## 6. Cross-workflow security and tenant-isolation tests

These are release-blocking tests, not optional polish:

- Tenant A cannot read, update, search, export, or infer Tenant B records through any endpoint, report, storage object, or background job.
- Role checks are enforced server-side; hiding a button is not authorization.
- Direct object reference/IDOR tests cover residents, family records, letters, attachments, requests, exports, and audit events.
- Mass-assignment tests ensure clients cannot set protected fields such as tenant_id, approval status, issuer, or audit actor.
- Session, password reset, MFA, and privilege-change flows are tested for re-authentication where appropriate.
- Rate limits and anti-enumeration controls protect login, resident lookup, and public tracking.
- Audit logs are append-only to ordinary application roles and avoid storing secrets or unnecessary personal data.
- File upload validation checks MIME/content, size, malware, and storage access policy.
- Backups, restore drills, incident response, and retention/deletion procedures are documented before production.
- Automated tests cover authorization at both database/RLS and API/service layers.

## 7. Measurement plan for pilot usability

The following are proposed targets, not achieved results. Validate with representative Hendrosari users and real, anonymized tasks:
- Routine letter draft: no more than five primary decisions after starting the task.
- Common staff task: no more than two navigation transitions from the role workspace.
- Every in-progress item shows status, next actor, and blocker.
- A first-time operator can complete a routine task using on-screen guidance without undocumented assistance.
- Record task completion rate, time-on-task, error/rework rate, help requests, and accessibility issues.
- Test on common Android phones and low-bandwidth conditions as well as desktop browsers.

Do not use real resident NIK/KK or unredacted personal documents in usability recordings, screenshots, or test fixtures. Use synthetic or properly anonymized data.

## 8. Decisions still open

1. Exact authority/delegation matrix for letter review, approval, signature, and issuance.
2. Letter catalog and required evidence per letter type, based on current official rules and Hendrosari SOP.
3. Whether any electronic signature provider is authorized and available; no integration is assumed.
4. Resident correction evidence and verification rules, including which data may be maintained locally and which must be referred to Dukcapil.
5. Public service catalog, service standards, channels, and escalation paths.
6. Archive classification, retention, and disposition schedule.
7. Exact data-sharing/interoperability permissions with external government systems.
8. Village-specific roles and delegated wilayah access.

## 9. Evidence and implementation gates

This blueprint is based on the product research notes already recorded in:
- `docs/research/COMPARATIVE_PRODUCT_UX_RESEARCH.md`
- `docs/research/WORKFLOW_AUDIT_NOTES.md`
- `docs/research/SPRINT_2_WORKFLOW_FINDINGS.md`
- `docs/product/UX_REQUIREMENTS_WORKFLOWS_DRAFT.md`

The OpenSID documentation reviewed provides evidence for separating letter settings, preparation/printing, citizen requests, archives, requirements, and electronic-signature-related workflows. This blueprint uses that as a workflow reference, not as proof that DESAKU OS must copy its exact process. Vendor feature pages are treated as product claims, not independent verification.

**Do not start production implementation until:**
1. The legal mapping identifies current obligations and uncertainty for each workflow.
2. Hendrosari validates the actual counter process, roles, documents, and exception cases.
3. The data model, tenant boundary, permissions, and audit design pass a security review.
4. Acceptance tests above are converted into executable tests and pass in CI.
