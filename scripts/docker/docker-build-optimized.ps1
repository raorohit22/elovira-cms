<#
.SYNOPSIS
  Sequential BuildKit-optimized Docker image builder for Elovira services.
.DESCRIPTION
  Builds `api` and `web` sequentially so Windows Docker Desktop BuildKit never hits
  concurrent memory spikes, validates context/BuildKit env, and optionally starts Compose.
.EXAMPLE
  pnpm docker:build:optimized
  powershell -ExecutionPolicy Bypass -File scripts/docker/docker-build-optimized.ps1 -Up -Services api,web
#>
[CmdletBinding()]
param(
  [string[]]$Services = @("api", "web"),
  [ValidateSet("development", "production")]
  [string]$Environment = "development",
  [switch]$Up,
  [switch]$NoCache
)

$ErrorActionPreference = "Stop"
$env:DOCKER_BUILDKIT = "1"
$env:COMPOSE_DOCKER_CLI_BUILD = "1"

$composeArgs = @()
if ($Environment -eq "production") {
  $composeArgs = @("-f", "docker/compose/compose.base.yml", "-f", "docker/compose/compose.production.yml")
}

Write-Host "=== Elovira Sequential BuildKit Build ($Environment) ===" -ForegroundColor Cyan
$totalSw = [System.Diagnostics.Stopwatch]::StartNew()

foreach ($svc in $Services) {
  Write-Host "`n--> Building service '$svc'..." -ForegroundColor Yellow
  $svcSw = [System.Diagnostics.Stopwatch]::StartNew()
  $buildCmdArgs = @("compose") + $composeArgs + @("build")
  if ($NoCache) { $buildCmdArgs += "--no-cache" }
  $buildCmdArgs += $svc

  & docker @buildCmdArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Docker build failed for service '$svc' (exit $LASTEXITCODE)."
  }
  $svcSw.Stop()
  Write-Host ("    Built '$svc' in {0:N2}s" -f $svcSw.Elapsed.TotalSeconds) -ForegroundColor Green
}

if ($Up) {
  Write-Host "`n--> Updating running Compose containers..." -ForegroundColor Yellow
  $upArgs = @("compose") + $composeArgs + @("up", "-d", "--wait")
  & docker @upArgs
  if ($LASTEXITCODE -ne 0) {
    throw "docker compose up failed (exit $LASTEXITCODE)."
  }
}

$totalSw.Stop()
Write-Host ("`n=== Completed in {0:N2}s ===" -f $totalSw.Elapsed.TotalSeconds) -ForegroundColor Green
docker images --filter "reference=elovira-*" --format "table {{.Repository}}\t{{.Tag}}\t{{.ID}}\t{{.Size}}\t{{.CreatedAt}}"
