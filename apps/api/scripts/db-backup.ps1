# Enterprise PostgreSQL Physical Backup Automation Script
# Usage: powershell -ExecutionPolicy Bypass -File scripts/db-backup.ps1

$ErrorActionPreference = "Stop"

$DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "enterprise_core" }
$env:PGPASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { "postgres" }

$PG_DUMP = if ($env:PG_DUMP_PATH) { $env:PG_DUMP_PATH } elseif (Test-Path "C:/Program Files/PostgreSQL/18/bin/pg_dump.exe") { "C:/Program Files/PostgreSQL/18/bin/pg_dump.exe" } else { "pg_dump" }

$BACKUP_DIR = "./storage/backups/system"
if (!(Test-Path $BACKUP_DIR)) {
    New-Item -ItemType Directory -Force -Path $BACKUP_DIR | Out-Null
}

$TIMESTAMP = Get-Date -Format "yyyyMMdd_HHmmss"
$OUTPUT_FILE = "$BACKUP_DIR/db_backup_$TIMESTAMP.sql"

Write-Host "==> Starting PostgreSQL physical backup using $PG_DUMP..."
& $PG_DUMP -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $OUTPUT_FILE

$FILE_SIZE = (Get-Item $OUTPUT_FILE).Length
$HASH = (Get-FileHash -Path $OUTPUT_FILE -Algorithm SHA256).Hash

Write-Host "==> Backup completed successfully!"
Write-Host "    File: $OUTPUT_FILE"
Write-Host "    Size: $FILE_SIZE bytes"
Write-Host "    SHA-256: $HASH"
