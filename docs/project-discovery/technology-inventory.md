# Technology Inventory — Phase 0

All versions VERIFIED from the three `package.json` files plus lockfiles; no inference.

## 1. Backend (`backend/package.json`, pnpm)

| Category | Technology | Version | Notes |
|---|---|---|---|
| Runtime | Node.js / NestJS | Nest 10.3.8, Node 22-alpine (Dockerfile) | Docs claim Node 24.11 locally (baseline report) — mismatch |
| Language | TypeScript | 5.4.5 | **Non-strict tsconfig** (see quality audit) |
| HTTP | Express (`@nestjs/platform-express`) | via Nest 10 | — |
| DB | PostgreSQL via `pg` Pool | 8.23.1 | Raw SQL; no ORM; dual pool + `FOR UPDATE SKIP LOCKED`; 86 hand-written migrations |
| Cache/session | Redis via `ioredis` | 5.4.1 | JTI blacklist, login lockout, settings cache |
| Security | `helmet` 7.1.0, `@nestjs/throttler` 5.1.2 | — | Global guards wired in `app.module.ts` |
| Validation | `class-validator` 0.14.1 + `class-transformer` 0.5.1 | — | Global `ValidationPipe` (whitelist + transform) |
| Auth | **Hand-rolled HS256 JWT** (`crypto` HMAC) | — | No `jsonwebtoken` dependency in this codebase |
| Passwords | `bcryptjs` 2.4.3 | cost 12 | Pure-JS implementation |
| API docs | `@nestjs/swagger` 7.3.1 + `@nestjs/terminus` | — | `/api/docs`; `scripts/export-openapi.ts` → `docs/openapi.json` (163 KB) |
| Config | `@nestjs/config` 3.2.2 + `dotenv` | — | `config/validation` with Joi-style validator |
| IDs | `uuid` 9.0.1 | — | — |
| Testing | Jest 29 + `ts-jest` + `supertest` | — | 159 src specs, 6 e2e specs |
| Load | `autocannon` 8.0.0 | — | `test/load/` benchmarks; PgBouncer "+130% write throughput" claim DOCUMENTED ONLY |
| Infra | Docker (node:22-alpine 2-stage), PgBouncer, Postgres 17 | — | See infrastructure audit |

## 2. Frontend (`react-preclinic/package.json`, npm)

| Category | Technology | Version | Notes |
|---|---|---|---|
| Runtime | Vite 8.3 | — | `vite --host` dev script |
| Language | TypeScript | ~6.0.2 | Newer than backend's 5.4 — cross-repo version skew |
| UI | React 19.2 | — | StrictMode |
| Routing | `@tanstack/react-router` 1.170 + `@tanstack/router-plugin` | file-based codegen → `routeTree.gen.ts` | `.tanstack/` cache on disk |
| Data | `@tanstack/react-query` 5.104 | **Declared but 0 usages** (VERIFIED grep) | — |
| State | `zustand` 5.0.15 | 1 store (`store/layout.ts`) + persist/partialize | — |
| Charts | `echarts` 6.1 + `echarts-for-react` 3.0 | All data static/mock | — |
| Calendar | `@fullcalendar/*` 6.1 (react, daygrid, timegrid, interaction) | `react-day-picker` 10 | — |
| DnD | `@dnd-kit` (core/sortable/utilities) | — | Used by data-table suite |
| UI kit | `radix-ui` 1.7 + `class-variance-authority` + `clsx` + `tailwind-merge` (`cn`) | shadcn-style `src/components/ui` (per `components.json`) | — |
| CSS | Tailwind CSS 4.3 via `@tailwindcss/vite` | Design tokens in `index.css` (VERIFIED sample) | — |
| Dates | `dayjs` 1.11 **and** `date-fns` 4.4 | Both present — duplication | — |
| Toasts/theme | `sonner` 2.0.8, `next-themes` 0.4.6 | — | — |
| Icons | `lucide-react` 1.52 | — | — |
| Carousels | `embla-carousel-react` 8.6 | marketing pages | — |
| Testing | `vitest` 5.0.3 | 4 test files (data-table suite + charts) | — |
| Lint | ESLint 10 flat config + `typescript-eslint` 8.69 + react-hooks + react-refresh | `eslint.config.js` | No Prettier in this repo |

## 3. ~~`origin/develop` monorepo (pnpm workspace, pnpm@9.15.4)~~ **[REMOVED 2026-11-09 — HISTORICAL RECORD ONLY, NOT A SOURCE]**

> **Supersession (user directive 2026-11-09):** develop was removed and is skipped. Nothing below is pulled, diffed, or reused; the target packages/infra/CI are **authored from scratch**. A stale local `origin/develop` ref may still resolve in git cache — do not rely on it.

*Historical:* Root was TypeScript 5.5, Prettier 3.5, `pg` 8.13.1, `bcryptjs`, `dotenv`, `tsx`, Node ≥20.
- `apps/api`: NestJS + **`jsonwebtoken` library** (different auth stack than backend — VERIFIED in `auth.service.ts` *at discovery*; branch now removed).
- `packages/contracts`: **Zod** validation schemas + DTOs (`@elovira/contracts`) — the only repo that ever used a shared contract package; the target `packages/contracts` is **authored fresh** in its place.
- `packages/shared-types`: canonical `User`/`UserTenantMembership`/`AuthSession` types (history only; re-authored fresh as needed).
- `packages/ui` (137 files): enterprise data-table + virtual grid suite (React) — gone with the branch; the target `packages/ui` is re-authored around the frontend's existing data-table suite.
- `apps/web`: **second independent React app** (27 files) with `lib/api-client.ts` (a real fetch-based client — VERIFIED at discovery), zustand `useAuthStore` — retired with the branch; the frontend's own API client + auth store are **authored fresh** (P3).
- `infrastructure/`: Docker (api + web + nginx), `compose.yaml`, `compose.test.yaml`, backup/restore/migrate/seed scripts, 2 SQL schemas — design intent only; the target `infrastructure/` is authored fresh, using the backend's on-disk 86-migration set as the sole schema source.
- CI: 4 GitHub workflows (`ci`, `docker-build`, `pull-request`, `security-scan`) — gate intent re-used in the freshly authored workflows.

## 4. Dependency conflicts & version skew (RECOMMENDATION: resolve in consolidation — two on-disk repos only)

| Conflict | Locations | Risk |
|---|---|---|
| `react` 19.2 (frontend) vs target `packages/ui` React version (authored fresh) | 2 repos + 1 new package | Pin `packages/ui` to React 19.2 (the frontend's major) when authored |
| TypeScript 6.0.2 vs 5.4.5 | 2 repos | Tooling skew; the fresh `packages/config` tsconfig base pins per-app versions |
| pnpm (backend) vs npm (frontend) | 2 managers | Lockfile/tooling split; standardize on pnpm workspaces (root authored fresh) |
| ~~Two JWT implementations~~ — resolved by develop's removal | backend only | No second stack in the live kernel: hand-rolled JWT is the only stack; the `jsonwebtoken`-based model is **re-authored** (no library donor) if refresh tokens are adopted |
| `dayjs` + `date-fns` both in frontend | 1 repo | Duplicated date logic; drop dayjs |
| NestJS 10.3.8 (backend) vs target baseline | 1 repo | Bump to 10.4.x at P1 (see `dependency-conflict-report.md`) |
| `@tanstack/react-query` unused | frontend | Dead dependency — now actually used by the freshly authored data layer (P3) |

## 5. Infrastructure technologies

Docker (multi-stage, non-root), Postgres 17 alpine, PgBouncer (transaction mode), Redis 7 (AOF), Mailpit (SMTP). An nginx reverse proxy for the web app was documented on the **removed** develop branch only — it is part of the freshly authored target `infrastructure/`, not a file to copy. No message queue product (jobs are in-process + PG `SKIP LOCKED`). No Kubernetes anywhere. No secret manager. No APM/tracing stack (structured correlation IDs only). See `infrastructure-audit.md`.
