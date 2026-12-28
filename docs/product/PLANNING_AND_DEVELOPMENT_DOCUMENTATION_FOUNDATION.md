# Planning and Development Documentation — Foundation

**Status:** Database foundation; API, interface, legal workflow and pilot validation are not yet complete.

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

## Next implementation gate
1. API permission checks and audit events for cycles, proposals and priorities.
2. UI to create cycles and proposals, link deliberation decisions and manage priorities.
3. Read-only decision linkage from meeting records with confidentiality enforcement.
4. Legal review of full PP 16/2026 and local rules before calendar automation.
5. Pilot acceptance with village planning team and BPD access rules.
