# DESAKU OS — UX Requirements & Workflow Specification (Draft 0.1)

**Date:** 27 December 2026  
**Status:** Research draft; validate with Hendrosari users before implementation.  
**Design promise:** Fitur lengkap di belakang, sederhana di depan.

## 1. Evidence basis and limitations

This draft uses:
- OpenSID public repository README, module directory, release notes, and test directory.
- Public documentation/product descriptions from other village platforms recorded in `COMPARATIVE_PRODUCT_UX_RESEARCH.md`.
- Previously agreed DESAKU OS scope and the pilot context.

This is not yet a complete hands-on usability test of every product. Vendor feature descriptions are not proof that a feature works as advertised. No UI or source code from OpenSID is copied into DESAKU OS.

## 2. Product UX principles

1. **Task-first:** users start from the work they need to complete, not from internal module names.
2. **One authoritative record:** enter resident, family, territory, official and institution data once; reuse it with provenance.
3. **Progressive disclosure:** show common fields first; put advanced configuration in clearly labelled sections.
4. **Role-specific workspace:** show each role only the tasks, records and actions it is permitted to use.
5. **Visible workflow:** every request/document has a status, responsible role, next action, due date where applicable, and reason if blocked.
6. **Safe defaults:** prefill from trusted records, mask sensitive identifiers, validate before submission, and require explicit confirmation for consequential actions.
7. **Recoverability:** drafts can be resumed; errors explain how to fix them; authorized corrections preserve history.
8. **Responsive and accessible:** core workflows work on desktop, tablet and mobile; status is not communicated by color alone.
9. **Human accountability:** AI can draft and check, but authorized officials approve and issue official documents.
10. **No feature bloat:** a feature is included only when it has a legal, operational, or measurable service benefit.

## 3. Proposed navigation

Primary navigation:
- Beranda
- Pelayanan
- Penduduk
- Pemerintahan
- Administrasi
- Perencanaan
- Aset
- Arsip
- Laporan
- Pengaturan

Navigation is permission-aware. Do not expose every submenu at once. Use contextual actions and search to make common tasks discoverable.

### Home: “Pekerjaan Saya”
Show only:
- Tasks assigned to the current user.
- Requests needing review or correction.
- Drafts awaiting approval.
- Today's agenda and near-term meetings.
- Small set of permitted operational indicators.
- Quick actions based on the user's role.

The dashboard must answer: **Apa yang perlu saya kerjakan sekarang?**

## 4. Core workflow specifications

### WF-01 — Create a village letter
1. User selects **Buat Surat**.
2. Search/select the resident or applicant.
3. System prefills only fields sourced from an authorized, current record.
4. User selects the applicable letter type and fills missing required information.
5. System validates completeness and displays a preview.
6. User submits for the required approval/signature route.
7. Authorized official approves/rejects with a recorded reason.
8. Upon lawful issuance, system assigns/records official number and issuance metadata according to configured rules.
9. Final immutable document snapshot is archived and can be verified through a controlled verification page/QR if legally and operationally appropriate.

Acceptance:
- Existing resident data is not retyped unnecessarily.
- User sees missing information and how to resolve it.
- Status and next responsible role are visible.
- Rejected drafts can be corrected and resubmitted.
- Issued document content and audit history cannot be silently overwritten.

### WF-02 — Find and maintain a resident/family record
1. Search using authorized identifiers or safe search attributes.
2. Display masked identifiers by default.
3. Open the resident/family summary with current household, territory, and relevant history.
4. Authorized user starts a correction or population-event workflow.
5. Validate required evidence and fields.
6. Save changes with actor, timestamp, source and change history.
7. Reuse updated data for future drafts and reports.

Acceptance:
- Search does not disclose records to unauthorized roles.
- Bulk import has preview, validation report, duplicate detection and rollback/reconciliation plan.
- Existing official records are not overwritten without traceability.
- NIK/KK access is minimized and audited.

### WF-03 — Resident service request
1. Resident or assisted operator chooses a service.
2. Applicant submits only the data/evidence required for that service.
3. System issues a tracking reference.
4. Applicant can see public-safe status and required corrections.
5. Internal notes and sensitive data remain hidden from the applicant.
6. Staff process, request corrections, approve or reject with a reason.
7. Result is delivered through the chosen channel or collected at the village office.

Acceptance:
- Assisted/offline counter workflow remains available.
- Smartphone ownership is not a condition for public service.
- Notifications do not disclose sensitive information.
- Applicant sees only their own request.

### WF-04 — Meeting and deliberation
1. Create meeting with purpose, date, venue, organizer and invitees.
2. Generate invitation and attendance list.
3. Record attendance using appropriate methods (manual/QR where suitable).
4. Capture agenda, minutes, decisions, responsible parties and deadlines.
5. Review and approve official minutes.
6. Archive the final record and link it to relevant planning/legal documents.

Acceptance:
- Decisions have accountable owners and follow-up status.
- Draft minutes are distinguished from approved minutes.
- Attendance records have appropriate access and retention.

### WF-05 — Archive and retrieve an official document
1. Document is archived automatically after issuance/approval or uploaded by an authorized user.
2. Metadata includes classification, originating workflow, date, responsible unit, access class and retention schedule where verified.
3. Search respects access permissions.
4. Download/view access is logged for sensitive or restricted files.
5. Retention/disposition is governed by verified archival schedules and authorized approval.

Acceptance:
- No public access to restricted records.
- Document authenticity and version history are preserved.
- Retention rules are not invented; they must be based on authoritative schedules.

## 5. Common interaction patterns

### Search
- Global search searches only records the user is authorized to access.
- Search results show record type and minimal identifying details.
- Sensitive identifiers are masked unless full display is required for the task.

### Forms
- Short steps with clear progress.
- Plain Bahasa Indonesia labels.
- Inline validation and helpful examples.
- Save draft and resume.
- No silent destructive actions.
- Advanced fields are collapsed by default where safe.

### Tables and lists
- Search, filters, sort and pagination.
- Saved views for common role tasks.
- Bulk actions require permission and a confirmation summary.
- Export is permission-gated, logged, and minimizes personal data.

### Notifications
- Notify the responsible role and applicant only with appropriate information.
- Avoid sending NIK/KK, sensitive case details, or full document contents through ordinary notification channels.

## 6. Role-aware workspace (initial hypothesis)

| Role | Typical workspace focus | Must not automatically imply |
|---|---|---|
| Kepala Desa | Decisions, approvals, agenda, oversight | Unrestricted access to every sensitive record |
| Sekretaris Desa | Incoming/outgoing correspondence, coordination, administration | Automatic authority to approve every document |
| Kaur TU/Umum | General administration, agenda, archive and letters within delegation | Access to all population data |
| Kaur Perencanaan | Planning documents, deliberation outputs, progress | Financial accounting functions |
| Kasi | Service/workflow tasks assigned to the relevant function | Cross-function unrestricted access |
| Kepala Dusun | Scoped territory and assigned community workflows | Access to other dusun's full records |
| Operator | Data entry and processing within assigned permissions | Approval/issuance authority by default |
| BPD | Authorized meeting, oversight and institutional documents | Access to all resident personal data |
| Public applicant | Own submitted requests and public information | Internal notes or other residents' records |
| Platform operator | Tenant provisioning and platform operations | Routine ability to read tenant personal data |

Final roles and delegation must be checked against current laws, village organization rules and local policy.

## 7. Security and privacy requirements built into UX

- Tenant identity is derived from authenticated server-side context; never trust a tenant ID supplied by the browser alone.
- Enforce tenant isolation and row-level policies in the database and server.
- Deny by default; use least privilege and explicit action-level permissions.
- Mask NIK/KK and other sensitive attributes by default.
- Separate public information from internal and restricted records.
- Log sensitive reads, exports, changes, approvals, issuance and permission changes.
- Protect file uploads, downloads, previews and QR verification endpoints against IDOR.
- Use rate limits and safe error messages to reduce account/user enumeration.
- Require re-authentication or stronger verification for high-risk security changes.
- Test authorization at API and database layers, not only in navigation/UI.

## 8. Non-goals and boundaries

- No village financial accounting, budgeting execution or cashbook module.
- No claim to replace Siskeudes or other mandated government platforms.
- No direct access to national civil-registration databases without lawful authority, official agreements and supported integration.
- No automatic issuance/signing of official documents by AI.
- No forced citizen smartphone/app adoption.
- No hard-coded planning periods, templates or legal validations until current authoritative rules and transition provisions are verified.

## 9. Usability acceptance checklist

A workflow is not ready for release until:
- [ ] A first-time operator can identify the next action without a training manual.
- [ ] Common tasks avoid repeated data entry.
- [ ] The user sees current status, next responsible role and blocking reason.
- [ ] Drafts can be saved, resumed and corrected.
- [ ] Errors are actionable and understandable.
- [ ] Permissions are enforced server-side and at database level.
- [ ] Sensitive fields are masked by default.
- [ ] Actions and document history are auditable.
- [ ] Keyboard, contrast, responsive layout and screen-reader labels are checked.
- [ ] A real Hendrosari user has completed the workflow in pilot testing.

## 10. Next validation activities

1. Conduct a structured OpenSID demo walkthrough for resident search, family data, population events, letters, registers, role management and reporting.
2. Record every step, screen, required field, output and permission encountered; distinguish current public-demo features from premium-only features.
3. Compare equivalent workflows in at least two other available demos, where accessible.
4. Observe a real administrative workflow at Hendrosari without copying or uploading real personal data into the research environment.
5. Update this document with measured task steps, time, error points and user feedback.
6. Convert validated workflows into user stories and acceptance tests before building screens.

## 11. Open questions for legal/operational validation

- Which letter types and approval routes are currently used in Hendrosari?
- Which population changes can village operators lawfully record versus only refer to Dukcapil?
- Which registers and report formats are mandatory under current rules?
- Which documents are public, internal, restricted or confidential?
- What are the applicable archival classification and retention schedules?
- Which local Gresik regulations and standard forms must be supported?
- Which electronic signature provider and signature class are legally appropriate for each document type?
