# BPD and Village Institutions — Foundation

**Status:** Tenant-isolated database foundation; no production workflow or member roster UI yet.

## Purpose

This module manages institutional records separately from the village-government organizational chart. It covers BPD and other village institutions configured for a workspace. It must not assume that every institution exists in every village or invent its statutory structure.

## Initial records

- Institution profile: type, official name, lifecycle status, optional authority-basis document and administrative notes.
- Membership/term: member name, position, term dates, lifecycle status and optional appointment evidence.
- Institution types currently supported as reference values: BPD, PKK, Karang Taruna, RT/RW, Linmas, Posyandu and other. These are configurable record classifications, not a declaration that all are legally equivalent or mandatory.

## Controls

- All records are tenant-scoped with FORCE ROW LEVEL SECURITY.
- Composite foreign keys prevent linking an institution or appointment evidence from another tenant.
- An active member record must reference an appointment document. The current schema does not yet prove that the document was legally verified; a future verification workflow must inspect the evidence and issuing authority.
- No NIK, KK, birth date, personal address, phone number or other unnecessary identifiers are collected in this foundation.
- Membership records contain personal names and must be treated as restricted operational data. Access must be separately permissioned before real data is entered.
- Historical terms should be retained rather than overwritten.

## Not yet implemented

- Institution-specific access scopes (including BPD's own workspace boundary).
- Member roster CRUD, term transition and evidence-verification API/UI.
- BPD meeting, proposal, oversight, recommendation and follow-up workflows.
- Classification-aware archive download controls and access audit.
- Current legal article mapping and Hendrosari validation of institution types, appointment authority, terms and nomenclature.

## Pilot gate

Before using real names, approve the access matrix with village leadership and BPD, verify the applicable consolidated national and Gresik rules, and confirm each appointment from official evidence. The foundation is not a substitute for legal review.
