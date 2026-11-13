# Dependency & Configuration Conflict Report

Two material dependency universes exist: **primary backend** (`enterprise-core-platform`, pnpm, on disk) and **primary frontend** (`react-preclinic`, npm, on disk). The `origin/develop` monorepo is **REMOVED and out of scope (user directive, 2026-11-09)** — its version lines below are retained only as a *historical* reference for what the prior generation used; nothing is pulled from it. A stale local `origin/develop` ref may still resolve in git cache — **do not rely on it**. Every resolution is **author fresh** into the target monorepo. All on-disk versions VERIFIED from the two `package.json` sets; "Resolution" is a RECOMMENDATION needing P1 sign-off.

## 1. Runtime/framework conflicts

| Conflict | primary backend | primary frontend | ~~develop~~ (historical only) | Resolution (RECOMMENDATION, author fresh) |
|---|---|---|---|---|
| **NestJS** | 10.3.8 | — | 10.4.15 | Bump to 10.4.x (patch-minor). One Nest version at the root. |
| **React** | — | 19.2.8 | 19.2.8 | ✓ 19.2.8 is the target. `packages/ui` (authored fresh) must be React-19-compatible — de-risks R8. |
| **TypeScript** | 5.4.5 | ~6.0.2 | 5.5.0 | Per-app versions initially (web may stay on 6.0; api on 5.4 until strict rollout). Converge to one in P2 via the freshly authored `packages/config` tsconfig base. |
| **Vite** | — | 8.3.0 | 6.0.7 | Primary frontend's Vite 8 wins for `apps/web` (the develop web app is gone; its patterns are **re-authored**, not its toolchain). |
| **Router** | — | TanStack Router (file-based) | `react-router-dom` 7 | TanStack Router wins (primary frontend is the UI source of truth, decision §1.2). |
| **Form/validation in UI** | — | plain controlled inputs (no form lib) | react-hook-form 7 + @hookform/resolvers + zod | Introduce **react-hook-form + zod** in P3 (re-author the pattern, don't pull it) for real forms; zod schemas from the freshly authored `packages/contracts` are the single source. |
| **HTTP client** | — | none (0 fetch/axios) | axios 1.7.9 (api-client.ts) | **Author a fresh `api-client` in P3** — Bearer interceptor + 401→refresh retry — **with the SEC-1 tenant-interceptor fix** (must NOT emit a client-pickable `x-tenant-id`; frontend-migration-plan §2 ⚠). |
| **Testing (backend)** | jest 29 + ts-jest + supertest | — | vitest 3 | Jest for `apps/api` (159 existing specs); vitest for web/packages. Do not port 159 specs to vitest. |
| **Testing (frontend)** | — | vitest 5.0.3 | vitest 3.0.7 | One vitest major at root (5.x, the higher); packages inherit. |
| **State** | — | zustand 5.0.15 (1 store) | zustand 5.0.3 | ✓ compatible (5.x). |
| **Charts** | — | echarts 6.1 + echarts-for-react | echarts 6.1 + echarts-for-react | ✓ identical to the frontend. |
| **Dates** | — | dayjs 1.11 **AND** date-fns 4.4 | dayjs + date-fns | Pick **date-fns** (tree-shakeable, immutable); drop dayjs. The dup lives in the frontend; remove it in P3. |
| **UUID** | uuid 9.0.1 | — | uuid 11.0.5 | 11.x at root; `v4` API is source-compatible (verify with CI typecheck). |
| **JWT** | hand-rolled (`crypto`) | — | `jsonwebtoken` 9.0.2 | One stack in the live kernel (auth plan §7 sign-off 1). Keep hand-rolled *or* adopt the lib — **no second stack is pulled from any branch**; the develop lib is out of scope. |
| **Zod** | not present | not present | 3.24.1 | Adopt 3.x at root for the freshly authored `packages/contracts` (the P3 spine). |
| **Package manager** | pnpm (lock present) | npm (package-lock 220 KB) | pnpm 9.15.4 | **pnpm at root** (workspace, authored fresh). Frontend's npm lock is regenerated; `package-lock.json` deleted in the consolidation branch. |
| **Node** | 22 (Dockerfile) | — (engines unset) | ≥20 | Node 22 at root `engines` (authored fresh); `.nvmrc` 22. |

## 2. Configuration conflicts

| Item | Conflicting artifacts | Resolution (author fresh) |
|---|---|---|
| Root `package.json` | backend has its own; (develop's is gone) | **Author a fresh root** `package.json`; backend/frontend become members (`@elovira/api`, `@elovira/web`). Backend's `package.json` deps migrate into `apps/api/package.json`. |
| `pnpm-workspace.yaml` | backend's file declares only `allowBuilds` (no members) | **Author a fresh root** `pnpm-workspace.yaml` (`apps/*` + `packages/*`); fold backend's `allowBuilds` policy in. |
| ESLint | backend `.eslintrc.js` (legacy format) vs frontend `eslint.config.js` (flat) | **Author a fresh** flat config at root (`packages/config/eslint`); migrate backend's legacy rc; one `lint` script per workspace. |
| Prettier | backend `.prettierrc` vs **none** in frontend | **Author a fresh** root `.prettierrc` (+ `packages/config/prettier`); both apps adopt it. |
| tsconfig | backend non-strict; frontend strict-ish | **Author a fresh** root `tsconfig.base.json` (strict base, the target shape); backend opts in per-module during the strict rollout (TD-33). |
| CI | 1 backend workflow (inactive) | **Author 4 fresh workflows** at root `.github/workflows/`: `ci.yml` (lint + typecheck + unit + live-DB e2e + coverage), `security-scan.yml` (secret scan + dep audit), `docker-build.yml`, `pull-request.yml` (branch-protection checks). Add the missing gates (backend had no lint/coverage/audit — TD-37). No develop workflows to merge (branch removed). |
| Docker | backend root Dockerfile/compose | **Author a fresh** `infrastructure/` layout (docker/{api,web,nginx}, entrypoint script, nginx for web, `compose.test.yaml`); fold in backend's Dockerfile content (better: entrypoint + non-root). |
| DB schema | 86-migration set (on disk) | The 86 set is authoritative (on-disk source). The 2-file schema set that existed on the removed develop branch is **gone and not an input** (`database-consolidation-plan.md` §1). |
| Auth secrets/env | two JWT secret strings (backend `.env.docker`, backend code fallback) + one `CORS_ORIGINS=*`; (the develop code fallback is historical only, branch removed) | All removed from committed files (`secret-rotation-plan.md`); single freshly authored `.env.example` with placeholders + a root `packages/config` env schema (zod) validating prod fail-closed. |
| CORS | backend `CORS_ORIGINS` config key vs compose inline `*` | Whitelist-based origins from env; `*` never co-occurs with `credentials:true` (SEC-3). |

## 3. Naming / identifier conflicts

| Item | Conflict | Resolution |
|---|---|---|
| `apps/web` | target name for the primary frontend (the develop `apps/web` is **gone** — no collision) | Primary frontend is the sole owner of `apps/web` in the target tree. Documented in `provenance.md`. |
| `apps/api` | target for the primary backend (the develop kernel is **gone** — no collision) | Primary backend owns `apps/api`; its auth model (refresh + membership) is **re-authored** over the primary token service (auth plan), not pulled. |
| Module names duplicated across tiers (`inventory`, `billing`, `geofencing`, `hrms`, `notifications`, `lab`, `pharmacy`) | backend 3-tier duplication (backend-audit §7) | Dedup per `domain-deduplication-plan.md`; names survive as *assemblies*, not parallel copies. |
| Route prefixes (`his/*` vs `api/v1/his/*` vs bare `clinic/*`) | 148 prefixes, 3 conventions | Single `v1/*` scheme in P1.3 (contract-first); old aliases kept as 308 redirects only if external consumers exist (none verified → RECOMMENDATION: drop aliases). |
| Two `data-table` implementations | frontend `components/ui/data-table` (4 tests) vs ~~develop `packages/ui` suite~~ (gone) | The frontend's copy is the **sole** data-table implementation; `packages/ui` (authored fresh) re-exports it in P3 so the two don't diverge (frontend-migration-plan §4 / R9). |
| Package names | backend is `enterprise-core-platform`; target is `@elovira/api` | Cosmetic rename in `apps/api/package.json` at M1 (RECOMMENDATION; low risk, improves coherence). |

## 4. Verdict

- **No blocker conflicts**: with develop out of scope, the only two real dependencies are the on-disk backend and frontend. React 19.2.8, Tailwind 4, radix, echarts, zustand lines are compatible; Node 22 is fine for both.
- **The four real conflicts** needing explicit decisions: (1) one JWT stack; (2) one router (TanStack); (3) jest-for-api vs vitest-for-web split; (4) pnpm-everywhere + regenerate the frontend lockfile. All have RECOMMENDATIONS above (each target asset authored fresh); owner sign-off recorded in each plan's sign-off section.
- **Watch items for CI after consolidation**: uuid 9→11 API check, Nest 10.3→10.4 diff report, Vite (frontend's 8) wiring, zod version alignment (contracts 3.x vs any web usage — keep 3.x).
