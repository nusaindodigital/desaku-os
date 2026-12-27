# DESAKU OS — Evidence-Based Workflow Findings (Sprint 2)

**Date:** 27 December 2026  
**Status:** Desk research from official OpenSID guidance and public product documentation; hands-on timing tests remain pending.

## 1. OpenSID correspondence: precise workflow evidence

The OpenSID administration guide separates correspondence into configuration, printing, citizen requests, service archives, requirements, and electronic-signature features. The guide explains that letter data is drawn directly from the population database.

The TinyMCE guide describes a concrete flow:
- choose a configured letter;
- enter data not already present in the population database;
- preview the template and PDF;
- save as a draft/concept or proceed to print/save;
- handle requests, archives and rejected submissions in separate states.

This is useful functionality. The UX opportunity is to make it feel like one continuous task while retaining the distinct internal states and authorized controls.

**DESAKU OS proposal**
- One entry point: **Buat Surat**.
- Search resident / applicant first.
- Select a letter type from a plain-language catalogue.
- Prefill verified fields and ask only for missing data.
- Show required supporting documents contextually.
- Preview the document before submission.
- Route it to the authorized reviewer/signatory.
- After issuance, archive the immutable snapshot automatically.
- Keep advanced template editing, numbering configuration and TTE integration in administrator settings.

Do not flatten legal approval stages into a single “print” button. Simplicity must not remove accountability.

Sources:
- https://panduan.opendesa.id/opensid/halaman-administrasi
- https://panduan.opendesa.id/id/opensid/halaman-administrasi/layanan-surat/surat-tinymce

## 2. OpenSID feature breadth and menu overload risk

The administration guide documents many areas beyond the core administration scope, including health, assistance, land, development, marketplace, finance, analysis and system configuration. This breadth demonstrates why a village system can become complex when all modules are exposed together.

**DESAKU OS proposal**
- Keep the product modular internally.
- Expose a compact role-specific navigation.
- Make non-core/optional modules discoverable only when enabled and authorized.
- Keep finance/accounting outside DESAKU OS as agreed.
- Do not include health, marketplace or unrelated modules in the first release unless a validated legal/operational requirement justifies them.

Source: https://panduan.opendesa.id/id/opensid/halaman-administrasi

## 3. Panda: reusable data and validation patterns

Panda's public feature documentation describes family and resident records, population events, letter services, service requests, and data validation. Its newer public material emphasizes “record once, use across workflows”.

**DESAKU OS proposal**
- One canonical resident and family record per tenant, with source/provenance and history.
- Letters and applications reference the canonical record rather than copying personal data into separate module tables.
- Validation identifies missing, duplicate or inconsistent records but does not silently modify authoritative data.
- Any automated suggestion is reviewable and traceable.
- Keep personal data access tightly scoped.

Sources:
- https://www.panda.id/fitur/
- https://www.panda.id/aplikasi/
- https://www.panda.id/teknologi/

## 4. Specific simplification opportunities

| Current complexity pattern | Proposed DESAKU OS treatment | Guardrail |
|---|---|---|
| Separate menus for letter settings, printing, requests, archive, requirements and TTE | Single task entry; contextual progress/status; admin settings separate | Preserve approval, audit and document state |
| Repeated resident data entry | Prefill from canonical records | Show provenance; allow only authorized corrections |
| Broad module list for every user | Role-specific navigation and work queues | Enforce authorization on server/database |
| Complex template configuration | Ready-to-use templates with controlled customization | Version templates; approval before activation |
| Multiple request states hidden in separate screens | One request inbox with clear status filters | Separate public and internal data |
| Bulk data changes | Import wizard with preview, validation and reconciliation | No blind overwrite; log every batch |
| Unclear document history | Unified timeline | Immutable issued-document snapshot |

## 5. Proposed measurable usability targets (to validate, not yet achieved)

These are design targets, not measured performance claims:
- Routine letter draft: no more than 5 primary user decisions after selecting “Buat Surat”.
- Reuse existing resident data without retyping fields already verified.
- Common task reachable from home in at most 2 navigation transitions.
- Every pending item visibly identifies status, next responsible role, and blocking reason.
- Draft recovery available after interruption.
- A first-time operator completes a tested common task without needing a training manual.
- No cross-tenant access or unauthorized personal-data disclosure in security tests.

## 6. Required field research

We must not invent the village's real operating procedure. Before finalizing letter workflow:
1. Select the three most frequently issued letter types at Hendrosari.
2. Record their actual prerequisites, source documents, legal basis, numbering and signatory route.
3. Walk through the equivalent OpenSID demo flow.
4. Count steps and record repeated fields, errors and handoffs.
5. Test a DESAKU OS prototype with an operator and reviewer.
6. Adjust the flow based on task completion and user feedback.

## 7. Evidence limitations

- Official OpenSID guidance is strong evidence of documented product workflow, but not a measurement of usability.
- Panda documentation is vendor-published product information, not independent verification.
- No live test or timed task was performed in this sprint.
- No current legal basis for each letter template was established here; legal mapping is a separate required workstream.
