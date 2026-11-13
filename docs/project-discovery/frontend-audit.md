# Frontend Audit — `preclinic theme\react-preclinic` (Phase 0)

Framework stack VERIFIED in `package.json`: Vite 8.3, React 19.2, TanStack Router (file-based, `routeTree.gen.ts`), Tailwind 4 (`@tailwindcss/vite`), shadcn-style UI (`components.json`), zustand, vitest. 912 ts/tsx files under `src/`.

## 1. Entry & routing (VERIFIED)

- `src/main.tsx` → `createRoot` + `StrictMode` + `GlobalTooltip`; `src/App.tsx` builds `createRouter({ routeTree })` from `routeTree.gen.ts` and registers the `Register` module augmentation for type-safe hooks.
- `vite.config.ts`: `@tanstack/router-plugin` codegen + React + Tailwind plugin; `@` alias → `src`.
- `src/routes/`: **243 tsx route files** under `__root.tsx`. Route groups (folder counts, VERIFIED via `ls -d src/routes/*`): receptionist-20, nurse-18, pharmacist-16, patient-13, doctor(s)-19 (doctors-* 9 + doctor-* 10), finance (income-2, expenses-1, invoices-2, finance-accounts-1, payment-methods-1, transactions-1, tax-rates-1, profit-and-loss-1), hr (hrm, payroll, leaves, leaves-type, designations, holidays…), marketing (blogs, add-blog, edit-blog, blog-categories, blog-comments, blog-details, news letters, testimonials, faq, gallery), settings (≈55 *-settings folders incl. cronjob, database-backup, system-backup, GDPR), public (login×4 variants, register×4, email-verification×4, two-step-verification×4, under-maintenance, lock-screen, error-404/500, privacy/terms).

## 2. Data layer verdict — MOCK DATA, no API integration (VERIFIED)

- `grep -rl "useQuery" src` → **0 files**; `grep -rl "axios\|fetch(" src` → **0 files**. (The now-removed develop-branch `apps/web` *did* have `lib/api-client.ts` at discovery — the Preclinic theme does not; a fresh API client will be authored in P3.)
- All dashboards/tables render static arrays or `src/data/clinicalData.ts` (header: "Enterprise Clinical & Hospital Mock Datasets" — generators for inpatient/financial data used by the data-table virtualization suite).
- `@tanstack/react-query` is in `package.json` but unused (dead dependency).
- **Impact**: every "feature" (appointments, pharmacy stock, nurse vitals, payroll, invoices, HR) is presentation-only. Nothing would survive being wired to the real backend without a data-access layer.

## 3. Auth verdict — UI shell only (VERIFIED)

- `src/routes/login/index.tsx` redirects to `/login-cover`; `login-cover` renders `src/features/auth/components/LoginCoverView.tsx`. No submit handler, no token handling, no `localStorage`/`sessionStorage` auth usage anywhere in `src` (grep: only `store/layout.ts` persists *layout/theme* prefs, and `features/settings` mock data mentions storage settings).
- There are **no route guards**: 243 routes are publicly reachable; role-based UI folders exist but nothing enforces them client- or server-side.
- **Impact**: authentication, role gating, and session lifecycle must be built in Phase 3 integration — a fresh API client + auth store, and a `packages/contracts` package **authored from scratch** (a removed develop branch had one historically; it is not a source).

## 4. State management (VERIFIED)

- `src/store/layout.ts`: zustand + `persist` middleware; `partialize` excludes transient state (documented in-file). This is the only global store.
- Per-page state is local (useState) throughout; no data-store layer because no data fetching exists.

## 5. Component inventory (VERIFIED)

- `src/components/ui/` shadcn-style primitives + **`ui/data-table/`** — a substantial virtualized data-table engine: 4 dedicated test files (`data-table-engine.test.ts`, `data-table-filters-sort.test.ts`, `data-table-history-aggregations.test.ts` under `ui/data-table/__tests__`, plus `charts/__tests__/charts.test.ts`). These are the only tests in the app (4 files, 0 route/page tests).
- `src/components/layout/Sidebar.tsx` (619 lines — largest component), `Header`, `HorizontalNav`, `ThemeCustomizer`, `AppLayout`.
- `src/features/`: auth, doctors (DoctorForm 603 lines), pharmacist-portal (purchase-orders 551, transfers 546), settings (mock data in `features/settings/data/mock-settings-data.ts`), hrm, etc.

## 6. CSS / design system (VERIFIED)

- Tailwind 4 tokens in `src/index.css` (`@theme` block); `components.json` (shadcn) configures `cn` via `tailwind-merge`+`clsx`; full asset library under `src/assets/img` (doctors, auth, icons, theme…).
- `next-themes` light/dark; sidebar color variants defined in the layout store.

## 7. Forms & validation (PARTIALLY VERIFIED)

- No form library (no react-hook-form/zod in deps). Plain controlled inputs; "validation" in login forms is cosmetic (no handler). RECOMMENDATION: adopt zod (from `packages/contracts`) + react-hook-form during integration.

## 8. Performance / quality observations (VERIFIED)

- Largest files: `Sidebar.tsx` 619, `DoctorForm.tsx` 603, `PharmacistPurchaseOrders.tsx` 551, `PharmacistTransfers.tsx` 546 — role portal pages carry logic + presentation in one component (RECOMMENDATION: split during integration).
- `dist/` (127 files) and `node_modules/` on disk; `.tanstack/tmp` codegen cache not in `.gitignore`; `scratch/cal_content.html` loose file.
- `dayjs` + `date-fns` coexist — pick one.
- Existing `docs/` folder (8 files + design-system/, data-grid/, data-table/, engineering/) is good QA/architecture documentation for the theme — **retain candidate** for the consolidated repo.

## 9. Route/page status table (summary; full list in `workspace-inventory.md` §1.2)

| Area | Routes | Data | Status |
|---|---|---|---|
| Role dashboards (receptionist/nurse/pharmacist/doctor/patient admin) | ~80 | mock arrays / `clinicalData.ts` | PRESENTATION ONLY |
| Settings (≈55 folders) | 55 | `mock-settings-data.ts` | PRESENTATION ONLY |
| Finance/HR/marketing | ~30 | inline mock | PRESENTATION ONLY |
| Auth pages | 16 variants | none | SHELL, no handlers |
| Data-table showcase | demo pages | `clinicalData.ts` generators | WORKING (component demo) |

**Frontend production readiness: NOT PRODUCTION READY** — it is a design-competent, mock-data UI with 100% feature gap to the backend. VERIFIED by grep evidence above; no tests executed in this phase.
