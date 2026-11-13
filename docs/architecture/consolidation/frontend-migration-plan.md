# Frontend Migration Plan (`react-preclinic` → `apps/web`)

Part of `repository-consolidation-plan.md` M2. This file is the frontend-specific detail: what moves, what is **authored fresh** (develop is removed — nothing is grafted from it), what is deferred to P3. No app logic is modified in this phase.

## 1. What moves verbatim into `apps/web/`

| Existing | Target | Notes |
|---|---|---|
| `react-preclinic/src/**` (912 files) | `apps/web/src/**` | Routes, components, features, store, data (mock) — unchanged in P1 |
| `index.html`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `components.json` | `apps/web/` | Vite config keeps `@` alias; add workspace tsconfig reference to `packages/shared-types`/`contracts` in P3 |
| `package.json` deps | merged into `apps/web/package.json` as workspace member `@elovira/web` | npm→pnpm lockfile regeneration (see R4) |

**Excluded from copy (VERIFIED on disk, must not be staged):** `dist/` (127 files), `node_modules/`, `.tanstack/tmp/**` (codegen cache), `scratch/`. All are `.gitignore`d.

## 2. What is authored fresh (develop removed — no graft, no donor)

| Fresh asset | Destination | Why |
|---|---|---|
| `src/lib/api-client.ts` | `apps/web/src/lib/` | **Authored from scratch** in P3 (axios or TanStack Query fetch wrapper): Bearer-token interceptor, 401→refresh retry. **⚠ Anti-pattern to avoid (VERIFIED in the now-removed develop `api-client`, historical lines 24–26): its request interceptor set `x-tenant-id` from the client-selected `activeTenant` — that would replicate the SEC-1 tenant-spoofing hole on the UI side. The fresh client must send only the server-authorized active tenant, never a user-pickable value (see `tenant-isolation-remediation-plan.md` §3.5).** |
| `src/features/auth/store/useAuthStore.ts` (+ auth pages) | `apps/web/src/features/auth/` | **Authored fresh** (zustand): replaces the Preclinic login *shells* (TD-27) with a working auth store in P3; token/refresh/membership state, not a client-picked tenant |
| `packages/contracts` + `packages/shared-types` | workspace root (M4) | **Authored fresh** — shared Zod schemas/types the UI will import for all API calls |

The Preclinic `features/auth/components/Login*View.tsx` (presentational) are **kept** and wired to the freshly authored `useAuthStore` in P3 — the visual design is preserved, only the (nonexistent) handler layer is added.

## 3. Data-layer target (P3 — not P1)

- Introduce a `src/lib/api/` generated client from `packages/contracts` (OpenAPI → TS). Wire `@tanstack/react-query` (already a dep, currently 0 usages) for all fetches.
- Replace `src/data/clinicalData.ts` mock generators *per feature* as its API lands; keep the generators only where they back the **data-table demo/showcase** pages (their legitimate use).
- Add route guards: a `RequireRole` wrapper driven by the auth store + the backend permission model; no role UI is client-trusted (server enforces; client only hides).

## 4. Component dedup note (R9)

`react-preclinic/src/components/ui/data-table/**` (with 4 test files) is the richer data-table implementation (the historical develop `packages/ui` suite is gone with the branch). **Decision RECOMMENDATION**: the frontend's copy is canonical; in P3 it is re-exported into the freshly authored `packages/ui` so the two don't diverge. In P1 it simply moves with the app.

## 5. Risks & compatibility

- **R4 lockfile**: npm `package-lock.json` (220 KB) must be regenerated as pnpm; expect minor dependency re-resolution. Mitigation: pin the existing `package.json` ranges, diff the lockfile, confirm no major bumps.
- **R5 `apps/web` ownership**: with develop removed there is no second `apps/web` to retire; the Preclinic app is the sole owner of `apps/web` in the target tree.
- **React/TS skew**: frontend on React 19 / TS ~6.0 vs backend TS 5.4 — the freshly authored `packages/config` will pin one TS version per app (frontend may stay TS 6; api stays 5.4 until the strict rollout). RECOMMENDATION, not a blocker.
- **Dead deps**: `@tanstack/react-query` (0 usages) and `dayjs`+`date-fns` (dup) — flagged for P3 cleanup, not P1.

## 6. Tests required (per migration row)

- `pnpm --filter @elovira/web build` green; `tsc -b` clean.
- Existing 4 vitest files pass under the new location (`__tests__` paths preserved).
- New (P3): a smoke test that `LoginPage` renders and, on submit, calls the auth store's login action (unit, mocked client).

## 7. Rollback & acceptance

- **Rollback**: the staged `apps/web` content lives on `feat/consolidate-primary-sources`; reverting = deleting that branch's frontend commits. `origin/main` and the standalone `react-preclinic/` are untouched; the removed develop branch is not involved.
- **Acceptance**: `pnpm dev` at root starts both `@elovira/api` and `@elovira/web`; the web app builds; no mock data or auth behavior changed yet (that is P3).
