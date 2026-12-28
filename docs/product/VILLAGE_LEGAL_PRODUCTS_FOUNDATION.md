# Village Legal Products — Foundation

**Status:** Database foundation only. No production legal validity, approval, promulgation, electronic-signature or publication authority is implied.

## Purpose

Maintain traceable village legal-product records and drafts without treating a workflow status as proof that a legal act is valid. Product types are configurable labels: Peraturan Desa (Perdes), Peraturan Kepala Desa (Perkades), Keputusan Kepala Desa, BPD-related records and other local instruments. The correct instrument, proposer, approver, review authority, promulgation and publication path must be confirmed against current law and Kabupaten Gresik procedures before operational use.

## Initial lifecycle vocabulary

`draft → under_review → harmonization → ready_for_approval → approved → promulgated → published → archived`

`rejected` is a terminal review outcome. Actual paths may branch or skip stages only when a verified legal basis and approved SOP support that behavior. The initial database stores statuses but does not yet enforce transition authority. API lifecycle enforcement is a release gate.

## Records

- Legal product register: type, title, subject, legal-basis summary, draft/official number, classification, milestone dates, source meeting decision and final archive document.
- Review history: stage, reviewer display name/role, outcome, notes and timestamp.
- Version history: immutable references to archive document records and change summaries.
- Tenant-scoped composite foreign keys and FORCE ROW LEVEL SECURITY apply to all three tables.

## Security and integrity gates

- Default classification is `internal`; confidential/restricted material must not be surfaced through general/public endpoints.
- Do not store resident NIK/KK or unrelated personal data in draft metadata.
- Final document references must use the archive module. The archive metadata foundation does not yet provide binary storage or malware scanning services.
- Numbering, approval, promulgation and effective dates must be recorded from an authorized human decision; the application must not invent numbers or infer legal validity.
- A recorded review is not a signature. An `approved` status is not proof of a legally valid approval until authority and evidence are verified.
- All changes need server-side permissions, tenant transaction context and audit events before an API is exposed.

## Legal research gates

The preliminary legal register identifies UU 6/2014 as amended by UU 3/2024 and PP 16/2026 as the current major framework, but article-level and transitional review remains incomplete. Confirm:
1. Correct type and subject-matter authority for each instrument.
2. Drafting, consultation, evaluation, facilitation or harmonization requirements that apply.
3. Authorized proposer, reviewer, approver and promulgating officer.
4. Official numbering, promulgation, publication and effective-date rules.
5. Required consultation with BPD and linkage to deliberation records.
6. Current East Java and Kabupaten Gresik Perda/Perbup/JDIH procedures.
7. Archive classification, retention and public-information disclosure/redaction.

No legal deadlines, automatic approval, or mandatory workflow stage is hard-coded by this foundation.

## Not yet implemented

- API endpoints and permission catalogue/role grants.
- Controlled lifecycle transition rules and separation of duties.
- Draft editor, comparison/redline, attachment upload and archive binary storage.
- Review assignment, legal-basis validation and authoritative legal-reference library.
- Numbering register, promulgation/publication integrations and TTE.
- Public JDIH publication portal and disclosure review.
- End-to-end workflow, record-level confidentiality tests and pilot acceptance.

## Pilot acceptance

Use synthetic legal-product records only. Obtain a written workflow/authority map from village leadership and relevant legal-administration officials before loading actual drafts or official acts. Have the legal mapping reviewed by a qualified Indonesian legal/government-administration professional.
