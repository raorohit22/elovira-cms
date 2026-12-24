# Elovira Container Infrastructure Operations Runbook

## 1. Local Development Workflow

Start the full local stack (PostgreSQL 17, Redis 7, Mailpit SMTP sink, API, and Nginx Web SPA):

```powershell
# Ensure root .env exists cleanly from .env.example
Copy-Item .env.example .env -ErrorAction SilentlyContinue

# Sequential BuildKit-optimized build + startup (prevents Docker Desktop BuildKit OOM/EOF)
pnpm docker:build:optimized -- -Up
```

- **Web UI**: `http://localhost:8080`
- **API**: `http://127.0.0.1:3000` (Swagger `/api/docs`, `/health/liveness`, `/health/readiness`, `/health/metrics`)
- **Mailpit UI**: `http://127.0.0.1:8025`
- **PostgreSQL / Redis**: `127.0.0.1:5433` / `127.0.0.1:6379`

For fast live-sync rebuilds on code changes without mounting Windows `node_modules` into Linux containers:

```powershell
docker compose watch
```

---

## 2. Production Deployment Workflow

Production uses [compose.base.yml](../../docker/compose/compose.base.yml) + [compose.production.yml](../../docker/compose/compose.production.yml), which:
- Publishes **no host ports** for PostgreSQL, Redis, or direct API ingress (all DB/Redis traffic remains on internal `data_net`).
- Enforces `restart: always`, `ALLOW_DEMO_SEED=false`, `COOKIE_SECURE=true`, non-root users (`node` / `nginx`), `read_only` filesystems with bounded `tmpfs`, `cap_drop: [ALL]` on app containers, and `json-file` log rotation (`10m` x `3`, compressed).

```powershell
# Pre-flight validation
docker compose --env-file .env -f docker/compose/compose.base.yml -f docker/compose/compose.production.yml config --quiet

# Build & deploy sequentially
powershell -ExecutionPolicy Bypass -File scripts/docker/docker-build-optimized.ps1 -Environment production -Up
```

---

## 3. Isolated Test Infrastructure Workflow

Ephemeral `tmpfs`-backed PostgreSQL 17 (`127.0.0.1:5434`) and Redis 7 (`127.0.0.1:6380`) for RLS and migration verification without touching persistent development volumes:

```powershell
docker compose -f docker/compose/compose.test.yml up -d --wait
# ... run migration / test:rls against ports 5434 / 6380 ...
docker compose -f docker/compose/compose.test.yml down -v
```

---

## 4. Safe Docker Maintenance & Protected Volumes

Never run unguarded destructive cleanup commands blindly (`docker system prune -a --volumes`, `docker volume prune`, or `docker builder prune -a`), because they destroy `elovira_elovira_pgdata` (database state), `elovira_elovira_redisdata`, `elovira_elovira_storage`, or warm pnpm BuildKit caches.

Use the repo maintenance commands instead:

```powershell
# Read-only storage & volume classification report
pnpm docker:inspect

# Live container, PostgreSQL WAL/size, and Redis memory/policy telemetry
pnpm docker:report

# Stack health, endpoints, restart threshold, and Redis noeviction verification
pnpm docker:health

# Safe maintenance (DRY-RUN by default)
pnpm docker:cleanup:safe

# Apply safe maintenance (exited containers >24h, dangling images, build cache >7d keeping 4GB)
powershell -ExecutionPolicy Bypass -File scripts/docker/docker-cleanup-safe.ps1 -Apply
```

---

## 5. PostgreSQL & Redis Storage Management, Backup & Restore

### PostgreSQL Tuning (`compose.base.yml`)
- `shared_buffers=256MB`, `effective_cache_size=512MB`, `work_mem=8MB`, `maintenance_work_mem=64MB`
- WAL growth bounded via `min_wal_size=80MB`, `max_wal_size=512MB`, `wal_compression=zstd`
- Autovacuum enabled (`autovacuum_vacuum_scale_factor=0.1`, `autovacuum_analyze_scale_factor=0.05`)
- `logging_collector=off` + `log_min_duration_statement=1000` so slow-query errors stream through Docker `json-file` rotated logs rather than accumulating inside `PGDATA`.

### Redis Tuning (`compose.base.yml`)
- Elovira stores `iam:session:*`, `auth:refresh:*`, `auth:refresh_family_revoked:*`, `blacklist:token:*`, `lockout:*`, `failed_logins:*`, `iam:perm_rev:*`, and `notif:ws_ticket:*` in Redis alongside Pub/Sub channels.
- Memory is capped at `--maxmemory 192mb` (inside a `256m` container limit) with **`--maxmemory-policy noeviction`** so security revocations and lockouts are never silently evicted.
- AOF persistence (`--appendonly yes --appendfsync everysec --auto-aof-rewrite-percentage 100 --auto-aof-rewrite-min-size 32mb`) prevents unbounded AOF file bloat.

### Backup & Restore Procedures

```powershell
# Create verified SHA-256 physical SQL backup from running elovira-postgres container
pnpm docker:db:backup
```

Backups are written to `apps/api/storage/backups/docker/elovira_<db>_<timestamp>.sql` (default retention: last 10 snapshots; excluded from Docker contexts via `.dockerignore`).

**Restore Procedure (Non-Destructive Target Verification Recommended First):**

```powershell
# 1. Stop API so no active writes occur during restore
docker compose stop api

# 2. Restore into target database (replace <file.sql> cleanly)
cmd /c "docker compose exec -T postgres psql -U postgres -d elovira_dev < apps\api\storage\backups\docker\<file.sql>"

# 3. Restart API (auto-validates __schema_migrations on startup)
docker compose up -d api
```

---

## 6. Windows 11 & Docker Desktop WSL2 Optimization

On Windows 11 with Docker Desktop WSL2:
1. Build cache and container layers live inside `%LOCALAPPDATA%\Docker\wsl\disk\docker_data.vhdx`.
2. When you prune Docker cache inside Linux/WSL2, internal blocks are marked free for Docker reuse, **but `docker_data.vhdx` does not automatically return disk space to Windows `C:`** while Docker is running.
3. Without `%USERPROFILE%\.wslconfig`, WSL2 defaults to reserving up to 50% of host RAM (observed: `15.54 GiB` on a `32 GiB` host).

### Recommended `%USERPROFILE%\.wslconfig`
*(Optional user-level configuration; adjust values to your workstation workload, then restart WSL with `wsl --shutdown`)*

```ini
[wsl2]
memory=6GB
processors=4
swap=2GB
autoMemoryReclaim=gradual
sparseVhd=true
```

### Safe Offline VHDX Compaction Procedure (Manual, With Backup First)
**Never delete WSL distributions or compact `.vhdx` while Docker Desktop is running.**

1. Take a database backup (`pnpm docker:db:backup`).
2. Clean safe Docker garbage first (`powershell -ExecutionPolicy Bypass -File scripts/docker/docker-cleanup-safe.ps1 -Apply`).
3. Quit Docker Desktop cleanly from the system tray, then shut down WSL completely:
   ```powershell
   wsl --shutdown
   ```
4. Verify no WSL instances are running (`wsl --list --verbose` shows `Stopped`).
5. Compact `docker_data.vhdx` using Windows `Optimize-VHD` (Hyper-V module) or `diskpart` in an elevated PowerShell prompt:
   ```powershell
   $vhdx = "$env:LOCALAPPDATA\Docker\wsl\disk\docker_data.vhdx"
   Optimize-VHD -Path $vhdx -Mode Full
   # Fallback if Hyper-V cmdlets are unavailable:
   # echo "select vdisk file=""$vhdx""" "attach vdisk readonly" "compact vdisk" "detach vdisk" | diskpart
   ```
6. Re-launch Docker Desktop and verify data & health (`pnpm docker:health`).

---

## 7. Troubleshooting

- **BuildKit `rpc error: code = Unavailable desc = error reading from server: EOF`**:
  Usually caused by concurrent `api` + `web` TypeScript/Vite builds exhausting BuildKit memory or `0` bytes remaining on `C:` / `docker_data.vhdx`. Always build sequentially via `pnpm docker:build:optimized`, run `pnpm docker:cleanup:safe -Apply`, and confirm `C:` has >5 GB free.
- **`api` readiness returns `503`**: Check `docker compose logs --tail=100 postgres api` and verify `POSTGRES_*` / `JWT_SECRET` in root `.env`.
- **`Redis maxmemory-policy` check fails**: Confirm container was recreated from [compose.base.yml](../../docker/compose/compose.base.yml) (`docker compose up -d redis`).
