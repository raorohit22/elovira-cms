<#
.SYNOPSIS
  Read-only inspection of Elovira Docker images, build cache, volumes, and Windows WSL2 virtual disks.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/docker/docker-inspect.ps1
#>
[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

Write-Host "=== 1. Host Disk & Docker Desktop WSL2 VHDX Storage ===" -ForegroundColor Cyan
[System.IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Fixed' } |
  Select-Object Name,
    @{N='TotalGB'; E={[math]::Round($_.TotalSize / 1GB, 2)}},
    @{N='FreeGB';  E={[math]::Round($_.AvailableFreeSpace / 1GB, 2)}} |
  Format-Table -AutoSize

$dockerWslDir = Join-Path $env:LOCALAPPDATA "Docker\wsl"
if (Test-Path $dockerWslDir) {
  Get-ChildItem -Path $dockerWslDir -Recurse -File -Filter "*.vhdx" -ErrorAction SilentlyContinue |
    Select-Object @{N='VHDX'; E={$_.FullName.Replace($env:LOCALAPPDATA, '%LOCALAPPDATA%')}},
      @{N='SizeGB'; E={[math]::Round($_.Length / 1GB, 2)}} |
    Format-Table -AutoSize
}

$wslConfigPath = Join-Path $env:USERPROFILE ".wslconfig"
if (Test-Path $wslConfigPath) {
  Write-Host "Found user .wslconfig at $wslConfigPath" -ForegroundColor Green
} else {
  Write-Host "No $wslConfigPath configured (WSL2 uses Docker Desktop / default host memory cap)." -ForegroundColor Yellow
}

Write-Host "=== 2. Docker System Disk Usage ===" -ForegroundColor Cyan
docker system df

Write-Host "`n=== 3. Images ===" -ForegroundColor Cyan
docker image ls --format "table {{.Repository}}\t{{.Tag}}\t{{.ID}}\t{{.Size}}\t{{.CreatedSince}}"

Write-Host "`n=== 4. Containers (Including Writable Layers) ===" -ForegroundColor Cyan
docker container ls -a --size --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Size}}"

Write-Host "`n=== 5. Volumes & Protection Classification ===" -ForegroundColor Cyan
$protectedVolumes = @("elovira_elovira_pgdata", "elovira_elovira_redisdata", "elovira_elovira_storage", "elovira_elovira_uploads")
docker volume ls --format "{{.Name}}|{{.Driver}}|{{.Mountpoint}}" | ForEach-Object {
  $parts = $_ -split '\|'
  $name = $parts[0]
  $tag = if ($protectedVolumes -contains $name) { "PROTECTED_DATA" } else { "OTHER" }
  [PSCustomObject]@{ Volume = $name; Classification = $tag; Driver = $parts[1] }
} | Format-Table -AutoSize

Write-Host "=== 6. Networks ===" -ForegroundColor Cyan
docker network ls --format "table {{.Name}}\t{{.Driver}}\t{{.Scope}}"
