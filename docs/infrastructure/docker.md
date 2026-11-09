# Elovira Containerization & Docker Infrastructure

**Document ID:** DOC-INF-001  
**Category:** Infrastructure & DevOps  
**Status:** Approved & Implemented  
**Date:** 2026-11-09

---

## 1. Containerized Stack Topology

The local development environment runs an enterprise topology matching production cloud environments:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              DOCKER COMPOSE TOPOLOGY                                   │
│                                                                                        │
│   [postgres]                 [postgres_replica]          [redis]                       │
│   PostgreSQL 17 Leader       PostgreSQL 17 Read Replica   Redis 7 Alpine               │
│   Host Port: 5434            Host Port: 5435             Host Port: 6379               │
│   Internal: postgres:5432    Internal: postgres_replica  Internal: redis:6379          │
│   Healthcheck: pg_isready    Healthcheck: pg_isready     Ping-Pong                     │
│                                                                                        │
│   [mailpit]                  [api]                       [web]                         │
│   Mock SMTP (1025 / 8025)    NestJS Modular Monolith     React 19 + Nginx Proxy        │
│   Web UI: http://localhost:8025 Host Port: 4000          Host Port: 3000               │
│                              Auto Migrations & Seeds     Proxies /api to api:4000      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Hardened Multi-Stage Dockerfiles

### A. Backend API (`infrastructure/docker/api/Dockerfile`)

- **Base:** Uses `node:22-alpine` with `libc6-compat`, `dumb-init`, `curl`, and `postgresql-client`.
- **Automated Entrypoint (`docker-entrypoint.sh`):**
  - Waits until PostgreSQL primary is healthy using `pg_isready`.
  - Automatically executes database migrations (`pnpm db:migrate`).
  - Automatically executes database seeder (`pnpm db:seed`) to provision tenants, roles, and admin account.
  - Boots NestJS API on port 4000.
- **Healthcheck:** Probes platform health at `http://localhost:4000/api/v1/health`.

### B. Frontend Web (`infrastructure/docker/web/Dockerfile`)

- **Builder Stage:** Compiles Vite React 19 static bundle with tree-shaken production rollups.
- **Runner Stage:** Uses `nginx:1.27-alpine` with customized `nginx.conf`:
  - Enforces enterprise security headers (CSP, X-Frame-Options, Nosniff, Referrer-Policy).
  - Gzip compression for static assets.
  - SPA client routing (`try_files $uri $uri/ /index.html`).
  - Reverse proxy: forwards all `/api/*` requests internally to `http://api:4000/api/*`.

---

## 3. Quickstart: All-In-One Docker Execution

To spin up the entire platform (databases, cache, mailpit, backend, frontend, migrations, and seed data):

```bash
docker compose up -d --build
```

Access Points:

- **Web Portal:** `http://localhost:3000` (Login: `admin@apollo-clinic.com` / `Admin@123`)
- **API & Swagger Docs:** `http://localhost:4000/api/docs`
- **Mailpit Web UI:** `http://localhost:8025`
- **PostgreSQL Primary:** `localhost:5434`
- **PostgreSQL Replica:** `localhost:5435`
- **Redis Cache:** `localhost:6379`
