# UI Refactoring & Migration Plan

## 1. Migration Principles

- **Incremental & Zero-Breakage:** Existing 449 `Button`, 183 `Input`, 89 `Modal`, and 118 `PageHeader` imports must compile cleanly at every step using declarative compatibility re-exports (`apps/web/src/components/ui/*` -> `@elovira/ui`).
- **Fix Structural Bugs First:** Eliminate 3-way `cn()` divergence (`"cn"` package), legacy Tabler icons (`date-picker`, `time-picker`), broken `next-themes` (`sonner`), and `Modal` accessibility gaps (`Dialog` composition).
- **Verify Every Step Empirically:** Run TypeScript (`pnpm -r typecheck`), ESLint, Vitest suites (`@elovira/ui` and `@elovira/web`), and Vite production build after every phase.

## 2. Phased Execution Plan

| Phase | Scope | Key Files & Impact | Risk |
|---|---|---|---|
| **Phase 1: Audit & Standards** | Component classification, duplication report, boundary & token architecture, coding standards | `docs/architecture/*`, `docs/standards/*` | None (docs only) |
| **Phase 2: `@elovira/design-tokens`** | Extract CSS Layer A–C primitives/semantic/theme/status tokens + TS tokens; rewire `apps/web/src/index.css` & Dockerfiles | `packages/design-tokens/*`, `apps/web/src/index.css`, `apps/web/Dockerfile`, `tsconfig.base.json` | Low (verify Vite CSS `@source` & Docker `COPY`) |
| **Phase 3: `@elovira/ui` Core Library** | Configure `packages/ui` deps/exports; migrate 17 Primitives + 12 Composed UI components; add `@elovira/ui` `Modal`, `StatusBadge`, canonical `cn()` | `packages/ui/src/*`, `packages/ui/package.json` | Low–Medium (resolve Radix & `tailwind-merge` deps cleanly) |
| **Phase 4: Compatibility Wiring & Bug Fixes** | Re-export migrated primitives from `apps/web/src/components/ui/*` & `apps/web/src/lib/utils.ts`; remove `"cn"` & `"next-themes"` imports; unify `StatusBadge`, `AvatarGroup`, `Modal` callers (`89` sites preserve `ModalProps`) | `apps/web/src/components/ui/*`, `apps/web/src/components/common/*`, `apps/web/package.json` | Medium (`Modal` 89 callers; `DoctorRecentAppointmentsTable`) |
| **Phase 5: App Components & Boundary Guardrails** | Semantic token cleanup in `DeleteConfirmModal`, `MetricProgressCard`, `PageHeader`; remove `any` in `StatSummaryCard`; add ESLint boundary rules & Vitest UI tests | `apps/web/src/components/dashboard/StatSummaryCard.tsx`, `apps/web/eslint.config.js`, `packages/ui/src/__tests__/*` | Low |
| **Phase 6: End-to-End Validation** | Sync lockfile (`pnpm install`), run full `typecheck`, `lint` on refactored targets + boundary check, Vitest (`ui` + `web`), and `vite build` | Monorepo-wide verification | Low |

## 3. Progress Log

- [x] **Phase 1 — Audit & Documentation:** Completed component inventory (100+ UI/common/layout/dashboard files inspected), duplication report (5 structural overlaps), dependency analysis, 5 architecture docs, and 3 engineering standards docs.
- [x] **Phase 2 — Centralize `@elovira/design-tokens`:** Extracted primitive colors, semantic palettes, typography, spacing, radii, shadows, light/dark themes, multi-brand overrides, semantic subtle status tokens, and TypeScript token helpers into `packages/design-tokens`; wired `apps/web/src/index.css` & `apps/web/Dockerfile`.
- [x] **Phase 3 — Build & Migrate `@elovira/ui`:** Migrated 17 primitives and 12 composed UI components into `packages/ui/src/components/`, added canonical `cn()`, semantic `StatusBadge`, accessible Radix-backed `Modal`, Lucide-backed pickers, and reactive `.dark` `Toaster`.
- [x] **Phase 4 — Resolve App Duplicates, Move DataTable & Charts, & Rewrite All Imports:** Migrated `data-table/` (31 files) and `charts/` (40 files) into `@elovira/ui`, rewrote all 1,496 `@/components/ui/*` imports across 475 web files directly to `@elovira/ui`, updated `apps/web/src/index.css` to `@import "@elovira/ui/charts.css"`, deleted legacy `apps/web/src/components/ui/` and `apps/web/src/components/charts/` folders, removed `"cn"` and `"next-themes"`, and unified `StatusBadge` and `AvatarGroup`.
- [x] **Phase 5 — Token Cleanup, ESLint Boundaries & Shared UI Tests:** Converted `DeleteConfirmModal`, `MetricProgressCard`, `PageHeader`, and `StatSummaryCard` (zero `any`) to semantic design tokens; enforced `no-restricted-imports` boundary rules barring `@/components/ui/*` and `@/components/charts*` across `@elovira/web`; verified 64/64 tests in `@elovira/ui` + added common component unit tests in `@elovira/web`.
- [x] **Phase 6 — Full Regression Verification & Progress Update:** Verified zero remaining `@/components/ui/*` or `@/components/charts*` imports, `@elovira/design-tokens` typecheck, `@elovira/ui` typecheck/lint/tests (64/64 passing), `@elovira/web` typecheck/scoped-lint/tests/Vite production build, and `@elovira/api` typecheck.

## 4. Compatibility & Rollback Strategy

Because `apps/web/src/components/ui/<name>.tsx` re-exports public symbols identically from `@elovira/ui`, feature teams can migrate page imports gradually without merge conflicts across 900+ TypeScript files. If a component API edge case appears in any feature route, adjusting the thin shim or `@elovira/ui` component fixes all callers simultaneously.
