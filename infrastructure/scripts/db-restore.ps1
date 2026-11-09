# =============================================================================
# Elovira Enterprise PostgreSQL Database Restore Automation Script
# Usage: powershell -ExecutionPolicy Bypass -File infrastructure/scripts/db-restore.ps1 -BackupFile <path>
# =============================================================================

param (
    [Parameter(Mandatory=$true)]
    [string]$BackupFile
)

$ErrorActionPreference = "Stop"

$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "elovira_core" }
$env:PGPASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "postgres" }

# Locate psql executable
$PSQL = if ($env:PSQL_PATH) {
    $env:PSQL_PATH
} elseif (Test-Path "C:/Program Files/PostgreSQL/17/bin/psql.exe") {
    "C:/Program Files/PostgreSQL/17/bin/psql.exe"
} elseif (Test-Path "C:/Program Files/PostgreSQL/18/bin/psql.exe") {
    "C:/Program Files/PostgreSQL/18/bin/psql.exe"
} else {
    "psql"
}

if (!(Test-Path $BackupFile)) {
    Write-Error "Backup file not found at path: $BackupFile"
    exit 1
}

$HASH = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash
Write-Host "==> Restoring backup from: $BackupFile"
Write-Host "    Integrity SHA-256: $HASH"

& $PSQL -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $BackupFile

Write-Host "==> Database restoration completed successfully!"
