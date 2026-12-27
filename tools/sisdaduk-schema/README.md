# Export-SisdadukSchema.ps1

Purpose: export **schema metadata only** from a copy of a Microsoft Access/Jet database. It does not read or export resident rows, names, NIK, KK, or application settings.

## Safety
- Close SISDADUK before making the copy.
- Run this against a copy of sisdaduk301.db, never the original.
- Store output in a private folder. Review it before sharing.
- Do not upload the database, resident exports, or license/configuration files to GitHub.
- The script opens the database read-only and only calls OleDb metadata APIs.

## Usage

Open Windows PowerShell (5.1 or newer):

    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
    .\Export-SisdadukSchema.ps1 -DatabasePath "D:\Audit\sisdaduk301.db" -OutputDirectory "D:\Audit\schema-output"

The machine needs the Microsoft Access Database Engine (ACE) provider matching the PowerShell process architecture. The script tries ACE 16.0 and then 12.0. If neither exists, install the official Microsoft Access Database Engine from Microsoft, or use a trusted isolated machine where it is already installed. Do not download database readers from untrusted sites.

## Output
- schema.json: table, column, index, and foreign-key metadata where supported by the provider.
- tables.csv, columns.csv, indexes.csv, foreign_keys.csv: convenient flat exports.
- database.sha256.txt: SHA-256 of the copied database file.
- provider.txt: provider and execution details.

No table row contents are exported. Access providers may expose system tables; those are excluded by default.