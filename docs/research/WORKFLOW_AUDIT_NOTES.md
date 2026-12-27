# DESAKU OS — Workflow Audit Notes: OpenSID and Comparator Evidence

**Research date:** 27 December 2026  
**Status:** Desk audit; live-demo task testing still pending.

## 1. OpenSID administration guide: observed information architecture

The OpenSID administration guide describes a broad administrative workspace. In the section for correspondence, it groups:
- Pengaturan Surat
- Cetak Surat
- Permohonan Surat
- Arsip Layanan
- Daftar Persyaratan
- Surat TTE

The guide also documents separate surat-dinas configuration, printing and archive workflows, and a Secretariat grouping including public information, inventory and letter classification.

This is functionally comprehensive, but it creates a UX design question: users who only need to issue a routine letter should not need to understand all configuration and archive concepts before completing the task.

**DESAKU OS response:** put the common action “Buat Surat” first; keep template setup, requirements configuration, numbering, TTE setup and archive administration in authorized administration/configuration screens. Keep the underlying capabilities and audit history.

Source: https://panduan.opendesa.id/opensid/halaman-administrasi

## 2. OpenSID source repository: engineering evidence

The public repository root exposes a large application structure, modules, assets, tests, Composer dependencies, and Playwright configuration. The public README describes community development and the public demo. This is evidence of a mature, broad codebase and testing investment; it is not evidence that every screen is difficult or that the application is unusable.

The public README also describes a public/general distribution and a Premium distribution with differing release timing/features. DESAKU OS should benchmark only capabilities we can lawfully inspect and should not assume Premium-only features are present in the public build.

The release notes currently surfaced in the public branch include security fixes concerning privilege escalation, user enumeration, IDOR and unauthorized document access. These are important security test categories for DESAKU OS.

Sources:
- https://github.com/OpenSID/OpenSID
- https://github.com/OpenSID/OpenSID/blob/umum/catatan_rilis.md
- https://github.com/OpenSID/OpenSID/tree/umum/tests

## 3. Smart Desa Tabalong: evidence of a role-separated experience

The official Smart Desa Tabalong site describes six main areas:
- Geotagged attendance
- Correspondence and certified electronic signatures
- Integrated statistics/data
- Archive and reports
- Tiered role access
- Digital guestbook and feedback

Its public-facing description separates residents from village officials. The official Android listing says residents can access public information without an account, while village officials sign in with existing employee credentials and see features according to their authority. The listing also describes a work dashboard, attendance, correspondence/archive, and an e-signature inbox.

**DESAKU OS response:** separate the public service surface from the internal staff workspace; apply role-specific work queues; do not force every resident to create an account merely to read public information or use a simple QR-based service where lawful and practical.

Sources:
- https://smartdesa.tabalongkab.go.id/
- https://play.google.com/store/apps/details?id=id.go.tabalongkab.smartdesa

## 4. SIDEKA-NG: interoperability is a design constraint

The official SIDEKA-NG portal describes a platform provided by Komdigi and collaboratively administered across provincial, regency and village levels. It describes interoperability with Kemendagri systems (including Siskeudes and Prodeskel) and Kemendes' SID.

**DESAKU OS response:** do not build a competing national registry or assume direct access to government systems. Model import/export, data provenance, field mapping and reconciliation as controlled integration capabilities. Any API or data exchange requires confirmation of official technical access, lawful basis, authorization and current data standards.

Source: https://portal.desa.id/

## 5. Panda: evidence for “record once, use many times”

Panda's public product material describes linked family/person records, population events, letter generation from stored population data, and citizen service requests. Its more recent product description explicitly emphasizes recording data once and reusing it across service, statistics and regional dashboards.

**DESAKU OS response:** build a single authoritative record with controlled reuse, rather than independent copies in each module. Maintain source, last verification, actor and change history. Do not implement Panda's financial/accounting scope.

Sources:
- https://www.panda.id/fitur/
- https://www.panda.id/teknologi/
- https://www.panda.id/fitur-panda-sid-7-cara-ampuh-kelola-desa/

## 6. Design decisions supported by this evidence

| Evidence | UX decision |
|---|---|
| OpenSID has distinct letter settings, printing, requests, requirements, TTE and archives | One simple “Buat Surat” workflow; advanced setup remains separate and permission-gated |
| Smart Desa separates resident/public and staff surfaces | Public portal and internal workspace are distinct experiences |
| Smart Desa shows authority-based internal features | Role-aware dashboard and action-level permissions |
| Panda describes reusing population data for letters and services | One authoritative resident/family data model with safe reuse |
| SIDEKA-NG describes multi-level interoperability | Controlled, standards-based import/export; no assumed government API |
| OpenSID release notes include access-control and IDOR fixes | Security regression tests cover cross-tenant access, IDOR, privilege escalation and document downloads |

## 7. What we have not yet proven

- We have not measured how many clicks or minutes OpenSID takes for a real operator to issue a specific letter.
- We have not completed a live-demo walkthrough of every OpenSID module or verified Premium-only workflows.
- We have not performed a usability test with Hendrosari staff.
- We have not verified current legal validity of every document template or administrative register.
- We have not confirmed official API access or data-sharing agreements for SIDEKA-NG, Prodeskel, Siskeudes or other systems.
- We have not performed security testing of these third-party platforms.

## 8. Next validation sprint

1. Select three high-frequency tasks at Hendrosari: issue a common letter, locate/update a resident record, and process an incoming service request.
2. Walk through equivalent OpenSID tasks using a demo account; record exact steps, required fields, screens, outputs and role permissions.
3. Measure task completion time, number of navigation changes, repeated fields, validation errors and points of confusion.
4. Compare with at least one other demo where access is available.
5. Prototype a shorter DESAKU OS flow and test it with an operator before implementing the full module.
