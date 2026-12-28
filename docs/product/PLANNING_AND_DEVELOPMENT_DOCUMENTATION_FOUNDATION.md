# Planning and Development Documentation — Foundation

**Status:** Database foundation, permission-checked cycle/proposal/priority API, and initial planning interface implemented. Full legal workflow, record-level authorization, complete decision/meeting workflow integration, and pilot validation remain incomplete.

## Purpose
Support village development planning records across RPJMDes and RKPDes cycles, including proposals, deliberation decisions, priorities and traceable source records. This is a planning-documentation module, not an APBDes accounting module.

## Implemented data foundation
- **Planning cycles:** RPJMDes, RKPDes or configurable other cycle; optional period dates; lifecycle draft, collecting, deliberation, compiled, adopted, archived. An adopted cycle must reference an archive document and adoption date.
- **Proposals:** belong to one tenant and cycle; may link to a meeting decision and territory; record proposer type, sector, urgency, estimated beneficiaries and review status. No NIK, KK or named beneficiary identity is stored in this foundation.
- **Priorities:** link a proposal to a cycle; rank is unique within a cycle; rationale is required; optional non-negative score; may link to the deliberation decision that records evidence.

## Security and integrity
- All three tables use PostgreSQL RLS enabled and FORCE RLS with tenant-scoped USING and WITH CHECK policies.
- Composite tenant foreign keys prevent cross-tenant references to cycles, proposals, decisions, territories and archive documents.
- Tenant RLS is not a substitute for role permissions or record-level confidentiality. API routes must enforce planning.read / planning.manage and future scope restrictions before exposing data.
- No public data is exposed by these tables.

## Legal and operational guardrails
- PP 16/2026 is identified in the preliminary legal evidence register as a key planning regulation. The current evidence note includes a selected extract of Article 146, not a complete article-by-article or transitional analysis.
- Do not hard-code statutory dates, mandatory fields, prescribed meeting composition, approval authority or templates until the complete regulation and current East Java/Gresik rules have been reviewed.
- Adoption is a record status supported by an archive document; the application does not itself create legal validity, approve a plan or replace required signatures/publication.
- A proposal or priority is not a budget allocation, funding commitment or proof of expenditure.
- No APBDes ledger, cashbook, payment, financial realization, procurement accounting or Siskeudes replacement is included.

## Implemented application foundation
- Authenticated planning page at `/perencanaan` with cycle creation, proposal capture, proposal status updates, priority ranking, and priority list.
- `/api/v1/planning` enforces `planning.read` and `planning.manage`, same-origin checks on writes, tenant transaction context, and audit events for creation/status changes.
- Proposals and priorities may reference meeting decisions only when the parent meeting is classified `public` or `internal`; restricted/confidential decisions are excluded from the planning selector and rejected by the API.
- A proposal cannot be marked prioritized through status update unless a priority record exists.
- Priority rank and proposal uniqueness are enforced within a planning cycle; composite tenant/cycle foreign keys prevent cross-tenant and cross-cycle references.

## Remaining implementation gate
1. Complete record-level authorization and meeting-specific visibility rules, especially for BPD and institution-specific meetings.
2. Add priority evidence decision linkage to a visible UI for full meeting follow-up workflows and audit tests for priority conflicts.
3. Add update/review fields, proposal territory selection, import/export and document snapshot workflows.
4. Legal review of full PP 16/2026 and local rules before calendar automation or statutory status transitions.
5. Pilot acceptance with village planning team and BPD access rules.
