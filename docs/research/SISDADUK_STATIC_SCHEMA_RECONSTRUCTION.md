# SISDADUK 3.0.1.3 — Static Schema and Workflow Reconstruction (Preliminary)

**Status:** Static reverse-engineering notes; database schema not yet decoded  
**Source package:** User-supplied SISDADUK installation ZIP, configuration, executable, DLLs and Access database  
**Safety:** No executable or DLL was run. No resident records, NIK, KK, serial, passwords, or connection secrets are reproduced here.

## 1. Evidence examined

The package contains:
- Windows PE/.NET application executable `Sisdaduk.exe`.
- `sisdaduk.penduduk.dll`, `sisdaduk.report.dll`, `layanankilat.core.dll`, `layanankilat.data.dll`, `huda.web.id_v.01.dll`.
- Access Jet database `sisdaduk301.db` and a separate Access database `report.crp`.
- `sisdaduk.ini` configuration.
- Word templates, Excel report/output files, report binary resources, images and temporary files.

Configuration evidence identifies SISDADUK version 3.0.1.3 and village label Hendrosari. The INI also contains a serial/license value and local path; sensitive values are intentionally omitted.

The database file header identifies a Microsoft Access Database / Standard Jet DB. Its presence and configured path indicate it is the main data file used by this package. This is not yet proof of the exact runtime database path on the original machine.

## 2. Database schema evidence from application SQL

The executable contains parameterized INSERT statements showing the following field counts:

### 2.1 `penduduk`
- INSERT lists 41 fields: `b` through `z`, then `aa` through `ap`.
- A SELECT explicitly retrieves the same 41 fields.
- The application performs lookups and updates against `penduduk`.
- Observed search conditions include `b`, `f`, `g`, `j`, `k`, `p`, `ah`, and `ai`.
- Code strings indicate `g` is used as a name-like search/display value in several forms; `f` is used in a query associated with a person/family relationship; `p` is used in grouped counts; `j` is used for grouped categories; `ah` and `ai` are boolean-like filters. Do not assign exact business meaning to every coded column without decoding the form bindings and database metadata.

A field-to-label map must be recovered from the DataTable column mapping, form controls, report definitions, and schema. It is unsafe to infer all 41 meanings from letter names or partial SQL alone.

### 2.2 `dhkp`
- INSERT lists 15 fields: `b` through `p`.
- SELECT * is used.
- Exact domain meaning and field mapping are not yet confirmed.

### 2.3 `lainnya`
- INSERT lists 21 fields: `a` through `u`.
- Queries filter `a` using values such as `pejabat`, `pass`, and `version`.
- It appears to hold multiple categories of application configuration/reference data. Exact structure and security implications require schema inspection. Do not assume all records are harmless settings.

### 2.4 Other observed table/object names

SQL strings reference:
- `translate` (fields `code`, `txt`, `section`; code lookups for AGAMA, PENDIDIKAN, PEKERJAAN).
- `statistik`, `statistiklist`.
- `mdk`, `bmp`, `photo`.
- `header`, `header_kecil`, `footer`.
- `ktp_pemohon`, `ktp_ayah`, `ktp_ibu`.
- `f101_pemohon`, `f101_kk`, `f101a`, `f101b`.
- `f2_pemohon`, `f2_ayah`, `f2_pelapor`, `f2saksi`.
- `n_jodoh`, `arsip`, `user`, `tuser`.
- Other report/query identifiers such as `rimriadkop`, `rimriad`, `rimkk`, `Fheader`.

These are code-level references, not a verified list of physical tables in the Access file. Some may be temporary tables, report staging objects, legacy compatibility objects, or created dynamically.

## 3. Observed population workflows

Static strings and SQL indicate the following behavior paths:

1. Search resident records by name-like field, NIK-like/key field, and other attributes.
2. Add/edit resident data with a parameterized 41-field insert.
3. Create a new family card and add family members.
4. Query grouped categories for statistics.
5. Maintain reference values for religion, education, and occupation via `translate`.
6. Filter records by boolean-like status columns `ah` and `ai`.
7. Generate population forms and reports, including F-1.01, F-1.05, F-1.15, F-1.16, F-1.23, F-1.24, F-1.27, F-1.28, F-1.31 and F-1.38.
8. Generate or stage data for KTP/identity and F-1 forms through intermediate named tables.

This suggests the application combines resident master data, reference tables, form staging, and report generation in one desktop database. It does not establish whether the forms comply with the latest applicable rules.

## 4. Important code-level observations

- The main executable contains SQL that deletes and reinserts rows in several report/form staging tables. Determine whether these are global shared staging tables; if so, concurrent users or interrupted operations could overwrite each other's work.
- The code includes direct SQL UPDATE and DELETE operations against `penduduk`; transaction boundaries and rollback behavior are unknown.
- The executable includes an `arsip` table creation statement with a counter primary key and generic string fields. This suggests at least one archive-related data structure, but its actual use is not established.
- Backup/restore labels and messages are present in a separate support DLL.
- Temporary Excel files are included in the supplied package. They may contain exported data and should be treated as potentially sensitive until inspected and redacted.
- The INI includes a serial/license value. Do not commit original INI, database, exports, or credentials into a public repository.

## 5. Limitations and unresolved evidence

The analysis environment does not currently contain an Access/Jet reader (for example, mdbtools, Jackcess/UCanAccess, or an ODBC driver). Package installation was unavailable because external package repositories could not be reached. Therefore:
- No physical table catalogue has been read from the database.
- No actual column types, indexes, primary keys, foreign keys, relationships, row counts, or record values have been inspected.
- No data integrity or duplicate analysis has been performed.
- No backup/restore test has been performed.
- No application runtime behavior has been tested.
- The SQL strings are evidence of code intent, not proof that every referenced query succeeds against this database.

## 6. Security and privacy handling

Treat all package contents as confidential because the temporary spreadsheets and database may contain personal data. Keep them out of public GitHub. Before any future sharing:
- Work only on a verified copy.
- Anonymize NIK, KK, names, addresses, phone numbers, dates of birth, and other identifiers.
- Remove serial/license values and credentials from configuration.
- Inspect exported spreadsheets and report files for personal data.
- Do not run the executable on a production computer for audit purposes.
- Preserve the original package read-only and record hashes for chain-of-custody.

## 7. Next technical steps

1. Obtain an isolated Windows VM or a trusted offline Access/Jet parsing environment with a compatible reader.
2. Open a copy of `sisdaduk301.db` read-only and export only schema metadata: table names, columns, types, indexes, relationships, and row counts.
3. Compare physical schema with the 41-column `penduduk`, 15-column `dhkp`, and 21-column `lainnya` INSERT statements.
4. Inspect .NET metadata and form designer resources to map coded fields to UI labels without executing the application.
5. Inspect Crystal Reports definitions and Word templates for field names and report purposes.
6. Build a data dictionary with evidence source and confidence for every field.
7. Only after anonymization, run integrity tests on a copy: nulls, duplicate keys, orphan family references, invalid codes, and inconsistent household membership.
8. Produce a separate DESAKU OS migration mapping; do not copy legacy column names or legacy schema directly into the new product.

## 8. DESAKU OS design implications

- Use descriptive field names and normalized reference tables, not opaque letter columns.
- Separate resident identity, family/household membership, address history, and population events.
- Model family membership with effective dates and relationship types; do not assume one permanent family structure.
- Store source/provenance, verification status, change history, and actor for sensitive data.
- Treat population events as explicit, auditable records rather than only boolean flags.
- Separate official document issuance snapshots from mutable resident master data.
- Use server-side authorization, tenant isolation, encryption, and audited access to NIK/KK.
- Make import/export a controlled migration workflow with validation and reconciliation, not a direct database copy.

**Conclusion:** The supplied source package reveals meaningful application workflows and several database objects, but the physical Access schema remains unverified. This document is a preliminary reverse-engineering map, not a complete database audit or security certification.
