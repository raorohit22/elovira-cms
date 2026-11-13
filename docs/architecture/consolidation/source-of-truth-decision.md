# ADR-CONS-01 — Source-of-Truth Decision

Status: SUPERSEDED 2026-11-09 (originally ACCEPTED per user Phase 0.5 decision §1) · This branch is removed; target authored from scratch.

> **Supersession note (2026-11-09, user directive):** `origin/develop` is **skipped / out of scope**. It is **not** a donor. The target monorepo (packages, contracts, shared-types, ui, config, tooling, infrastructure, `.github/`, the API client + auth store, and the auth/tenancy models) is **authored from scratch**. The only material inputs are the two on-disk codebases: `backend/` and `react-preclinic/`. (The local `origin/develop` git ref may still resolve in cache, but it is treated as unavailable and must not be reused, diffed, or copied from.)

## Context (as of Phase 0)

Three code locations *did* exist: the standalone `backend/` (NestJS, 1,036 files, 86 migrations), the standalone `react-preclinic/` (React, 912 files), and `origin/develop` (a 279-file pnpm monorepo). They contained **overlapping but different** implementations of the platform kernel (two auth systems, two schema families, two CI stories). `origin/develop` has since been **removed**; this ADR's "develop as donor" premise is void.

## Decision (current, post-supersession)

1. **Single-repo pnpm monorepo, enterprise modular monolith**, with the target structure `apps/{api,web}`, `packages/{contracts,shared-types,ui,config,tooling}`, `infrastructure/`, `docs/`, `scripts/`, `tests/`, `.github/`, `.husky/`.
2. `backend/` is the **primary backend** implementation → `apps/api`.
3. `react-preclinic/` is the **primary frontend** implementation → `apps/web`.
4. The `elovira` repo is the **canonical repository**.
5. ~~`origin/develop` preserved as donor~~ — **REMOVED.** Every target-shape asset (`packages/*`, `infrastructure/`, `.github/workflows/*`, the client/auth-store, strict tsconfig base) is **authored fresh**; none is pulled from develop.
6. No repository, branch, source file, or history is deleted **except** the user's explicit removal of the develop branch; all on-disk functionality is preserved until a migration plan is approved.

## Consequences

- **Two material sources only**: `backend/src` → `apps/api`; `react-preclinic/src` → `apps/web`. Nothing else is "reused."
- **Everything else is net-new, designed to fit those two sources**: `packages/contracts` (Zod + OpenAPI) and `packages/shared-types` are *designed from* the backend's DTOs and clinical domains; `packages/ui` is *re-authored around* the frontend's existing data-table suite (its tests travel with it); `infrastructure/` (compose, nginx, backup/restore, migration runner) is written new, using the backend's **86-migration set** (on disk, unaffected); `.github/workflows/` carry the planned gates (lint + typecheck + unit + live-DB e2e + coverage + dep-audit + secret-scan); the API client + auth store + refresh/membership model are re-authored (the tenant-interceptor must NOT replicate the `x-tenant-id` client-trust bug — see `tenant-isolation-remediation-plan.md` / MR-22).
- The two standalone directories remain frozen read-only until their contents are staged into the canonical repo (P0 Track 1) and the staging is verified.
- **Open items requiring owner sign-off** (recorded, not silently resolved): auth-model choice (see `authentication-remediation-plan.md`), 7 domain-authority choices (see `domain-deduplication-plan.md`), API prefix convention (RECOMMENDATION: `v1/*`).

## Revisit conditions

- If any domain's "authoritative" implementation proves shallower than its duplicates during dedup, the authority table is revisited domain-by-domain.
- ADRs are authored fresh for this repo; there is no external ADR set to reconcile. (docs describe the actual implementation, per CLAUDE.md §15.)
