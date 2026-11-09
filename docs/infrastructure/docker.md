# Elovira Containerization & Docker Infrastructure

**Document ID:** DOC-INF-001  
**Category:** Infrastructure & DevOps  
**Status:** Approved & Implemented  
**Date:** 2026-11-09

---

## 1. Containerized Stack Topology

The local development environment runs an enterprise topology matching production cloud environments:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DOCKER COMPOSE TOPOLOGY                         │
│                                                                        │
│   [postgres]               [postgres_replica]        [redis]           │
│   PostgreSQL 17 Leader     PostgreSQL 17 Read Replica Redis 7          │
│   Port 5432                Port 5433                 Port 6379         │
│   Healthcheck: pg_isready  Healthcheck: pg_isready   Ping-Pong         │
│                                                                        │
│   [mailpit]                                                            │
│   Mock SMTP Server (Port 1025) & Web UI (Port 8025)                    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Hardened Multi-Stage Dockerfiles

### A. Backend API (`infrastructure/docker/api/Dockerfile`)

- **Builder Stage:** Uses `node:22-alpine` with build dependencies (`python3`, `make`, `g++`). Installs dependencies using `pnpm --frozen-lockfile` and compiles production bundles.
- **Runner Stage:**
  - Uses `dumb-init` as PID 1 to gracefully forward POSIX signals (`SIGTERM`, `SIGINT`) and prevent zombie child processes.
  - Drops privileges: executes exclusively under unprivileged user `node:node`.
  - Injects liveness health checks via `curl -f http://localhost:3000/health/liveness`.

### B. Frontend Web (`infrastructure/docker/web/Dockerfile`)

- **Builder Stage:** Compiles Vite React 19 static bundle with tree-shaken production rollups.
- **Runner Stage:** Uses `nginx:1.27-alpine` with customized `nginx.conf` injecting security headers (HSTS, CSP, X-Frame-Options) and Gzip compression.
