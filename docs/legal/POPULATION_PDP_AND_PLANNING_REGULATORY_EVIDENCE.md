# DESAKU OS — Regulatory Evidence Addendum: Population, PDP and Village Planning

**Research date:** 27 December 2026  
**Status:** official-source metadata and selected text extracts reviewed; not a legal opinion  
**Use:** research baseline only. Do not convert this addendum directly into hard-coded production rules without complete-text and local validation.

## 1. Administrative population law: source hierarchy

| Instrument | Official record | What the official record establishes | Product relevance | Remaining verification |
|---|---|---|---|---|
| UU 23/2006 on Population Administration | https://peraturan.bpk.go.id/Details/40202/uu-no-23-tahun-2006 | BPK record describes population registration, civil registration, population data/documents, SIAK, personal-data protection and sanctions; metadata lists status Berlaku. | Establishes the national population-administration framework. Village application functions must respect the statutory division of authority and must not impersonate Dukcapil/SIAK. | Read consolidated text with UU 24/2013 and all later amendments/implementing rules; identify precise village authority and access rights. |
| UU 24/2013 amending UU 23/2006 | https://peraturan.bpk.go.id/Details/38985/uu-no-24-tahun-2013 | BPK record lists status Berlaku and identifies it as an amendment to UU 23/2006. Abstract identifies national, provincial, regency/city and implementing-agency authority, population data and access-related topics. | Must be read together with UU 23/2006 when defining resident records, population events, documents and data exchange. | Confirm all later amendments and consolidated article text; map access rights and village registrar roles precisely. |
| PP 40/2019 implementing UU 23/2006 as amended | https://peraturan.bpk.go.id/Details/108801/pp-no-40-tahun-2019 | BPK record lists status Berlaku and says it implements UU 23/2006 as amended by UU 24/2013. | Relevant to operational rules for population administration and the authority boundary with Dukcapil. | Inspect full text, amendments and implementing ministerial regulations; map specific village actions and data access. |

### Product boundary

DESAKU OS may support village-side administration, recording, document preparation, evidence tracking, and lawful referrals. It must not claim to issue national population documents, alter the national population database, or synchronize with SIAK/Dukcapil unless a lawful, authorized integration and its technical contract are independently established.

## 2. Personal data protection baseline

| Instrument | Official record | Confirmed from official record/extract | Product controls to investigate |
|---|---|---|---|
| UU 27/2022 on Personal Data Protection | https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022 | BPK abstract covers principles, data categories, data-subject rights, processing, controller/processor duties, transfers, administrative sanctions, institutional matters and criminal provisions. The official PDF extract identifies personal-data categories and rights to information and correction. | Determine controller/processor allocation, lawful basis, purpose limitation, transparency, rights handling, processor contracts, security, incident response, cross-border transfer, retention and deletion. |

The official PDF extract at https://peraturan.bpk.go.id/Download/224884/UU%20Nomor%2027%20Tahun%202022.pdf identifies:
- Article 4: specific and general personal-data categories; the visible extract lists health, biometric, genetic, criminal-record, child and personal-financial data as specific categories and includes names, sex, citizenship, religion and marital status among general categories.
- Articles 5–6: the visible extract identifies rights to information about identity/legal interest/purpose/accountability and to complete, update or correct inaccurate personal data.

**Caution:** NIK/KK should be treated as high-risk identifiers in DESAKU OS through privacy-by-design even where a specific legal classification question requires separate legal analysis. Avoid claiming that every identifier is automatically a statutory “specific personal data” category.

## 3. Village governance and planning: PP 16/2026

Official record: https://peraturan.bpk.go.id/Details/349409/pp-no-16-tahun-2026

BPK JDIH metadata states PP 16/2026:
- was enacted, promulgated and became effective on 27 March 2026;
- is listed as Berlaku;
- revokes PP 43/2014, PP 47/2015 and PP 11/2019;
- covers village authority, government administration, village regulations, village assets, development, cooperation, community institutions and supervision, among other topics.

A searchable official PDF extract for PP 16/2026, page 76, contains Article 146. The visible text states:
- RKP Desa includes governance, development, community development and empowerment plans;
- the minimum content includes evaluation of the previous year's RKP, priorities for village-managed programs/activities/budgets, inter-village/third-party cooperation priorities, assigned programs from government levels, and village activity implementers;
- the RKP deliberation is participatory and inclusive and is held no later than June;
- preparation starts in June for the following year;
- adoption by Village Regulation is no later than the end of September;
- RKP Desa becomes the basis for APB Desa.

Source extract: https://peraturan.bpk.go.id/Download/413094/PP%20Nomor%2016%20Tahun%202026.pdf#page=76

**Implementation caution:** This is a selected text extract, not a full article-by-article analysis. Before hard-coding calendar alerts, forms or deadlines, inspect the entire PP, definitions, connected articles, transitional provisions and current local implementation. The product may provide configurable planning calendars only after this validation.

## 4. Immediate legal/product implications

1. Keep village population records distinct from national population registration/civil registration systems.
2. Build provenance and authority labels into every population record: village-entered, resident-submitted, Dukcapil-issued/document-verified, or imported from another authorized source.
3. Treat any access to official population data as permission- and purpose-bound; do not assume the village operator has unrestricted access.
4. Separate preparation of a village letter from issuance of a national population document.
5. For PDP, design notices, role boundaries, data minimization, retention, access logs, correction workflows and processor/vendor controls before real population data is loaded.
6. For RKP Desa, maintain versioned annual planning documents, deliberation evidence, responsible actors and approval history. Do not create an accounting ledger or replace Siskeudes.
7. Every deadline or prescribed field must cite an exact article/paragraph and local rule before being enforced by the application.

## 5. Outstanding official research tasks

- Obtain and read the complete consolidated UU 23/2006 + UU 24/2013 text and all later changes.
- Inspect PP 40/2019 and the current implementing Permendagri rules for Petugas Registrasi and village population administration.
- Verify exact legal authority for village data collection, correction proposal, document verification and any access to Dukcapil data.
- Read the complete PP 16/2026 and map every DESAKU OS-relevant article and transitional provision.
- Retrieve current JDIH Provinsi Jawa Timur and Kabupaten Gresik instruments for village administration, planning, correspondence, archives, public information, asset inventory and local organization.
- Obtain legal review before production release.

## 6. Sources

- BPK JDIH, UU 23/2006: https://peraturan.bpk.go.id/Details/40202/uu-no-23-tahun-2006
- BPK JDIH, UU 24/2013: https://peraturan.bpk.go.id/Details/38985/uu-no-24-tahun-2013
- BPK JDIH, PP 40/2019: https://peraturan.bpk.go.id/Details/108801/pp-no-40-tahun-2019
- BPK JDIH, UU 27/2022: https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022
- Official PDF, UU 27/2022: https://peraturan.bpk.go.id/Download/224884/UU%20Nomor%2027%20Tahun%202022.pdf
- BPK JDIH, PP 16/2026: https://peraturan.bpk.go.id/Details/349409/pp-no-16-tahun-2026
- Official PDF extract, PP 16/2026, page 76: https://peraturan.bpk.go.id/Download/413094/PP%20Nomor%2016%20Tahun%202026.pdf#page=76
