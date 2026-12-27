# SISDADUK Template Token Resolver Audit

**Status:** static inspection only; resolver mapping remains unverified  
**Scope:** uploaded SISDADUK package, especially the application executable and supporting assemblies  
**Handling:** no application or DLL was executed; no resident rows or populated example values are reproduced here.

## Objective

Determine whether the Word template expressions observed in the Hendrosari DOCX files (for example, `[c.e]`, `[b.e]`, and `[c.j]`) can be traced to the application's runtime data objects or physical Access database columns.

## Evidence inspected

- Static strings from `Sisdaduk.exe` and supporting assemblies, including `huda.web.id_v.01.dll`, `layanankilat.core.dll`, `layanankilat.data.dll`, `sisdaduk.penduduk.dll`, and `sisdaduk.report.dll`.
- Previously inspected DOCX package XML and visible adjacent labels in the Hendrosari templates.
- Previously recovered SQL string fragments in the executable.
- A second targeted Unicode-string scan across all available assemblies, including the main executable, searching for template, DOCX, Word, replacement, regex, field, and document-generation terms.

## Findings

1. The helper assembly `huda.web.id_v.01.dll` contains generic .NET string/regular-expression related symbols (including `Replace` and `Regex`) and a string identifying a template directory with DOCX template names. This is not sufficient to prove that this assembly resolves the bracket expressions.
2. The inspected string output did not reveal a definitive resolver routine, token grammar, object-to-token dictionary, or a mapping from expressions such as `[c.e]` to named database fields.
3. The DOCX labels provide evidence of the *intended meaning in those specific templates* for several expressions, but they do not establish the source object, database column, transformation rules, null handling, formatting, or whether the token is resolved by the main executable or a helper library.
4. SQL fragments previously recovered from the executable show a 41-column positional insert/select pattern for `penduduk`. They do not establish that token group `c` maps to that table, nor which ordinal/column a token suffix represents.
5. A targeted string scan of the main executable found explicit template paths for `\\template\\umum.docx` and `\\template\\p01.docx` through `p04.docx`, as well as regional template paths. This confirms that the executable references these DOCX templates; it does not expose the code path that loads and populates them.
6. The same targeted scan did not surface a clear token grammar or a resolver method name in the available assemblies. A string scan cannot inspect all managed method logic, so this is an absence of string-level evidence, not proof that a resolver is absent.
7. The physical Access table catalog, column definitions, indexes, and relationships are still unavailable. The read-only schema exporter has been committed but has not yet been run against a copy of the database on a Windows machine with the Microsoft ACE OLEDB provider.

## Confidence and limitations

| Question | Current result | Confidence |
|---|---|---|
| Do the Hendrosari DOCX templates contain bracket-style expressions? | Yes, confirmed by static DOCX XML inspection. | High |
| Do adjacent labels support meanings for selected expressions? | Yes, for the specific template occurrences documented in the template-binding findings. | Medium–high |
| Does the main executable reference the Hendrosari DOCX template paths? | Yes, paths for `umum.docx` and `p01.docx`–`p04.docx` appear in its static strings. | High |\n| Is the token resolver located in a specific assembly? | Not established by the available string-level inspection. | Low |
| Does `[c.*]` map directly to physical `penduduk` columns? | Not established. | Low |
| Are token suffixes stable database column identifiers? | Not established. | Low |
| Has runtime document generation been tested? | No. | Not tested |

## Required next evidence

1. Run `tools/sisdaduk-schema/Export-SisdadukSchema.ps1` on a *working copy* of `sisdaduk301.db` in Windows with ACE OLEDB 16.0 or 12.0 installed.
2. Return the generated `schema.json` and, if generated, `tables.csv`, `columns.csv`, `indexes.csv`, and `foreign-keys.csv`. These files should contain schema metadata only; do not send resident exports or backups.
3. For a definitive token map, inspect managed method bodies with a .NET decompiler (for example ILSpy) and trace the document-generation call path from template loading through replacement. Record method/class names and mapping logic without publishing personal values.
4. Compare the resolver's source object and transformations with the Access schema. Only then promote any mapping from “template label inference” to “verified field mapping”.
5. If practical, validate with a synthetic test database and synthetic resident record, never a real resident record. Confirm missing values, date/number formatting, repeated tokens, and behavior when a token is unknown.

## DESAKU OS migration rule

Do not copy the legacy token scheme or assume that its letter groups are a sound domain model. Treat each confirmed source field as a migration input only after its meaning, provenance, constraints, and authoritative source are established. Map it to a normalized DESAKU OS domain field with explicit transformations and validation. Preserve source-to-target lineage and migration exceptions; do not silently discard ambiguous values.

## Security and privacy

- Keep the original executable, DLLs, Access database, and populated DOCX files private.
- Do not commit binaries, database files, raw exports, resident rows, or populated example values to the public repository.
- Mask NIK/KK and other personal identifiers in any diagnostic output.
- Run all future reverse-engineering and migration tests on copies with synthetic or properly de-identified data.
