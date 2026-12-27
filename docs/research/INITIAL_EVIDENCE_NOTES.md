# DESAKU OS — Initial Evidence Notes

**Research snapshot:** 27 December 2026  
**Purpose:** Record verifiable leads for product discovery. This is not a legal opinion and is not yet a complete regulatory mapping.

## 1. OpenSID benchmark

### Verified from the public repository README
- OpenSID describes itself as an openly developed, collaborative Sistem Informasi Desa intended to improve village-office efficiency, transparency/accountability, public services, and access to village information.
- Its README directs users to the OpenSID usage guide and identifies a public demo.
- The public repository states that it is distributed under GNU GPL version 3.
- The README distinguishes the public/general distribution from a Premium distribution, including different release timing and features.

Sources:
- https://github.com/OpenSID/OpenSID
- https://github.com/OpenSID/OpenSID/blob/umum/README.md
- https://panduan.opendesa.id/id/opensid
- https://demosid.opendesa.id

### Product implications
- OpenSID should be treated as a primary workflow benchmark, not as a codebase to copy wholesale.
- Inspect the public demo and current docs for actual user journeys: population/family records, population events, correspondence, registers, village information, access control, and reporting.
- Any reuse or derivative distribution of GPL-licensed code requires a separate license-compliance review. Do not copy Premium code or assets; the Premium repository states that it is proprietary and not GPL v3.

## 2. Initial legal-source verification

| Source | What the official/authoritative record currently supports | Product relevance | Next verification |
|---|---|---|---|
| PP 16/2026 | BPK JDIH identifies PP 16/2026 as the implementing regulation for UU 6/2014 on Villages; its information page describes it as replacing PP 43/2014. | Core village governance and implementation framework. | Inspect full regulation text, attachments, transitional clauses, and all cross-references before encoding rules. |
| Permendagri 114/2014 | BPK JDIH record shows status “Berlaku”; record also lists an amendment by Permendagri 20/2018. | Village development planning workflow. | Retrieve and compare full text and amendment; identify what remains applicable after PP 16/2026. |
| Permendagri 1/2016 | BPK JDIH record shows status “Berlaku” and says it is amended by Permendagri 3/2024. | Village asset inventory/administration. | Use consolidated reading with the 2024 amendment and attachments. |
| Permendagri 3/2024 | BPK JDIH record shows status “Berlaku”; it changes several provisions and adds provisions in the village asset regulation. | Asset workflow, especially administration/reporting and transfers. | Inspect the complete amendment and updated forms before defining fields or validations. |
| UU 3/2024 | Identified in official BPK regulatory references as the second amendment to UU 6/2014. | Village governance framework. | Retrieve consolidated law and verify interaction with PP 16/2026. |

Sources:
- https://jdih.bpk.go.id/info/details/7cb8a7e8-cd5d-4ede-b7bb-41305d1bc743
- https://peraturan.bpk.go.id/Details/111737/permendagri-no-114-tahun-2014
- https://peraturan.bpk.go.id/Details/111552/permendagri-no-1-tahun-2016
- https://peraturan.bpk.go.id/Details/291466/permendagri-no-3-tahun-2024

## 3. Important caution: do not freeze legal assumptions

Earlier planning notes mentioned an eight-year RPJMDes period and specific transitional implications. These must remain **unverified** until the complete PP 16/2026 text and its transitional provisions are inspected. Do not hard-code the planning period, start/end dates, or transition rules based only on summaries.

Likewise, an “in force” status for an older ministerial regulation does not automatically establish that every provision remains unaffected by later higher-level rules. Legal hierarchy, amendments, transitional provisions, and local implementing rules must be checked.

## 4. Next research tasks

1. Inspect the full text and attachments of PP 16/2026; extract provisions relevant to village administration, planning, records, authority, and transition.
2. Obtain consolidated UU 6/2014 as amended by UU 3/2024.
3. Inspect Permendagri 47/2016 and verify its current status and relation to PP 16/2026.
4. Inspect Permendagri 114/2014 and any applicable amendments/current planning guidance.
5. Inspect Permendagri 2/2017 and identify whether/how it applies to village service workflows.
6. Inspect Permendagri 1/2016 together with Permendagri 3/2024, including forms and attachments.
7. Retrieve UU 27/2022, UU 43/2009, UU 14/2008 and relevant implementing regulations from official sources.
8. Search JDIH Kabupaten Gresik and JDIH Provinsi Jawa Timur for local rules on village organization, administration, planning, service standards, records, asset administration, and official document formats.
9. Perform hands-on OpenSID public demo walkthrough and document actual screens, role boundaries, and outputs. Do not use or store demo credentials in the project.

## 5. Evidence labels
- **Verified record:** authoritative metadata or repository source inspected.
- **Needs full-text review:** metadata supports the lead, but article-level requirements are not yet established.
- **Pending:** source or workflow has not yet been inspected.
