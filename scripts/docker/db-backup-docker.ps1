<#
.SYNOPSIS
  Non-destructive physical backup of the containerized PostgreSQL volume with SHA-256 verification.
.EXAMPLE
  pnpm docker:db:backup
#>
[CmdletBinding()]
param(
  [string]$OutputDir = "apps/api/storage/backups/docker",
  [int]$RetainCount = 10
)

$ErrorActionPreference = "Stop"

$pgUser = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { "postgres" }
$pgDb = if ($env:POSTGRES_DB) { $env:POSTGRES_DB } else { "elovira_dev" }

if (-not (Test-Path $OutputDir)) {
  New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outFile = Join-Path $OutputDir "elovira_${pgDb}_${timestamp}.sql"

Write-Host "==> Dumping database '$pgDb' from elovira-postgres container..." -ForegroundColor Cyan
cmd /c "docker compose exec -T postgres pg_dump -U $pgUser -d $pgDb --no-owner --no-acl > `"$outFile`""
if ($LASTEXITCODE -ne 0) {
  throw "pg_dump failed inside container (exit $LASTEXITCODE)."
}

$sizeBytes = (Get-Item $outFile).Length
$sha256 = (Get-FileHash -Path $outFile -Algorithm SHA256).Hash

Write-Host "==> Backup succeeded" -ForegroundColor Green
Write-Host "    Path   : $outFile"
Write-Host "    Size   : $sizeBytes bytes"
Write-Host "    SHA-256: $sha256"

$oldBackups = Get-ChildItem -Path $OutputDir -Filter "elovira_*.sql" | Sort-Object LastWriteTime -Descending | Select-Object -Skip $RetainCount
if ($oldBackups) {
  Write-Host ("==> Pruning {0} expired backup file(s) beyond RetainCount={1}" -f $oldBackups.Count, $RetainCount) -ForegroundColor DarkGray
  $oldBackups | Remove-Item -Force
}
