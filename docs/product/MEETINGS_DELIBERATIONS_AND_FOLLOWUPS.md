# BPD, Meetings and Deliberation Workflow — Foundation

**Status:** Database workflow foundation plus secure initial APIs for meetings, agenda items, attendance, decisions and follow-ups. Meeting/agenda/attendance/decision user interface, institution-level visibility, notifications, QR attendance and signed minutes remain incomplete.

## Workflow

1. Create a meeting with type, purpose, date/time, location and confidentiality.
2. Add ordered agenda items.
3. Record invitees and attendance. An attendee can optionally link to a member record; guest names are allowed without collecting NIK/KK.
4. Record discussion notes and outcomes against agenda items.
5. Capture decisions and link them to the meeting and, optionally, an official archive document.
6. Create follow-up actions from decisions, assign a responsible person, set a due date and track progress.
7. Close actions with a completion note and optional evidence document.

## Supported meeting classifications

BPD internal, BPD with village government, village deliberation, planning deliberation, coordination, public consultation and other. These are workflow labels, not legal conclusions about mandatory meeting formats or decision authority.

## Security and records

- All tables use FORCE ROW LEVEL SECURITY and tenant-scoped composite foreign keys.
- Meeting confidentiality is explicit: public, internal, confidential or restricted.
- Attendance records store names/status only; no national identity number, family-card number, personal address or phone field.
- Restricted BPD materials must not be exposed through the public portal or broad village roles.
- Decision status 'recorded' does not mean legally approved, signed or promulgated.
- A linked document is evidence metadata, not proof of a valid signature.
- Follow-up completion requires a note; evidence can be linked to the archive.
- Records are retained as history; do not delete completed decisions to rewrite outcomes.

## Initial implementation delivered

- `GET/POST/PATCH /api/v1/followups` supports listing, creating and updating follow-up actions with `meetings.followup` permission, tenant transaction context, same-origin write checks and audit events.
- `GET /api/v1/followups/decisions` exposes decision choices only for meetings classified `public` or `internal` and requires the follow-up permission.
- `/pemerintahan/tindak-lanjut` provides a basic interface to assign tasks, responsible display name and due date, then track open, in-progress, blocked and completed states. Completion requires a note.
- This is deliberately a restricted first slice; it does not expose confidential or restricted meeting follow-ups and is not a substitute for institution-level authorization.

## Additional API implementation delivered

- `GET/POST/PATCH /api/v1/meetings` lists public/internal meetings, creates meetings and enforces a lifecycle from draft to scheduled to ongoing to completed; cancelled is available before completion. Writes require `meetings.manage`, same-origin validation and audit events.
- `GET/POST/PATCH /api/v1/meeting-agenda` lists and maintains ordered agenda items for public/internal meetings. Duplicate sequence numbers return a conflict; agenda edits are limited to meetings not yet closed.
- `GET/POST/PATCH /api/v1/meeting-attendance` records named attendees and attendance status, optionally linked to an active institution member. It deliberately does not collect NIK/KK. Writes are permission-checked and audited.
- `GET/POST /api/v1/meeting-decisions` records decisions against a meeting and optional agenda item. New records are `recorded`; the API does not equate recording with legal approval or signature.
- All four APIs use authenticated sessions, active workspace context, transaction-local user/tenant scope and tenant-scoped queries. The initial endpoints expose only `public` and `internal` meeting records; confidential/restricted access remains withheld pending record-level policy.

## Not yet implemented

- Meeting/agenda/attendance/decision user interface and end-to-end workflow tests.
- Institution-level visibility rules and BPD's confidential workspace boundary.
- Optional QR workflow and manual fallback.
- Minute preparation, review, approval and authorized signature/TTE integration.
- Follow-up notifications, escalation and richer dashboard reporting.
- Linkage to planning proposals, legal products, public-information review and archive retention.
- Verified national/local legal mapping and village SOP approval.

## Pilot acceptance

Use synthetic data first. Before real BPD content is entered, approve who may see internal/confidential/restricted meetings, who can record/approve minutes, and who can create or close follow-up actions. Confirm the applicable rules and actual BPD working procedures with the village and BPD.
