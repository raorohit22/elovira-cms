<#
.SYNOPSIS
  Safe Docker resource cleanup utility (Dry-Run by default; never touches data volumes).
.DESCRIPTION
  Protects all persistent database, Redis, storage, and upload volumes.
  Targets ONLY dangling/untagged images, stopped containers older than -ContainerMaxAgeHours,
  and BuildKit cache exceeding -KeepCacheStorage / older than -CacheMaxAgeHours.
  Does NOT execute `docker system prune -a --volumes`, `docker volume prune`, or `docker builder prune -a`.
.EXAMPLE
  pnpm docker:cleanup:safe
  powershell -ExecutionPolicy Bypass -File scripts/docker/docker-cleanup-safe.ps1 -Apply
  powershell -ExecutionPolicy Bypass -File scripts/docker/docker-cleanup-safe.ps1 -Apply -Yes
#>
[CmdletBinding()]
param(
  [switch]$Apply,
  [switch]$Yes,
  [int]$ContainerMaxAgeHours = 24,
  [int]$CacheMaxAgeHours = 168,
  [string]$KeepCacheStorage = "4GB",
  [switch]$IncludeUnusedTaggedImages
)

$ErrorActionPreference = "Stop"

$protectedVolumes = @(
  "elovira_elovira_pgdata",
  "elovira_elovira_redisdata",
  "elovira_elovira_storage",
  "elovira_elovira_uploads"
)

Write-Host "=== Elovira Safe Docker Maintenance ===" -ForegroundColor Cyan
Write-Host ("Mode: " + $(if ($Apply) { "APPLY (Mutating)" } else { "DRY-RUN (Read-Only Preview)" })) -ForegroundColor $(if ($Apply) { "Yellow" } else { "Green" })
Write-Host ("Protected volumes (NEVER touched): " + ($protectedVolumes -join ", ")) -ForegroundColor DarkGray

Write-Host "`n--- Current Storage Snapshot ---" -ForegroundColor Cyan
docker system df

$oldContainers = docker ps -a --filter "status=exited" --filter "status=dead" --format "{{.ID}}|{{.Names}}|{{.Status}}"
$danglingImages = docker images --filter "dangling=true" --format "{{.ID}}|{{.Repository}}:{{.Tag}}|{{.Size}}"

Write-Host "`n--- Planned Cleanup Candidates ---" -ForegroundColor Cyan
Write-Host ("1. Exited/dead containers: " + $(if ($oldContainers) { ($oldContainers | Measure-Object).Count } else { 0 }))
if ($oldContainers) { $oldContainers | ForEach-Object { Write-Host "   - $_" } }

Write-Host ("2. Dangling (<none>) images: " + $(if ($danglingImages) { ($danglingImages | Measure-Object).Count } else { 0 }))
if ($danglingImages) { $danglingImages | ForEach-Object { Write-Host "   - $_" } }

Write-Host "3. Stale BuildKit cache: unused entries older than ${CacheMaxAgeHours}h, retaining up to $KeepCacheStorage warm cache"
if ($IncludeUnusedTaggedImages) {
  Write-Host "4. Unused non-referenced tagged images (-IncludeUnusedTaggedImages enabled; active compose & volume-backed services remain safe)"
}

if (-not $Apply) {
  Write-Host "`nDry-run complete. Re-run with -Apply to reclaim safe targets (volumes remain untouched)." -ForegroundColor Green
  exit 0
}

if (-not $Yes) {
  $confirm = Read-Host "Proceed with safe Docker cleanup? Type YES to continue"
  if ($confirm -ne "YES") {
    Write-Host "Aborted without changes." -ForegroundColor Yellow
    exit 0
  }
}

Write-Host "`n--- Executing Safe Cleanup ---" -ForegroundColor Yellow
docker container prune --force --filter "until=${ContainerMaxAgeHours}h"
docker image prune --force
if ($IncludeUnusedTaggedImages) {
  docker image prune -a --force --filter "until=${ContainerMaxAgeHours}h"
}
docker builder prune --force --filter "until=${CacheMaxAgeHours}h" --keep-storage $KeepCacheStorage

Write-Host "`n--- Post-Cleanup Storage Snapshot ---" -ForegroundColor Green
docker system df
Write-Host "Note: On Windows WSL2, freed internal blocks stay inside docker_data.vhdx for future builds unless offline VHDX compaction is run (see docs/infrastructure/docker-operations-runbook.md)." -ForegroundColor DarkGray
