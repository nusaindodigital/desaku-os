# Tata Organisasi Pemerintahan Desa — Module Notes

**Status:** Pilot implementation foundation; not a legal organization-chart template.

## Scope

The module records organizational units and their hierarchy, office/position codes and names entered from verified local documents, office-holder display names and effective dates, and historical appointment records. It connects to village profile, territory, personnel, institutions, archives and governance workflows. It does not reduce DESAKU OS to correspondence management.

## Workflow currently implemented

1. Authorized user creates the root Pemerintah Desa unit.
2. Authorized user adds subordinate units with an existing active parent.
3. Authorized user records an office assignment with unit, position, holder (optional while planned), and effective dates.
4. New assignments are recorded as planned.
5. An assignment can be ended or revoked; the record remains available as history and the action is audited.
6. PostgreSQL rejects invalid parent chains, cycles, multiple roots and overlapping active date ranges for the same office code within one unit.

## Authority and legal safeguards

- The schema deliberately does not prescribe a statutory unit chart, position names, number of sections/affairs, term length, appointment authority or signature delegation.
- Those details must be checked against current consolidated national rules, current Gresik Regency/related local rules, village regulations, and actual appointment/delegation documents.
- A recorded name or role is not proof of appointment, authority, or signing power.
- The workspace administrator is not automatically a village official.
- Do not enter actual office-holder personal data until authority, purpose, access matrix and retention rules are approved.
- Linking appointment evidence to the document archive and approval workflow remains a required next stage. The current source_document_id is not yet an enforced foreign key and the UI does not claim evidence verification.

## Access

- government_units.read / government_units.manage
- official_assignments.read / official_assignments.manage

All endpoints require an authenticated session, active workspace, same-origin write request, active tenant membership, server-side permission check, transaction-local user and tenant context, RLS, and audit writes. Starter role defaults require review against the approved delegation and separation-of-duties matrix.

## Current limitations

- Unit editing/deactivation endpoints exist, but the current screen focuses on adding and listing units.
- Appointment creation is recorded as planned. A verified appointment-evidence and authorized activation flow is not yet implemented.
- No public display of personal details.
- No direct link to the personnel module yet.
- No live production database or real office-holder data has been used for validation.

## Acceptance gates before pilot data

- Approve actual organization chart and role nomenclature from official local documents.
- Verify appointment/termination authority and signature/delegation boundaries.
- Add evidence document linkage and reviewed activation transition.
- Validate permission matrix with village officials and BPD where relevant.
- Add tests for concurrent assignment changes, tenant isolation, lifecycle transitions and audit immutability.
- Conduct privacy and retention review for office-holder/personnel data.
