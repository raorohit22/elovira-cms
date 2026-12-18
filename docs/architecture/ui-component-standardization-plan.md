# Elovira UI Component Audit, Adoption Matrix & Standardization Plan

## 1. Executive Audit Summary

- **`packages/ui`** currently contains **32 component modules** backed by Radix UI (`radix-ui@1.7.0`), Tailwind CSS v4, `class-variance-authority`, `lucide-react`, `echarts`, and `sonner`, grounded in `@elovira/design-tokens`.
- **`apps/web`** largely imports buttons (`413` files), labels (`265` files), inputs (`184` files), selects (`182` files), and cards (`138` files) from `@elovira/ui`, **but static analysis across all 743 `.ts`/`.tsx` files identified clear fragmentation, bypassed primitives, and missing library building blocks:**
  1. **Missing Core Primitives in `packages/ui`:** `Separator`, `Skeleton`, `RadioGroup` / `RadioGroupItem`, `ConfirmDialog` (`AlertDialog`), `Spinner` / `LoadingState`, `EmptyState`, `FormField`, and re-exported `toast` alongside `Toaster`.
  2. **Zero-Usage / Bypassed Shared Primitives in `apps/web`:** `BreadcrumbList` / `BreadcrumbLink` / `BreadcrumbPage` / `BreadcrumbSeparator` (`0` usages — `PageHeader.tsx` hand-codes `<ol>`/`<li>`), `Progress` bypassed in `MetricProgressCard.tsx`, `Sheet` bypassed by `Sidebar.tsx` and `ThemeCustomizer.tsx` (`fixed inset-0` custom overlays).
  3. **Redundant Shims in `apps/web/src/components/common/`:** `StatusBadge.tsx` is a pure 5-line re-export wrapper (`@elovira/ui`) imported in `TodoItemCard.tsx`, `TodoTableView.tsx`, and `ViewTodoModal.tsx`.
  4. **Raw HTML Controls Bypassing `@elovira/ui` (Case-Sensitive Audit):**
     - `<select>`: **19 files** (`38` occurrences, including `Header.tsx`)
     - `<textarea>`: **16 files** (`18` occurrences)
     - `<input>` (text/date/email/password, excluding `hidden`/`file`/`range`): **12 files** (`19` occurrences)
     - `<table>`: **38 files** (`39` occurrences)
     - `<button>`: **52 files** (`74` occurrences)
     - `<label>`: **88 files** (`482` occurrences)
     - Direct `"sonner"` `toast` imports instead of `@elovira/ui`: **161 files**
  5. **Chart Wrappers Note:** **20 files** use `echarts-for-react` with bespoke clinical tooltips/sparklines (`AppointmentStatsChart`, `StatSummaryCard`, etc.). Keeping bespoke high-density clinical ECharts widgets connected to theme tokens preserves exact UX without downgrading specialized visuals.

---

## 2. Phase 2 — Component Adoption Matrix

| UI Component | Existing Shared Component (`@elovira/ui`) | Current Frontend Usage (`apps/web`) | Duplicate Implementations & Gaps | Required Action |
|---|---|---|---|---|
| **Button** | `Button`, `buttonVariants` | 413 files | 52 files still use raw `<button>` (toggles, list triggers, widgets, dropdown actions) | Migrate ordinary `<button>` controls to `@elovira/ui` `Button`; add `loading` prop cleanly |
| **Input** | `Input` | 184 files | 12 files use raw `<input>` for text/password/date/checkbox controls | Migrate non-file/hidden/canvas `<input>` fields to `Input` |
| **Textarea** | `Textarea` | 53 files | 16 files use raw `<textarea>` | Migrate all 16 files to `@elovira/ui` `Textarea` |
| **Select** | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` | 182 files | 19 files (38 tags) use raw `<select>` including `Header.tsx` switchers | Migrate all 19 files to `@elovira/ui` `Select` (mapping empty string options safely to sentinel tokens) |
| **Label** | `Label` | 265 files | 88 files still mix raw `<label>` tags inside forms & modals | Migrate form labels systematically to `Label` / `FormField` |
| **Checkbox & Switch** | `Checkbox`, `Switch` | 43 / 65 files | Occasional `<input type="checkbox">` in legacy modal rows | Replace raw checkboxes with `Checkbox` cleanly |
| **Radio Group** | *Missing in `packages/ui`* | Uses raw `<input type="radio">` (e.g., `AddDesignationModal`, `EditDesignationModal`) | No shared accessible radio primitive | Add Radix `RadioGroup` + `RadioGroupItem` to `packages/ui` & migrate consumers |
| **Separator** | *Missing in `packages/ui`* | Hand-coded `<div className="border-t ..." />` dividers | No canonical `Separator` primitive | Add Radix `Separator` to `packages/ui` |
| **Skeleton** | *Missing in `packages/ui`* | Hand-coded `animate-pulse` divs (`DashboardGridCanvas`, routes) | Duplicated pulsing placeholders | Add `Skeleton` to `packages/ui` & adopt |
| **Spinner / LoadingState** | *Missing in `packages/ui`* | Inline `<Loader2 className="animate-spin" />` in ~20 files | Repetitive centering/spinner wrappers | Add `Spinner` & `LoadingState` to `packages/ui` |
| **EmptyState** | *Missing in `packages/ui`* | Ad-hoc centered `text-muted-foreground` blocks | Inconsistent spacing & icon layout | Add `EmptyState` to `packages/ui` |
| **FormField** | *Missing in `packages/ui`* | Repeated `<div className="space-y-1.5"><Label>...*</Label>...{err && <p>}</div>` | Hand-coded across 60+ modal forms | Add `FormField` to `packages/ui` wrapping `Label`, required mark, error/hint & ARIA |
| **ConfirmDialog / AlertDialog** | *Missing in `packages/ui`* | `DeleteConfirmModal` in `apps/web/src/components/common/` + ad-hoc confirms | Lacks shared confirmation primitive in `@elovira/ui` | Add Radix `AlertDialog*` & `ConfirmDialog` to `packages/ui`; back `DeleteConfirmModal` with it |
| **Card & Progress** | `Card*`, `Progress` | 138 / 22 files | `MetricProgressCard.tsx` hand-codes raw `<div>` card + bar | Refactor `MetricProgressCard.tsx` to `@elovira/ui` `Card` & `Progress` |
| **Badge & StatusBadge** | `Badge`, `StatusBadge` | 147 / 8 files | `apps/web/src/components/common/StatusBadge.tsx` is a 5-line re-export shim | Migrate `Todo*` callers to `@elovira/ui` & remove `components/common/StatusBadge.tsx` |
| **Breadcrumb** | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator` | `0` usages of `BreadcrumbList`/`Link`/`Page` | `PageHeader.tsx` (67+ pages) renders raw `<ol>` breadcrumbs | Refactor `PageHeader.tsx` onto `@elovira/ui` `Breadcrumb*` primitives |
| **Sheet / Drawer** | `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle` | 6 files | `Sidebar.tsx` & `ThemeCustomizer.tsx` hand-code `fixed inset-0` drawers | Refactor mobile `Sidebar` & `ThemeCustomizer` onto `@elovira/ui` `Sheet` |
| **Table & DataTable** | `Table*`, `DataTable` | 107 / 9 files | 38 files still use raw `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` | Migrate raw tables onto semantic `@elovira/ui` `Table*` / `DataTable` |
| **Alert** | `Alert`, `AlertTitle`, `AlertDescription` | 17 files | Auth/settings error banners use raw `<div className="bg-rose-50 ...">` | Migrate form error banners (e.g., `ResetPasswordForm`, `ChangePasswordModal`) to `Alert` |
| **Toaster & Toast** | `Toaster` (`sonner`) | 161 files import `"sonner"` directly for `toast` | Missing `toast` re-export in `@elovira/ui` | Export `toast` from `@elovira/ui` & migrate consumers |
| **Charts** | `BarChart`, `LineChart`, `AreaChart`, `DonutChart`, `@elovira/ui/charts` | 20 files use custom `echarts-for-react` configs | Bespoke high-density clinical charts/sparklines | Preserve custom clinical charts while sharing design tokens cleanly |

---

## 3. Incremental Execution Order & Risk Controls

1. **Phase 3 (`packages/ui`):** Add `Separator`, `Skeleton`, `RadioGroup`, `Spinner` / `LoadingState`, `EmptyState`, `FormField`, `AlertDialog` / `ConfirmDialog`, export `toast`, add non-breaking `Button` `loading` prop, and verify with `packages/ui` `typecheck`, `lint`, and `vitest run`.
2. **Phase 4 (`apps/web/src/components/**` & `layout/**`):** Standardize `PageHeader`, `MetricProgressCard`, `DeleteConfirmModal`, `Sidebar` (mobile `Sheet`), `ThemeCustomizer` (`Sheet`), `Header` (`Select`), `NotificationDropdown` (`Button`), `DashboardGridCanvas`, `LeaveRequestsWidget`, and remove `StatusBadge.tsx` shim cleanly. Verify build & tests.
3. **Phase 5 (`apps/web/src/features/**` & `routes/**`):** Execute non-breaking batches:
   - Batch A: Migrate all raw `<select>` files (18 remaining) to `@elovira/ui` `Select`.
   - Batch B: Migrate all raw `<textarea>` files (16 files) to `@elovira/ui` `Textarea`.
   - Batch C: Migrate non-file/hidden raw `<input>` fields, raw `<input type="radio">`, auth/modal `<Alert>` boxes, and standalone action `<button>` elements.
   - Batch D: Migrate all 38 raw `<table>` elements to `@elovira/ui` `Table*` / `DataTable`.
   - Batch E: Migrate remaining form `<label>` -> `<Label>` & `"sonner"` -> `@elovira/ui` `toast`.
4. **Phase 6 & 7 (Final Cleanup & Verification):** Confirm zero dead shims, zero TypeScript errors, zero ESLint errors, passing `@elovira/ui` and `@elovira/web` unit tests, and passing Vite production build.

