# DESAKU OS — Comparative Product & UX Research

**Research date:** 27 December 2026  
**Purpose:** Identify proven capabilities and UX patterns from Indonesian village platforms, then define a simpler DESAKU OS experience.  
**Evidence caution:** Vendor pages describe advertised capabilities, not independently verified product quality. Treat them as feature leads until a live demo, manual, or real workflow is inspected.

## Executive synthesis

The market shows several recurring patterns:
- A village system usually combines internal administration, population records, correspondence, public information, and citizen-facing service requests.
- Some systems extend into finance, village commerce, tax, health, attendance, geospatial mapping, and district dashboards. DESAKU OS must keep its agreed boundary: no village financial accounting and no replacement for Siskeudes.
- Interoperability matters: national and regional platforms already collect or consume village data. DESAKU OS should prefer controlled exports/imports and documented APIs over duplicating government registries.
- Simplicity should come from task-oriented workflows, one authoritative data record, progressive disclosure, automation, clear status, and role-specific workspaces—not by deleting legally required records or controls.

## 1. Benchmark landscape

| Product / source | Publicly described strengths | What DESAKU OS should learn | Caution / status |
|---|---|---|---|
| OpenSID / OpenDesa | Population/family data and events, automated correspondence, village information portal, statistics; dynamic documentation and public demo; open-source community model | Strong functional baseline, community-driven requirements, public demo/docs, extensible village workflows | Primary benchmark. Inspect demo and manuals task-by-task. Public code is GPL-3.0; review compliance before any code reuse. |
| SIDEKA-NG | Standardized village website and services; described interoperability with Siskeudes, Prodeskel and SID; collaborative province/regency/village administration | Government alignment, standardized information, interoperability, multi-level administration | Official portal describes scope; verify actual workflows, current adoption and integration contracts. Do not assume direct API access. |
| Prodeskel Bina Pemdes | National village/kelurahan profile and potential data collection, development-level monitoring, central-regional communication | Data dictionary, standardized profile indicators, reporting needs | Official guide references older legal basis; verify current regulation, schema and operational status before designing sync. |
| Smart Desa Tabalong | Local-government platform: attendance with geotagging, correspondence/TTE, statistics, archives/reports, tiered access, digital guestbook/feedback | Practical regional dashboard, citizen interaction, role-based access, consolidated reporting | Government-owned local implementation; use as a workflow reference, not a universal national specification. |
| Panda / Panda SID | Population, correspondence, citizen requests, asset inventory, village statistics, vulnerable-group analysis and service kiosk | Single data reused for many tasks, quick service request dashboard, reusable data, citizen self-service | Vendor feature pages; distinguish live capabilities from prototype/marketing statements. Avoid its finance scope. |
| DIGIDES / DigitalDesa | General administration registers, population, Prodeskel sync, mobile service, attendance/guestbook, WebGIS and monitoring dashboards | Register coverage, mobile service, maps and supervisory views | Vendor descriptions; verify actual feature behavior and data export/import. Exclude finance/Siskeudes Online. |
| SIMPELS / Simpeldesa | Centralized population, online service requests, status tracking, notifications, social/economic participation and village marketplace | Resident-facing request tracking, notifications, two-way communications | Vendor descriptions and service claims; avoid expanding DESAKU OS into unrelated marketplace/economy initially. |
| SiapDesa | Task groupings for letters, population, citizen services, news and website; claims simple interface, role access and integrated modules | Task-oriented product navigation and linked internal/citizen workflows | Vendor site presents product claims and dashboard screenshots; verify in demo before adopting details. |
| Admindes | Population filters, automated letters, QR verification, Excel import, resident login, archives | Bulk import, quick search/filter, QR document validation | Vendor feature claims; verify security, consent, identity verification and actual user journey. |
| EasyDes | Admin web, mobile app, public SmartVillage website and display; quick services and kiosk | Separate staff workspace and public service channel; multi-device access | Vendor product claims; inspect operational details and accessibility. |
| OpenDK | Aggregates village data from OpenSID for subdistrict/regency monitoring and statistics | Future regional-level dashboards with explicit governance and data-sharing controls | Adjacent system, not a village administration replacement. |

## 2. UX problems DESAKU OS should deliberately avoid

These are design risks inferred from the complexity of broad village administration systems; they are not claims that every listed product has each problem.

1. **Menu overload:** exposing every register, master table, report, and configuration as a first-level menu.
2. **Repeated data entry:** retyping citizen, family, village, official, and address data in each form.
3. **Form-first instead of task-first:** users must understand the system's internal module structure before doing a routine task.
4. **Unclear status:** requests and documents do not clearly show who must act next, why they are waiting, or what is missing.
5. **Hidden configuration burden:** template, numbering, role, and report configuration requires technical knowledge.
6. **Role confusion:** every user sees features irrelevant to their daily responsibilities.
7. **Weak error recovery:** users cannot easily correct drafts, undo mistakes, or see a clear explanation of validation errors.
8. **Desktop-only assumptions:** forms and tables become difficult on modest laptops, tablets, or phones.
9. **Data silos:** citizen data, letters, meeting records, and archives are not connected through a common record.
10. **Over-automation without accountability:** automatic outputs lack source traceability, human approval, or audit history.

## 3. DESAKU OS proposed interaction model

### A. Home dashboard = “Pekerjaan Saya”
Show only:
- Tasks assigned to the signed-in user.
- Incoming requests needing review.
- Drafts and documents waiting for approval.
- Today's agenda and upcoming meetings.
- A few high-value village indicators, limited by permission.
- One prominent “Buat” action for common tasks.

Avoid a wall of charts. A dashboard should answer: **What needs my attention now?**

### B. Task-oriented navigation

Suggested primary navigation:
1. **Beranda**
2. **Pelayanan** — incoming resident requests, letters, service tracking.
3. **Penduduk** — residents, families, population events, demographic search.
4. **Pemerintahan** — village officials, organization, territory, BPD and institutions.
5. **Administrasi** — general registers, agenda, correspondence archive, official documents.
6. **Perencanaan** — RPJMDes/RKPDes documentation and deliberation records, subject to verified legal rules.
7. **Aset** — asset inventory and supporting documents only; no financial accounting.
8. **Arsip** — searchable official document repository and retention metadata.
9. **Laporan** — operational and legally required outputs, filtered by role.
10. **Pengaturan** — users, roles, village profile, templates, numbering and integrations.

Menus should be permission-aware. Do not expose advanced configuration to ordinary operators.

### C. “One data, many uses”
- Enter a resident/family record once.
- Use that record to prefill letters and service applications.
- Reuse territory and official data in registers, invitations and reports.
- Link every generated document to its source record and audit trail.
- Keep corrections traceable; do not silently overwrite official history.

### D. Progressive disclosure
- Default screen shows the common fields and next action.
- Advanced/legal fields are in a clearly named “Detail lanjutan” section.
- Explain each mandatory field in plain Indonesian.
- Pre-fill only from trusted, current records; show the source and let authorized users correct errors.
- Validate at field level and explain how to fix errors.

### E. Consistent document workflow
**Buat → Lengkapi → Periksa → Ajukan → Setujui/Tolak → Terbitkan → Arsipkan**

Each item shows:
- Current status.
- Responsible role/person.
- Required next action.
- Missing data or rejection reason.
- Complete history and timestamps.

Do not bypass official approval/signature requirements. Digital signature integration must use legally appropriate providers and authorized signers.

### F. Citizen service channel
- Residents can submit a request and receive a tracking number.
- Show status and any required correction.
- Keep sensitive internal notes hidden from the applicant.
- Offer assisted service at the village office for residents who do not use smartphones.
- Do not make smartphone access mandatory for public services.

### G. AI as a helper, not authority
- Draft a letter from verified data and an approved template.
- Summarize meeting notes into a draft minute.
- Find regulations and quote exact source/article.
- Detect missing fields and inconsistent values.
- Never invent legal basis, population facts, approval, or signatures.
- Require authorized human review for official output.

## 4. Proposed usability acceptance criteria

| Area | Acceptance test |
|---|---|
| Common task discoverability | New operator can locate “Buat Surat” from the home screen without training. |
| Letter creation | A common letter can be drafted using an existing resident record without retyping known data. |
| Status transparency | Every request displays status, next responsible role, and reason for any hold. |
| Data reuse | A change to an authorized resident record is reflected in subsequent new drafts, while already-issued documents remain immutable snapshots. |
| Role clarity | Users only see actions and records within their permission scope. |
| Error recovery | Validation errors explain the problem and how to fix it; drafts can be resumed. |
| Responsive use | Core workflows remain usable on desktop, tablet and mobile widths. |
| Auditability | Creation, changes, approvals, issuance, export and access to sensitive records are logged as appropriate. |
| Accessibility | Labels, keyboard navigation, readable contrast, clear focus, and non-color-only status cues. |
| Privacy | NIK/KK and other sensitive fields are masked unless the role needs to see them. |

## 5. Recommended research priority

1. OpenSID hands-on walkthrough: population, family, population events, letters, registers, user roles, reports, configuration.
2. SIDEKA-NG and Prodeskel: data standards and integration boundaries.
3. Smart Desa Tabalong: practical workflows for TTE, archive, attendance and dashboard.
4. Panda, DIGIDES, SIMPELS, SiapDesa and Admindes: compare resident requests, reusable data, imports, search and QR verification.
5. Validate all workflows with actual Hendrosari staff before freezing requirements.

## 6. Sources

- OpenSID project: https://github.com/OpenSID/OpenSID
- OpenSID user guide: https://panduan.opendesa.id/opensid
- OpenSID product and demo: https://opendesa.id/produk/opensid
- SIDEKA-NG portal: https://portal.desa.id/
- Prodeskel Bina Pemdes guide: https://prodeskel.binapemdes.kemendagri.go.id/panduan/1_pendahuluan.htm
- Smart Desa Tabalong: https://smartdesa.tabalongkab.go.id/
- OpenDK: https://official-opendesa.desanta.id/produk/opendk
- Panda features: https://www.panda.id/fitur/
- Panda applications: https://www.panda.id/aplikasi/
- DIGIDES features: https://digitaldesa.id/fitur/
- SIMPELS: https://www.simpels.id/
- Simpeldesa: https://www.simpeldesa.com/home
- SiapDesa: https://siapdesa.com/
- Admindes: https://admindes.com/admindes/
- EasyDes: https://www.easydes.id/
- TERAZ Desa: https://teraz.id/produk/teraz-desa

## 7. Research limitations

This is a desk-research comparison of public documentation and vendor/government product descriptions plus a repository-level inspection of OpenSID's public root. It is not a completed usability test, security audit, accessibility audit, or verification of all advertised features. A hands-on demo walkthrough and user validation are still required before implementation.
