# BPD, Meetings and Deliberation Workflow — Foundation

**Status:** Database workflow foundation. CRUD APIs, UI, notifications, QR attendance and signed minutes are not yet implemented.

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

## Not yet implemented

- Meeting and agenda CRUD APIs/UI with server-side permission checks.
- Institution-level visibility rules and BPD's confidential workspace boundary.
- Attendance capture, optional QR workflow and manual fallback.
- Minute preparation, review, approval and authorized signature/TTE integration.
- Follow-up notifications, escalation and dashboard.
- Linkage to planning proposals, legal products, public-information review and archive retention.
- Verified national/local legal mapping and village SOP approval.

## Pilot acceptance

Use synthetic data first. Before real BPD content is entered, approve who may see internal/confidential/restricted meetings, who can record/approve minutes, and who can create or close follow-up actions. Confirm the applicable rules and actual BPD working procedures with the village and BPD.
