# Component Classification & Duplication Report

> Audit Basis: Direct file-by-file inspection of `packages/ui/src`, `apps/web/src/components/ui`, `apps/web/src/components/common`, `apps/web/src/components/layout`, `apps/web/src/components/dashboard`, `apps/web/src/components/charts`, and `apps/web/src/features`.

## 1. Component Classification Inventory

### Category A — Primitive Components (Target Owner: `@elovira/ui`)

| Component | Source Inspected | Callers | Action | Notes |
|---|---|---|---|---|
| `Button` (`buttonVariants`) | `components/ui/button.tsx` | 449 | Migrate to `@elovira/ui` | Radix `Slot.Root` + CVA (6 variants, 9 sizes) |
| `Input` | `components/ui/input.tsx` | 183 | Migrate to `@elovira/ui` | Native `<input>` with semantic ring & error styles |
| `Textarea` | `components/ui/textarea.tsx` | 44 | Migrate & fix `cn` | Currently imports `"cn"` npm package bug |
| `Label` | `components/ui/label.tsx` | 77 | Migrate & fix `cn` | Radix `Label`; imports `"cn"` bug |
| `Checkbox` | `components/ui/checkbox.tsx` | 33 | Migrate & fix `cn` | Fixes `"cn"` bug & `text-primary-foreground` check contrast |
| `Switch` | `components/ui/switch.tsx` | 45 | Migrate & fix `cn` | Radix `Switch`; imports `"cn"` bug |
| `Badge` (`badgeVariants`) | `components/ui/badge.tsx` | 96 | Migrate & fix `cn` | Add semantic status variants (`success, warning, danger, info, neutral`) |
| `Alert` (`AlertTitle`, `AlertDescription`) | `components/ui/alert.tsx` | — | Migrate & fix `cn` | Currently imports `"cn"` bug |
| `Avatar` (`Image`, `Fallback`, `Badge`, `Group`, `GroupCount`) | `components/ui/avatar.tsx` | 27 | Migrate to `@elovira/ui` | Canonical accessible Radix avatar suite |
| `Card` (`Header`, `Footer`, `Title`, `Action`, `Description`, `Content`) | `components/ui/card.tsx` | 63 | Migrate to `@elovira/ui` | Pure layout surface primitive |
| `Progress` | `components/ui/progress.tsx` | — | Migrate & fix `cn` | Radix `Progress`; imports `"cn"` bug |
| `Accordion` (`Item`, `Trigger`, `Content`) | `components/ui/accordion.tsx` | 1 | Migrate to `@elovira/ui` | Radix `Accordion` |
| `Collapsible` (`Trigger`, `Content`) | `components/ui/collapsible.tsx` | — | Migrate to `@elovira/ui` | Radix `Collapsible` |
| `Breadcrumb` (`List`, `Item`, `Link`, `Page`, `Separator`, `Ellipsis`) | `components/ui/breadcrumb.tsx` | — | Migrate & fix `cn` | Currently imports `"cn"` bug |
| `Tabs` (`List`, `Trigger`, `Content`, `tabsListVariants`) | `components/ui/tabs.tsx` | 1 | Migrate & fix `cn` | Currently imports `"cn"` bug |
| `Table` (`Header`, `Body`, `Footer`, `Head`, `Row`, `Cell`, `Caption`) | `components/ui/table.tsx` | 5+5 DT | Migrate & fix `cn` | Currently imports `"cn"` bug |
| `Tooltip` (`Provider`, `Trigger`, `Content`, `CustomTooltip`) | `components/ui/tooltip.tsx` | 1+Global | Migrate & fix `cn` | Uses semantic tooltip surface; imports `"cn"` bug |

### Category B — Composed UI Components

| Component | Source Inspected | Callers | Target Owner | Notes |
|---|---|---|---|---|
| `Dialog` family | `components/ui/dialog.tsx` | 50 | `@elovira/ui` | Radix Dialog (`Overlay`, `Content`, `Header`, `Footer`, `Title`, `Description`) |
| `Modal` | `components/ui/modal.tsx` | 89 | `@elovira/ui` | **Refactor:** Wrap Radix `Dialog` preserving `ModalProps` (`isOpen`, `onClose`, `title`) with semantic tokens |
| `DropdownMenu` family | `components/ui/dropdown-menu.tsx` | 110 | `@elovira/ui` | Radix `DropdownMenu` |
| `Popover` family | `components/ui/popover.tsx` | 5 | `@elovira/ui` | Fixes `"cn"` bug |
| `Select` family | `components/ui/select.tsx` | 104 | `@elovira/ui` | Radix `Select` + global open-select coordination |
| `Sheet` family | `components/ui/sheet.tsx` | — | `@elovira/ui` | Radix `Dialog` slide-over drawer |
| `Pagination` family | `components/ui/pagination.tsx` | — | `@elovira/ui` | Composes `Button` (`buttonVariants`), fixes `"cn"` bug |
| `Calendar` (`CalendarDayButton`) | `components/ui/calendar.tsx` | 2+DP | `@elovira/ui` | Wraps `react-day-picker` + `Button`, fixes `"cn"` bug |
| `DatePicker`, `DateRangePicker`, `DatePickerWithPresets` | `components/ui/date-picker.tsx` | 22 | `@elovira/ui` | Fixes legacy `<i className="ti ti-calendar">` to Lucide `CalendarIcon` & semantic border tokens |
| `TimePicker` | `components/ui/time-picker.tsx` | 3 | `@elovira/ui` | Fixes legacy `<i className="ti ti-clock">` to Lucide `Clock` & semantic tokens |
| `Carousel` (`Previous`, `Next`, etc.) | `components/ui/carousel.tsx` | — | `@elovira/ui` | Wraps `embla-carousel-react` + `Button`, fixes `"cn"` bug |
| `Toaster` (`sonner`) | `components/ui/sonner.tsx` | Root/Toast | `@elovira/ui` | **Fix:** Replace phantom `next-themes` hook with DOM `.dark` theme observer + optional `theme` prop |
| `StatusBadge` | `common/StatusBadge.tsx` & `packages/ui/src/ui.ts` | 3 + inline | `@elovira/ui` | **Unify:** Single token-driven `StatusBadge` backed by `statusTone` |
| `DataTable` grid suite (31 files) | `components/ui/data-table/*` | 126 | `@elovira/ui` | **Moved:** Consumes `@elovira/ui` primitives (`Button`, `Input`, `Table`, `Calendar`, `Dialog`, `Popover`, `Select`) directly |
| `Charts` suite (40 files) | `components/charts/*` | 17 tests | `@elovira/ui` | **Moved:** ECharts suite + `charts.css` exported from `@elovira/ui` & `@elovira/ui/charts.css` |

### Category C — Application-Specific Components (Owner: `apps/web`)

| Component | Source | Rationale |
|---|---|---|
| `AppLayout`, `Header`, `Sidebar`, `HorizontalNav`, `ThemeCustomizer` | `components/layout/*` | Coupled to `useLayoutStore`, `useEnterpriseContext`, `useAuthStore`, and `react-router` |
| `PageHeader` (`118` callers) | `components/common/PageHeader.tsx` | Uses `react-router` `<Link>`; semantic title/breadcrumb tokens |
| `ProtectedRoute` | `components/common/ProtectedRoute.tsx` | Enforces route RBAC & auth store (`useAuthStore`, `route-permissions`) |
| `GlobalTooltip` | `components/common/GlobalTooltip.tsx` | App-level `[data-title]` DOM observer consuming `@elovira/ui` `Tooltip` |
| `DeleteConfirmModal` (`39` callers) | `components/common/DeleteConfirmModal.tsx` | Standardized destructive dialog using `Modal` + `Button`; align styling to semantic `destructive` tokens |
| `MetricProgressCard` (`2` callers) | `components/common/MetricProgressCard.tsx` | Reusable KPI card; align hardcoded `#10b981`/`#ef4444`/`bg-white` to semantic tokens |
| `AvatarGroup` (`3` callers) | `components/common/AvatarGroup.tsx` | **Refactor:** Compose `@elovira/ui` `Avatar` / `AvatarImage` / `AvatarFallback` / `AvatarGroupCount` instead of raw `<img>` tags |

### Category D — Business / Domain-Specific Components (Owner: `apps/web`)

| Component / Area | Source | Rationale |
|---|---|---|
| `NotificationDropdown`, `ProfileDropdown` | `components/common/` | Clinical notification feed & role-aware clinic user menu (`isDoctorRoute`, `isPatientRoute`, `isPharmacistRoute`) |
| Dashboard widgets (11 files) | `components/dashboard/*` | Clinic KPIs, doctor schedules, appointment stats, leave approvals, transactions (`useAdminDashboardTelemetry`) |
| Feature modules (40+ folders) | `features/*` | Clinical encounters, DICOM viewer, patient portal, nurse/doctor/pharmacist workflows, invoices/payments |

## 2. Duplication & Conflict Resolution Summary

1. **`cn()` 3-Way Duplication:** `@elovira/ui` naive string concatenation + `@/lib/utils` (`clsx`+`tailwind-merge`) + **15 UI files** importing external `"cn"` npm package -> Unify on canonical `cn()` in `@elovira/ui`, re-export from `@/lib/utils`, remove `"cn"` package dependency.
2. **`Modal` vs `Dialog`:** 89 callers use custom portal `Modal` (hardcoded `bg-white dark:bg-slate-900`, no Radix focus trap) while 50 callers use Radix `Dialog` -> Re-implement `Modal` inside `@elovira/ui` over `Dialog` primitives while preserving exact `ModalProps`.
3. **`StatusBadge` Fragmentation:** Unused `StatusBadge` interface in `packages/ui/src/ui.ts`, hardcoded pill in `components/common/StatusBadge.tsx`, and duplicate private `function StatusBadge` in `DoctorRecentAppointmentsTable.tsx:275` -> Unify in `@elovira/ui` with semantic tokens and replace duplicates.
4. **`AvatarGroup` Collision:** `components/ui/avatar.tsx` exports `AvatarGroup` and `components/common/AvatarGroup.tsx` exports a separate raw-`<img>` `AvatarGroup` -> Compose the common stacked avatar group on top of `@elovira/ui` `Avatar*` primitives.
5. **Broken `next-themes` Import:** `sonner.tsx` calls `next-themes`'s `useTheme()` without a provider -> Replace with reactive `.dark` class observation inside `@elovira/ui`.
