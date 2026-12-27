# SISDADUK SQL and Connection-Path Evidence Inventory

**Status:** static string inspection of supplied managed assemblies; no application execution  
**Database:** protected Access/Jet file; physical schema not read  
**Privacy:** this document excludes resident records, credentials, license values, and populated template examples.

## Why this inventory exists

The database cannot currently be opened through the available 64-bit PowerShell OLEDB providers. Access 2019 32-bit recognizes the copied `sisdaduk301.db` file but requests a database password. Rather than keep the user troubleshooting Office, this document records the additional facts recoverable from the executable and assemblies without opening the database.

## Connection evidence — important distinction

The main executable contains this connection-string fragment:

```
Provider=Microsoft.Jet.OLEDB.4.0;Data Source=...\report.crp;Persist Security Info=False;Jet OLEDB:Database Password=...
```

The omitted value is a password and is intentionally not reproduced.

Interpretation:
- The visible fragment is explicitly associated with `report.crp`, not conclusively with `sisdaduk301.db`.
- `huda.web.id_v.01.dll` and `layanankilat.data.dll` contain a Jet OLEDB provider/data-source prefix.
- These strings support the conclusion that the application uses Jet OLEDB for at least some database operations.
- They do **not** establish the main database password, whether the main database uses the same credential, or the exact runtime connection-string assembly path.
- Do not reuse a credential from the report database against the population database without independent authorization and evidence.

## SQL-backed logical data surfaces

The following table names and query shapes are present in static SQL strings. This is evidence that code references these names; it is not proof that every name is a persistent table in the protected database. Some may be temporary, import/export, or report-staging objects.

| Name / family | Static evidence | Safe interpretation |
|---|---|---|
| `penduduk` | SELECT/INSERT/UPDATE/DELETE; 41 named columns from `b` through `ap` in one generated adapter query | Core resident data object is strongly evidenced. Physical types, constraints and column meanings remain unknown. |
| `dhkp` | SELECT plus generated INSERT/UPDATE/DELETE over 15 columns `b`–`p` | Separate data surface; domain meaning and physical persistence need verification. |
| `lainnya` | Generated INSERT/DELETE over `a`–`u`; direct UPDATE of column `b` | Additional data surface; semantics unknown. |
| `translate` | SELECT `code` and `txt` by `section`; sections include AGAMA, PEKERJAAN, PENDIDIKAN | Lookup/code translation surface evidenced. |
| `tuser`, `user` | SELECT and UPDATE references | User/account-related surfaces; fields and authentication behavior unknown. |
| `arsip` | Explicit CREATE TABLE with `idx` counter primary key and fields `a`–`d` | A code path can create an archive-like table. Whether it is created in the main DB or a working DB must be traced. |
| `f101_kk`, `f101_pemohon`, `f101a`, `f101b`, `f2_ayah`, `f2_pelapor`, `f2_pemohon`, `f2saksi`, `ktp_ayah`, `ktp_ibu`, `ktp_pemohon`, `n_jodoh` | INSERT/DELETE statements | Form-processing or staging surfaces suggested by names and use; persistence and lifecycle unknown. |
| `header`, `header_kecil`, `Fheader`, `footer` | DELETE/UPDATE references | Document/report configuration surfaces suggested by names; verify physical objects. |
| `photo` | DELETE reference | Image/photo-related surface suggested; schema unknown. |
| `rimkk`, `rimriad` | INSERT/DELETE/SELECT references | Additional form/import-related surfaces suggested by names; semantics unknown. |
| `KILAT$` | INSERT with named population-like export columns | Excel worksheet/export target, not evidence of a source table. |

## Confirmed query-shape details

### Resident adapter

The executable and `sisdaduk.penduduk.dll` contain generated adapter SQL for:
- `SELECT b, c, ... ap FROM penduduk`
- INSERT into 41 columns `b` through `ap`
- UPDATE of those 41 columns
- DELETE/UPDATE matching a row using `b` and null-safe comparisons across other columns

The adapter's key predicate uses `b` as the first match field. This suggests it is treated as a key by that adapter, but does not prove a physical primary-key constraint or the business meaning of `b`.

Some generated adapter predicates treat columns `aa`, `af`, `ag`, `ah`, and `ai` differently from nullable fields. This is a code-generation observation, not a verified database constraint.

### Lookup values

Queries retrieve `code` and `txt` from `translate` for religion, occupation, and education sections. This supports a code/label lookup model in the legacy application. It does not prove the complete code lists or whether they match current national standards.

### Form and archive staging

The executable contains SQL that deletes and inserts records in several form-named objects and creates an `arsip` table. Because some objects are cleared before being repopulated, investigate whether they are transient work tables and whether concurrent sessions can interfere. No runtime concurrency or transaction test has been performed.

## What remains unverified

- Physical table list and table types.
- Column names, data types, lengths, defaults, nullability and ordinal order.
- Primary keys, unique constraints, indexes and foreign-key relationships.
- Whether SQL-referenced names are all present in `sisdaduk301.db`.
- Main database connection-string construction and authorized credential source.
- Transaction boundaries, locking, multi-user behavior and rollback safety.
- Whether staging tables are temporary, persistent or stored in another database.
- Actual row counts and resident-data quality.

## Recommended DESAKU OS implications

1. Do not recreate the legacy one-letter column scheme as the new schema.
2. Separate resident identity, household membership, demographic attributes, addresses/territory, vital events, movement history, and document workflow into explicit domains.
3. Treat religion, education, occupation, and other coded values as reference data with source/version provenance.
4. Model population changes as reviewed, auditable events rather than destructive overwrite wherever legal and operational rules require history.
5. Keep document-generation staging separate from authoritative resident records.
6. Do not migrate `user`/`tuser` credentials or legacy authentication hashes into the new platform.
7. Keep Siskeudes finance outside DESAKU OS scope.

## Next static-analysis tasks

- Trace which assembly owns the database configuration property and how the INI file is read, without exposing secret values.
- Trace the form/document workflow to distinguish persistent business entities from staging tables.
- Decompile managed method bodies in an isolated, trusted environment if a .NET metadata/decompiler tool becomes available; record method names and logic, not resident data or secrets.
- Obtain a schema-only export through an authorized application workflow or a compatible read-only provider after the password source is established.
- Validate all future data mappings with synthetic records.
