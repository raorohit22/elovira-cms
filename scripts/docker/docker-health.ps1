<#
.SYNOPSIS
  Verifies Elovira container health, HTTP probes, restart counts, and Redis/Postgres invariants.
.EXAMPLE
  pnpm docker:health
#>
[CmdletBinding()]
param(
  [int]$MaxRestartThreshold = 3
)

$ErrorActionPreference = "Stop"

Write-Host "=== Elovira Docker Stack Health Verification ===" -ForegroundColor Cyan
docker compose ps --format "table {{.Name}}\t{{.Service}}\t{{.Status}}\t{{.Ports}}"

$containers = docker compose ps -q
if (-not $containers) {
  throw "No Elovira Compose containers are running."
}

$issues = @()
foreach ($cid in $containers) {
  $json = docker inspect $cid --format "{{.Name}}|{{.State.Status}}|{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}|{{.RestartCount}}"
  $parts = $json.TrimStart('/') -split '\|'
  $name = $parts[0]; $state = $parts[1]; $health = $parts[2]; $restarts = [int]$parts[3]
  if ($state -ne "running") { $issues += "${name}: state=$state" }
  if ($health -ne "none" -and $health -ne "healthy") { $issues += "${name}: health=$health" }
  if ($restarts -ge $MaxRestartThreshold) { $issues += "${name}: restarts=$restarts" }
}

Write-Host "`n--- Endpoint Probes ---" -ForegroundColor Cyan
try {
  $live = Invoke-RestMethod -Uri "http://127.0.0.1:3000/health/liveness" -TimeoutSec 5
  $liveData = if ($null -ne $live.data) { $live.data } else { $live }
  if ($liveData.status -ne "ok") {
    $issues += "API liveness status unexpected: $($liveData.status)"
  }
  Write-Host ("API Liveness : " + $liveData.status + " (uptime=" + [math]::Round([double]$liveData.uptime, 1) + "s)") -ForegroundColor Green
} catch {
  $issues += "API liveness probe failed: $($_.Exception.Message)"
}

try {
  $ready = Invoke-RestMethod -Uri "http://127.0.0.1:3000/health/readiness" -TimeoutSec 5
  $readyData = if ($null -ne $ready.data) { $ready.data } else { $ready }
  if ($readyData.status -ne "ready") {
    $issues += "API readiness status unexpected: $($readyData.status)"
  }
  Write-Host ("API Readiness: $($readyData.status) (DB=$($readyData.database), Redis=$($readyData.redis))") -ForegroundColor Green
} catch {
  $issues += "API readiness probe failed: $($_.Exception.Message)"
}

try {
  $webRes = Invoke-WebRequest -Uri "http://127.0.0.1:8080/health" -UseBasicParsing -TimeoutSec 5
  Write-Host ("Web Health   : HTTP " + $webRes.StatusCode) -ForegroundColor Green
} catch {
  $issues += "Web health probe failed: $($_.Exception.Message)"
}

try {
  $proxyReady = Invoke-RestMethod -Uri "http://127.0.0.1:8080/api/health/readiness" -TimeoutSec 5
  $proxyData = if ($null -ne $proxyReady.data) { $proxyReady.data } else { $proxyReady }
  Write-Host ("Web->API Proxy: $($proxyData.status) (DB=$($proxyData.database), Redis=$($proxyData.redis))") -ForegroundColor Green
} catch {
  $issues += "Web->API proxy readiness failed: $($_.Exception.Message)"
}

Write-Host "`n--- Redis Eviction Policy Check ---" -ForegroundColor Cyan
$policy = (docker compose exec -T redis redis-cli CONFIG GET maxmemory-policy) -join " "
Write-Host "Redis $policy"
if ($policy -notmatch "noeviction") {
  $issues += "Redis maxmemory-policy is not set to noeviction ($policy)"
}

if ($issues.Count -gt 0) {
  Write-Host "`nHealth check FAILED:" -ForegroundColor Red
  $issues | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
  exit 1
}

Write-Host "`nAll health checks passed cleanly." -ForegroundColor Green
