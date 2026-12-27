# SISDADUK Database Access Blocker and Recovery Plan

**Status:** static inspection; protected database has not been opened or modified  
**Date:** 2026-12-27  
**Privacy:** no passwords, license values, resident rows, or populated documents are recorded here.

## What happened

The Windows workstation has Microsoft Access 2019 32-bit and Windows/PowerShell 64-bit. No OLE DB providers were enumerated in the tested 64-bit PowerShell process. The metadata exporter therefore could not open the database through ACE OLEDB.

When the user selected the copied `D:\Audit\sisdaduk301.db` file in Access, Access displayed a **Password Required** dialog. This is direct evidence that the file is protected by a database password (or is being interpreted by Access as requiring one). No password guesses or password-removal attempts were made.

## Additional static evidence from the SISDADUK package

A static string scan of the supplied executable and assemblies found:
- The main executable contains a Jet OLEDB connection-string fragment for the separate `report.crp` file, including a database-password property.
- The data helper assembly contains a Jet OLEDB provider/data-source connection-string prefix.
- The available string-level evidence does **not** establish the password for `sisdaduk301.db`, nor prove that the password string associated with `report.crp` is relevant to the main resident database.
- The INI file contains configuration sections for data path/file, version, village/license metadata and support links. Sensitive values were not copied into this report.

This evidence supports the existence of an application-managed Jet database connection, but it does not yet disclose the main database credential or prove how it is supplied at runtime.

## Corrected recovery strategy

Do not continue installing database engines or asking the user to try passwords.

1. Preserve the original database and work only on a copy.
2. Prefer an authorized read-only connection through the SISDADUK application's own supported workflow, if it offers a schema/backup/diagnostic export.
3. If no supported export exists, inspect the managed application code and configuration flow to determine how the main database connection is constructed. Do not expose or publish any credential discovered during that analysis.
4. Use a compatible Jet/ACE reader only after identifying the correct provider architecture and the legitimate database password source.
5. If opening the protected file remains impossible, continue DESAKU OS analysis using the evidence already established from SQL strings, application forms, report templates and DOCX token bindings. Mark physical schema details as unverified until obtained.

## User-facing next step

No further Office installation or database-password guessing is required from the user at this stage. Continue static analysis independently. Ask for a user action only if a specific, safe, necessary operation is identified and the reason is explained.
