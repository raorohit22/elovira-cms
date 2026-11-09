# Local Development Environment Guide

**Document ID:** DOC-INF-002  
**Category:** Developer Experience & Quickstart  
**Status:** Approved & Implemented  
**Date:** 2026-11-09

---

## 1. Prerequisites

Ensure your workstation has the following installed:

- **Node.js:** `>= 20.0.0` (Recommended: v22 LTS or v24)
- **pnpm:** `>= 9.0.0` (Recommended: v9.15.4)
- **Docker & Docker Compose:** For running PostgreSQL and Redis containers.

---

## 2. Step-by-Step Developer Setup

### Step 1: Environment Configuration

Copy the template environment file:

```bash
cp .env.example .env
```

### Step 2: Start Infrastructure Containers

Launch the database, replica, Redis, and mail services:

```bash
pnpm run docker:up
```

_Verify container health:_

```bash
docker compose -f infrastructure/docker/compose.yaml ps
```

### Step 3: Run Database Migrations

Apply the PostgreSQL 17 schemas with Native RLS:

```bash
pnpm run db:migrate
```

### Step 4: Seed Baseline System Data

Provision default tenants, administrator credentials, numbering series, and CMS tariff rate cards:

```bash
pnpm run db:seed
```

### Step 5: Start Development Servers

Run frontend and backend concurrently in watch mode:

```bash
pnpm run dev
```

---

## 3. Standard Operational Commands

| Command                     | Action                                                                |
| :-------------------------- | :-------------------------------------------------------------------- |
| `pnpm run docker:up`        | Launch PostgreSQL 17 Leader, Replica, Redis 7, and Mailpit            |
| `pnpm run docker:down`      | Gracefully shut down all local infrastructure containers              |
| `pnpm run db:migrate`       | Execute pending SQL schema migrations with checksum verification      |
| `pnpm run db:seed`          | Seed default system tenant, administrator account, roles, and tariffs |
| `pnpm run db:backup`        | Trigger automated `pg_dump` physical backup with SHA-256 hash         |
| `pnpm -r exec tsc --noEmit` | Validate strict TypeScript compilation across all monorepo packages   |
| `pnpm run format`           | Enforce Prettier formatting across the codebase                       |
