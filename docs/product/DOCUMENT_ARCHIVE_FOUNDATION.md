# Document Archive Foundation — Module Notes

**Status:** Database foundation only. Binary upload and the full archive UI are not implemented yet.

## Purpose

The archive is a cross-module record of official and operational documents. It supports evidence links from appointments and, later, letters, meetings, planning, legal products, assets and public-information workflows. It is not limited to correspondence.

## Data model

- `documents`: document identity, type, title, number/date/issuer, confidentiality classification, review state and creator.
- `document_versions`: immutable version metadata, opaque tenant-scoped storage key, filename, MIME type, byte size, SHA-256 checksum, malware scan state and uploader.
- `official_assignments.source_document_id`: tenant-safe reference to the appointment evidence record.

## Appointment evidence gate

An official assignment is created as `planned`. Activation requires:
1. A separate `official_assignments.verify` permission.
2. An appointment document in the same tenant.
3. Document status `verified`.
4. At least one associated version with scan status `clean`.
5. A named office holder and currently effective dates.
6. No overlapping active assignment for the same office code and organization unit.

A record in the archive is not proof of legal authority until its contents and issuing authority have been reviewed under the village's approved procedure. The API gate is a technical control, not a substitute for legal verification.

## Security and privacy

- Both tables use FORCE ROW LEVEL SECURITY and tenant isolation.
- The assignment-to-document foreign key includes tenant_id.
- Default classification is internal; restricted evidence must not be published.
- The runtime role has database privileges only under RLS.
- File bytes are not stored in PostgreSQL.

## Not yet implemented

- Private object-storage adapter and signed download flow.
- Upload endpoint with file type/size allowlist and content sniffing.
- Malware scanning and quarantine worker.
- Immutable version upload/retention and legal hold.
- Archive search, classification-based permissions, redaction and download audit.
- Authorized document verification UI and append-only review history.
- Document links for BPD, personnel, village legal products, meetings and other modules.

Do not place real appointment files in production until those storage, scanning, privacy and verification gates are completed.
