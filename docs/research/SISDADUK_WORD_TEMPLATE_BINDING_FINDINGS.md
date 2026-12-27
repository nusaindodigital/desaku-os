# SISDADUK Word Template Binding Findings (Static, Redacted)

**Status:** Static document-template inspection; not runtime validation.  
**Source:** Word DOCX files inside the user-supplied SISDADUK ZIP.  
**Privacy:** This report intentionally excludes populated sample values, personal names, birth dates, addresses, contact details and other personal data found in some bundled example documents.

## 1. Why this matters

The DOCX templates provide a second evidence stream for reconstructing SISDADUK's coded field bindings. Unlike the executable's opaque INSERT statements, some templates place a human-readable label next to a placeholder token. This can help map a subset of fields without guessing from column order.

This is **template-level evidence only**. A token such as `[c.m]` is not proven to be a physical Access column named `m`; it is a template substitution expression whose resolution must be traced through application code or form bindings.

## 2. Redacted template inventory

The archive includes the following Word templates:
- `program/template/p01.docx`
- `program/template/p02.docx`
- `program/template/p03.docx`
- `program/template/p04.docx`
- `program/template/umum.docx`
- `program/template/umum2.docx`

These templates include village letter layouts and resident data placeholders. Additional documents under `program/aceh/` and `program/ntb/` appear to be regional/sample templates; they are not assumed to be authoritative for Hendrosari or current Indonesian requirements.

## 3. Placeholder-to-label observations

The following pairings were visible in the Hendrosari-oriented template text:

| Placeholder token | Adjacent label/context | Candidate meaning | Evidence confidence |
|---|---|---|---|
| `[c.e]` | Nama Lengkap | Resident full name | E2 — template label |
| `[c.m]` | Tempat lahir | Place of birth | E2 — template label |
| `[c.n]` | Tanggal lahir | Date of birth | E2 — template label |
| `[c.p]` | Jenis kelamin | Sex | E2 — template label |
| `[c.q]` | Agama | Religion | E2 — template label |
| `[c.s]` | Pekerjaan | Occupation | E2 — template label |
| `[c.j]` | Alamat | Address | E2 — template label |
| `[c.k]` | RT | RT number | E2 — template label |
| `[c.l]` | RW | RW number | E2 — template label |
| `[b.e]` | Desa | Village name | E2 — template label |
| `[b.f]` | Kecamatan | Subdistrict name | E2 — template label |
| `[b.g]` | Kabupaten | Regency name | E2 — template label |
| `[b.w]` | Kepala [placeholder] | Possibly office/title wording | Low; context-dependent |
| `[a.f]` | Kecamatan | Possible administrative heading value | Low; context-dependent |

The `b.*` and `a.*` tokens may resolve village/territory/official profile data rather than resident fields. Do not merge them into the resident model without code-level proof.

## 4. Cross-checks and limits

- Multiple Hendrosari-oriented templates repeat the same resident placeholders for birth place/date, sex, occupation, RT/RW and village/subdistrict/regency.
- `umum2.docx` adds an explicit religion placeholder and a separate “Keterangan Lain” token.
- Template `p02.docx` is titled as a certificate of inability; `p03.docx` is an SKCK-related village certificate; `p04.docx` is an e-KTP recording certificate. These are observed template titles, not a determination that the formats remain legally valid.
- The archive also contains example documents from other regions with populated sample content. Those values were not copied into this report and must not be used as Hendrosari data.
- The templates do not establish validation rules, data types, nullability, source-table relationships, or whether tokens are still used by the current executable.

## 5. Updated mapping implications

1. Treat the placeholder tokens as a template binding layer, not as canonical field names.
2. Build a token registry in the reverse-engineering workspace: token, label, template, context, evidence level, resolver method and final source-field mapping.
3. Trace each token through the DOCX generation code and its data-binding source before linking it to a physical Access column.
4. Map confirmed concepts to descriptive DESAKU OS attributes (for example, `birth_place`, `birth_date`, `sex_code`, `occupation_code`, `rt_id`, `rw_id`), subject to legal and domain review.
5. Keep letter templates versioned and separate from resident master data. A letter must preserve an issuance snapshot rather than changing when a resident record is later corrected.

## 6. Next evidence required

- Identify the code path that resolves bracket tokens such as `[c.m]`.
- Match token resolver output to the Access schema metadata.
- Review all templates for duplicate or conflicting token meanings without extracting populated personal values.
- Validate the letter types and required wording against current authoritative rules before recreating them in DESAKU OS.

**Conclusion:** DOCX templates provide a useful, partially human-readable binding map for a subset of resident and village-profile fields. They improve the evidence base but do not replace physical schema extraction or resolver-code inspection.
