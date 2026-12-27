param(
    [Parameter(Mandatory = $true)]
    [ValidateScript({ Test-Path -LiteralPath $_ -PathType Leaf })]
    [string]$DatabasePath,

    [Parameter(Mandatory = $true)]
    [string]$OutputDirectory,

    [switch]$IncludeSystemTables
)

$ErrorActionPreference = 'Stop'
$resolvedDb = (Resolve-Path -LiteralPath $DatabasePath).Path
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$outDir = (Resolve-Path -LiteralPath $OutputDirectory).Path

$providers = @('Microsoft.ACE.OLEDB.16.0', 'Microsoft.ACE.OLEDB.12.0')
$selectedProvider = $null
$connection = $null
foreach ($provider in $providers) {
    try {
        $candidate = New-Object System.Data.OleDb.OleDbConnection
        $candidate.ConnectionString = "Provider=$provider;Data Source=$resolvedDb;Mode=Read;Persist Security Info=False;"
        $candidate.Open()
        $connection = $candidate
        $selectedProvider = $provider
        break
    } catch {
        if ($candidate) { $candidate.Dispose() }
    }
}

if (-not $selectedProvider) {
    throw 'ACE OLEDB provider not found or database could not be opened read-only. Install the official Microsoft Access Database Engine matching this PowerShell architecture.'
}

try {
    $tables = @()
    $columns = @()
    $indexes = @()
    $foreignKeys = @()

    $tableSchema = $connection.GetSchema('Tables')
    foreach ($row in $tableSchema.Rows) {
        $tableName = [string]$row['TABLE_NAME']
        $tableType = [string]$row['TABLE_TYPE']
        if (-not $tableName) { continue }
        if (-not $IncludeSystemTables -and ($tableName.StartsWith('MSys') -or $tableType -eq 'SYSTEM TABLE')) { continue }

        $tables += [pscustomobject]@{
            TableCatalog = [string]$row['TABLE_CATALOG']
            TableSchema = [string]$row['TABLE_SCHEMA']
            TableName = $tableName
            TableType = $tableType
        }
    }

    foreach ($table in $tables) {
        $restriction = New-Object string[] 4
        $restriction[2] = $table.TableName
        try {
            $columnSchema = $connection.GetSchema('Columns', $restriction)
            foreach ($row in $columnSchema.Rows) {
                $columns += [pscustomobject]@{
                    TableName = $table.TableName
                    ColumnName = [string]$row['COLUMN_NAME']
                    OrdinalPosition = $row['ORDINAL_POSITION']
                    DataType = $row['DATA_TYPE']
                    CharacterMaximumLength = $row['CHARACTER_MAXIMUM_LENGTH']
                    NumericPrecision = $row['NUMERIC_PRECISION']
                    NumericScale = $row['NUMERIC_SCALE']
                    IsNullable = $row['IS_NULLABLE']
                    DefaultValue = $row['COLUMN_DEFAULT']
                }
            }
        } catch {
            Write-Warning "Could not read column metadata for $($table.TableName): $($_.Exception.Message)"
        }

        try {
            $indexSchema = $connection.GetSchema('Indexes', $restriction)
            foreach ($row in $indexSchema.Rows) {
                $indexes += [pscustomobject]@{
                    TableName = $table.TableName
                    IndexName = [string]$row['INDEX_NAME']
                    ColumnName = [string]$row['COLUMN_NAME']
                    OrdinalPosition = $row['ORDINAL_POSITION']
                    IsUnique = $row['UNIQUE']
                    IsPrimaryKey = $row['PRIMARY_KEY']
                    IsForeignKey = $row['FOREIGN_KEY']
                }
            }
        } catch {
            Write-Warning "Index metadata not supported for $($table.TableName): $($_.Exception.Message)"
        }

        try {
            $fkSchema = $connection.GetSchema('Foreign_Keys', $restriction)
            foreach ($row in $fkSchema.Rows) {
                $foreignKeys += [pscustomobject]@{
                    TableName = $table.TableName
                    ConstraintName = [string]$row['FK_NAME']
                    ColumnName = [string]$row['FK_COLUMN_NAME']
                    ReferencedTable = [string]$row['PK_TABLE_NAME']
                    ReferencedColumn = [string]$row['PK_COLUMN_NAME']
                }
            }
        } catch {
            Write-Warning "Foreign-key metadata not supported for $($table.TableName): $($_.Exception.Message)"
        }
    }

    $hash = (Get-FileHash -LiteralPath $resolvedDb -Algorithm SHA256).Hash
    $result = [ordered]@{
        ExportedAtUtc = [DateTime]::UtcNow.ToString('o')
        DatabaseFileName = [IO.Path]::GetFileName($resolvedDb)
        DatabaseSha256 = $hash
        Provider = $selectedProvider
        ReadOnly = $true
        DataRowsExported = $false
        Tables = $tables
        Columns = $columns
        Indexes = $indexes
        ForeignKeys = $foreignKeys
        Notes = @(
            'Metadata only. No table rows were queried or exported.',
            'Provider support for index and foreign-key schema collections varies.',
            'No row counts are collected because this script intentionally avoids querying resident data.'
        )
    }

    $result | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $outDir 'schema.json') -Encoding UTF8
    $tables | Export-Csv -LiteralPath (Join-Path $outDir 'tables.csv') -NoTypeInformation -Encoding UTF8
    $columns | Export-Csv -LiteralPath (Join-Path $outDir 'columns.csv') -NoTypeInformation -Encoding UTF8
    $indexes | Export-Csv -LiteralPath (Join-Path $outDir 'indexes.csv') -NoTypeInformation -Encoding UTF8
    $foreignKeys | Export-Csv -LiteralPath (Join-Path $outDir 'foreign_keys.csv') -NoTypeInformation -Encoding UTF8

    @("Provider: $selectedProvider", 'ReadOnly: True', 'DataRowsExported: False', "DatabaseSHA256: $hash") |
        Set-Content -LiteralPath (Join-Path $outDir 'provider.txt') -Encoding UTF8
    $hash | Set-Content -LiteralPath (Join-Path $outDir 'database.sha256.txt') -Encoding ASCII

    Write-Host "Schema metadata exported to: $outDir" -ForegroundColor Green
    Write-Host "Tables: $($tables.Count); Columns: $($columns.Count); Index rows: $($indexes.Count); Foreign-key rows: $($foreignKeys.Count)"
    Write-Host 'No resident records were exported.'
}
finally {
    if ($connection) { $connection.Close(); $connection.Dispose() }
}
