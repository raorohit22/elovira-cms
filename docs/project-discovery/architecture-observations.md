# Architecture Observations — Phase 0

Read-only synthesis of the current architecture and the direction the consolidated system should take. Labelled RECOMMENDATION where it proposes a change; nothing here has been implemented.

## 1. What the current backend architecture actually is

A **modular monolith** in one NestJS app with **three stacked domain tiers that overlap**:

- `src/modules/*` — 59 "enterprise core" modules (platform + ERP-style commerce/finance/ops).
- `src/apps/clinic/*` — 28-module Clinic Management System (CMS).
- `src/apps/his/*` — 59-module Hospital Information System (HIS).

All three are registered in a single `AppModule` and share one DB, one Redis, one in-process event bus. The tiering is *physical* (folders) but **not enforced by boundaries**: core modules are injected freely into clinic/HIS services, and the same business domains are re-implemented per tier with separate table families. This is the single largest maintainability risk (TD-20/21/31).

**The platform kernel is sound**: a 6-stage defense pipeline (request-context → token-auth → throttler → default-deny → RBAC → exception filter/transform interceptor), RLS-bound data access, dual-pool DB service, outbox/jobs/workflows, SSRF guard, file-storage path guard. These are the parts worth **preserving and promoting** to the consolidated `apps/api`.

## 2. The removed develop-branch monorepo (historical)

*[REMOVED 2026-11-09 — out of scope; this section is a historical record only. A stale local `origin/develop` ref may still resolve in git cache — do not rely on it.]*

At discovery, a **cleaner, earlier** design existed on the `develop` branch: a pnpm workspace with `apps/api`, `apps/web`, `packages/{ui,shared-types,contracts}`, `infrastructure/`, 32 ADR/reference-audit docs. Notably it documented:
- A **shared `@elovira/contracts` (Zod) + `@elovira/shared-types`** — the contract layer the primary frontend is missing.
- The **`jsonwebtoken` library** with **access(15m)/refresh(7d) + `UserTenantMembership`** — a better auth model than the primary backend's single hand-rolled 24h token, and a *tenancy model that is server-side membership, not a client header*. This remains the **design intent** the tenant-isolation remediation should converge on — **re-authored from scratch**, not pulled.
- An nginx-served web app with a real `lib/api-client.ts` (whose `x-tenant-id` interceptor was an anti-pattern — see `tenant-isolation-remediation-plan.md`).

**Observation (revised)**: that monorepo branch was removed 2026-11-09 and skipped. The target shape below is **re-authored fresh**, *informed* (not pulled) by that history; the primary `backend/` and `react-preclinic/` on-disk codebases are the only material substance (depth, migrations, domain logic).

## 3. Frontend architecture

The Preclinic theme is a **presentation-competent, data-naive** React app: strong component library (virtualized data-table, shadcn primitives, ECharts widgets), file-based routing, zustand layout store, Tailwind 4 tokens — but **no data-access layer, no auth, no route guards** (TD-26/27). *(Historically, the removed develop branch's `apps/web` was a thinner app that did have an API client + auth store — that branch is out of scope now.)* **Recommendation**: keep the Preclinic component/design system as the UI layer, and **author a fresh** `lib/api-client.ts` + `useAuthStore` + `@elovira/contracts` (the design intent of the now-removed develop app, re-implemented from scratch) to create the integration spine.

## 4. Cross-cutting architectural recommendations (RECOMMENDATION)

1. **One monorepo, enforced module boundaries.** Author a pnpm-workspace layout (the removed develop shape informs it, but nothing is pulled); move the primary backend's depth into `apps/api`; keep the three tiers but turn the "apps" (clinic/HIS) into **assemblies over a single deduplicated domain layer**, not parallel copies. Introduce explicit module interfaces + `import` boundary rules (TS path aliases + ESLint `import/no-restricted-paths`) so cross-tier access goes through contracts, not internals.
2. **Server-side tenancy.** Replace the `x-tenant-id` header model with a `UserTenantMembership`-derived context: the JWT carries the authenticated user's memberships; the server resolves the active tenant from an *authoritative membership table*, never from a client header. This resolves TD-10/11/16 atomically.
3. **A single authoritative persistence layer.** Postgres mandatory at runtime; in-memory stores become explicit `TEST_ONLY` seams (or are deleted). Resolve TD-13/19/21/39.
4. **A shared contract package as the single source of API truth.** `packages/contracts` (Zod schemas + generated OpenAPI) consumed by both `apps/api` and the web UI; generate the client from it. Resolves TD-26/28/32.
5. **Least-privilege DB roles.** `app_user` (RLS-bound, no bypass), `migration_user` (bypass-capable, runner-only), `admin_user` (superuser, ops-only). Remove `bypass_rls` from the application data path. Resolves TD-12/24.
6. **Route convention unification.** One `v1/*` API surface; retire the `his/*` / `api/v1/his/*` / bare triple. Resolves TD-17.
7. **Do not over-service.** The "outbox + orchestrator + workflow FSM" is good; resist adding a message-broker/K8s until multi-pod durability actually requires it (TD-35 is a P5 trigger, not a P0).

## 5. Target consolidated layout (matches user's decision §1)

```
elovira/
├── apps/
│   ├── api/        # primary backend (NestJS) — depth from backend/ (on disk); layout authored fresh
│   └── web/        # Preclinic UI; api-client/auth store authored fresh (design intent of removed develop, re-implemented)
├── packages/
│   ├── contracts/  # Zod schemas + OpenAPI (authored fresh)
│   ├── shared-types/ # authored fresh
│   ├── ui/         # data-table + virtual grid (authored fresh, re-exporting the frontend's suite in P3)
│   ├── config/     # shared eslint/prettier/tsconfig bases (authored fresh)
│   └── tooling/    # codegen, CI helpers, OpenAPI client generator (authored fresh)
├── infrastructure/ # docker (api+web+nginx), compose, migrations, backup/restore (authored fresh; 86-migration set staged from backend/)
├── docs/           # project-discovery/, architecture/, ADRs
├── scripts/
├── tests/          # shared e2e harness, live-DB fixtures (authored fresh)
├── .github/        # ci, docker-build, pull-request, security-scan (authored fresh)
└── .husky/         # pre-commit/pre-push
```

The domain tiers (core/clinic/HIS) live **inside `apps/api/src`** and are deduplicated per `domain-deduplication-plan.md`; they are not separate top-level apps.

## 6. What is NOT recommended (and why)

- **No external donor (post-supersession)**: `origin/develop` was removed 2026-11-09 and is out of scope — its two auth systems, two DB schema files, and thin `apps/web` can no longer collide, because nothing is pulled from it. `packages/*`, `contracts`, CI, infra, and the client/auth-store are all **authored fresh** to fit the two on-disk codebases; the historical develop design is only an *informed-by* reference, never a source.
- **Turning on `strict` TS in one shot** — 1,036 files; rollout per-module in P2.
- **A message queue / Kubernetes now** — single-pod monolith + Postgres `SKIP LOCKED` + Redis is sufficient; add only when a real durability/multi-pod requirement lands (TD-35).
- **Auto-merging duplicated modules** — each domain needs a named owner + data-migration decision (user rule §5).

## 7. Open architectural decisions needing sign-off (feed into roadmap P1)

1. **Auth model**: re-author the access/refresh + membership model (the design intent the now-removed develop branch used) over the primary token service, or keep the primary's single hand-rolled token? (RECOMMENDATION: the membership model, **authored fresh** — it is the fix for tenant isolation.)
2. **Domain ownership**: for each of the 7 duplicated domains (inventory, billing/GL, pharmacy, patients/EHR, lab, HR, notifications), which implementation is authoritative and which are retired? (RECOMMENDATION: table in `domain-deduplication-plan.md`.)
3. **API versioning**: `v1` now (RECOMMENDATION), or keep the existing `his/*`/`clinic/*` prefixes for backward compat?
4. **Tenant resolution**: strict membership-only (no legacy header), or a migration window that reads the header but *validates it against the JWT*? (RECOMMENDATION: membership-only, with the header accepted but ignored after a deprecation notice.)
