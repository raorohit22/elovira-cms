<#
.SYNOPSIS
  Lightweight observability report across Docker images, BuildKit cache, live containers, PostgreSQL, and Redis.
.EXAMPLE
  pnpm docker:report
#>
[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Elovira Docker Resource Observability Report"
Write-Host (" Generated: " + (Get-Date -Format "yyyy-MM-dd HH:mm:ss zzz"))
Write-Host "==========================================================" -ForegroundColor Cyan

Write-Host "`n[1] Docker Storage Summary" -ForegroundColor Yellow
docker system df

Write-Host "`n[2] Elovira Image Sizes" -ForegroundColor Yellow
docker images --filter "reference=elovira-*" --format "table {{.Repository}}\t{{.Tag}}\t{{.ID}}\t{{.Size}}\t{{.CreatedAt}}"

Write-Host "`n[3] Live Container CPU, Memory & Restarts" -ForegroundColor Yellow
$runningNames = docker compose ps --format "{{.Name}}"
if ($runningNames) {
  docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.PIDs}}" $runningNames
} else {
  Write-Host "No running Compose containers found." -ForegroundColor DarkGray
}

Write-Host "`n[4] PostgreSQL Database & WAL Metrics" -ForegroundColor Yellow
try {
  $pgDb = if ($env:POSTGRES_DB) { $env:POSTGRES_DB } else { "elovira_dev" }
  $pgUser = if ($env:POSTGRES_USER) { $env:POSTGRES_USER } else { "postgres" }
  docker compose exec -T postgres psql -U $pgUser -d $pgDb -c "SELECT current_database() AS db, pg_size_pretty(pg_database_size(current_database())) AS db_size, current_setting('max_wal_size') AS max_wal_size, current_setting('shared_buffers') AS shared_buffers;"
} catch {
  Write-Host "PostgreSQL telemetry skipped (container unavailable): $($_.Exception.Message)" -ForegroundColor DarkGray
}

Write-Host "`n[5] Redis Memory & Persistence Metrics" -ForegroundColor Yellow
try {
  docker compose exec -T redis redis-cli INFO memory | Select-String -Pattern "used_memory_human|maxmemory_human|maxmemory_policy"
  docker compose exec -T redis redis-cli INFO persistence | Select-String -Pattern "aof_enabled|aof_current_size|aof_rewrite_in_progress"
} catch {
  Write-Host "Redis telemetry skipped (container unavailable): $($_.Exception.Message)" -ForegroundColor DarkGray
}

Write-Host "`n[6] Persistent Volumes" -ForegroundColor Yellow
docker system df -v | Select-String -Pattern "VOLUME NAME|elovira_"
