# Frontend Component Inventory & Chart Architecture (`react-preclinic`)

**Document ID:** AUD-FE-003  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This inventory categorizes all UI components across `react-preclinic`, distinguishing:
1. **Design System & Accessible UI Primitives** (`src/components/ui/`) based on Radix UI and Tailwind CSS.
2. **Enterprise Data Visualization Library** (`src/components/charts/`) built on Apache ECharts.
3. **Domain-Specific Dashboard Widgets** (`src/components/dashboard/`) requiring refactoring to connect with backend schemas.
4. **Layout & Navigation Primitives** (`src/components/layout/`).

---

## 2. Enterprise Chart Library (`src/components/charts`)

As highlighted by the user:
> **"Data Visualization: we already have charts inside components follow url- C:\Users\Administrator\Downloads\preclinic theme\react-preclinic\src\components\charts"**

This component suite is an enterprise asset originally adapted from `frappe-ui`. It includes complete ECharts bindings, accessibility hooks, reactive theme token synchronization, and modular exports.

### Chart Library Component Catalog
| Component | Source File | Purpose & Capabilities | Visual Tokens / Options |
| :--- | :--- | :--- | :--- |
| `AreaChart` | `AreaChart.tsx` | Longitudinal trends with gradient fills (e.g. cumulative hospital revenue, monthly patient intake) | Smooth curve interpolation, opacity gradients, crosshair tooltips |
| `BarChart` | `BarChart.tsx` | Categorical comparisons (e.g. admissions by department, daily outpatient count) | Vertical & horizontal orientation, grouped & stacked modes, auto-rounded bar caps |
| `LineChart` | `LineChart.tsx` | Multi-series clinical tracking (e.g. vital signs, systolic/diastolic BP, SpO2) | Point markers, step-line interpolation, custom threshold alert bands |
| `DonutChart` | `DonutChart.tsx` | Proportional distributions (e.g. beds occupied vs vacant, revenue by specialty) | Inner radius cutout, center metric readout, interactive slice highlights |
| `PercentageBarChart`| `PercentageBarChart.tsx` | Budget allocation & capacity utilization bars | Single horizontal segmented bar with percentage tags |
| `FunnelChart` | `FunnelChart.tsx` | Triage conversion pipelines (e.g. OPD Registration $\rightarrow$ Triage $\rightarrow$ Doctor Consultation $\rightarrow$ Prescription) | Step-down trapezoidal visualizers, drop-off rate tooltips |
| `HeatmapChart` | `HeatmapChart.tsx` | Density matrices (e.g. emergency room arrivals by hour of day and day of week) | Continuous & discrete color scale mappings, zoom controls |
| `CalendarHeatmapChart`| `CalendarHeatmapChart.tsx`| Longitudinal annual activity (e.g. surgical suite utilization per calendar day) | Github-style annual calendar grid, tooltip dates |
| `SankeyChart` | `SankeyChart.tsx` | Financial & patient flow diagrams (e.g. revenue from insurance/cash to departments and costs) | Directed node-link acyclic graphs, flow thickness |
| `ScatterChart` | `ScatterChart.tsx` | Correlation analysis (e.g. patient age vs recovery duration, length of stay vs charges) | Multi-axis scatter plots, bubble sizing |
| `NumberCard` | `NumberCard.tsx` | Executive KPI metric cards with micro sparklines and trend indicators | Delta arrows, tone colors (positive green, negative red, neutral gray) |

### Supporting Chart Infrastructure
* **Layout Wrappers:** `ChartCard.tsx`, `ChartContainer.tsx`, `ChartLegend.tsx`, `ChartScale.tsx`, `ChartTooltip.tsx`.
* **Core React Hooks:**
  * `useChart`: Initializes and manages the ECharts DOM instance, handles window resize debounce, and clean disposal on unmount.
  * `useAxisChart`: Manages Cartesian coordinate grids, auto-calculates min/max ticks, and formats axis labels.
  * `useAxisChartTooltip`: Dispatches custom HTML tooltips matching Tailwind design tokens.
  * `usePlotKeyboard`: WAI-ARIA compliant keyboard navigation for chart data points.
* **Token Synchronization (`tokens.ts` & `charts.css`):**
  * Reads CSS variables directly from `:root` (`--chart-categorical-1` through `10`, `--chart-sequential-1` through `9`, `--chart-diverging-1` through `9`).
  * Automatically switches color ramps when `.dark` class is applied to `<html>`.

---

## 3. UI Primitives Catalog (`src/components/ui`)

Built using **Radix UI** primitives styled with **Tailwind CSS v4** and **Class Variance Authority (CVA)**:

| Component | Source File | Radix Primitive / Base | Variants / Sizes |
| :--- | :--- | :--- | :--- |
| `Button` | `button.tsx` | `Slot.Root` / native `<button>` | Variants: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`. Sizes: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-lg`. |
| `Dialog` / `Modal` | `dialog.tsx` | Radix `@radix-ui/react-dialog` | Modal overlays, animated slide-in transitions, accessible focus traps. |
| `DropdownMenu` | `dropdown-menu.tsx` | Radix `@radix-ui/react-dropdown-menu` | Action menus, filter selectors, multi-level submenus. |
| `Table` | `table.tsx` | Native semantic `<table>` wrapper | Header, body, footer, row hover effects, responsive horizontal scroll container. |
| `Input` | `input.tsx` | Native `<input>` wrapper | Text, number, email, password, file inputs with ring focus and error states. |
| `Select` | `select.tsx` | Radix `@radix-ui/react-select` | Accessible custom select dropdown with search filtering. |
| `Tabs` | `tabs.tsx` | Radix `@radix-ui/react-tabs` | Underline and pill variants for tabbed clinical navigation. |
| `Badge` | `badge.tsx` | Native `<span>` | Status badges (`success`, `warning`, `destructive`, `info`, `secondary`). |
| `Calendar` | `calendar.tsx` | `react-day-picker` (v10.0.2) | Single date and date range picker popovers. |

---

## 4. Dashboard & Clinical Domain Widgets (`src/components/dashboard`)

These widgets represent the presentation layer for clinical workflows:

| Widget Component | File | Consumed Primitives | Refactoring Plan for Elovira |
| :--- | :--- | :--- | :--- |
| `StatSummaryCard` | `StatSummaryCard.tsx` | `Card`, Lucide icons, SVG backgrounds | Connect to backend metrics endpoint (`GET /api/v1/metrics/executive-summary`). |
| `AppointmentStatsChart` | `AppointmentStatsChart.tsx` | `BarChart` / `LineChart` | Feed with time-series aggregation query from `cln_appointments` / `his_appointments`. |
| `PopularDoctorsGrid` | `PopularDoctorsGrid.tsx` | `Avatar`, `Badge`, `DropdownMenu` | Replace hardcoded doctors with query from `cln_practitioners`. |
| `UpcomingAppointmentsWidget` | `UpcomingAppointmentsWidget.tsx` | `Table`, `Badge`, `Avatar` | Bind to real-time appointment queue with status updates. |
| `TopDepartmentsChart` | `TopDepartmentsChart.tsx` | `DonutChart` | Connect to clinical department encounter metrics. |
| `DoctorsScheduleWidget` | `DoctorsScheduleWidget.tsx` | `Tabs`, `Button`, `Calendar` | Map to doctor roster shift calendar (`his_duty_rosters`). |
| `AllAppointmentsTable` | `AllAppointmentsTable.tsx` | `Table`, `Badge`, `Pagination` | Implement server-side pagination, sorting, and multi-field search. |
| `RecentTransactionsWidget` | `RecentTransactionsWidget.tsx` | `Table`, `Badge` | Connect to billing invoice ledger (`cln_invoices`). |
| `LeaveRequestsWidget` | `LeaveRequestsWidget.tsx` | `Table`, `Button` | Map to HR staff leave approval workflow (`his_leave_requests`). |

---

## 5. Architectural Quality Assessment

1. **Reusability:** The UI primitives in `components/ui/` and the ECharts library in `components/charts/` are decoupled and ready for migration into a dedicated monorepo package: `@elovira/ui`.
2. **Coupling:** The dashboard widgets in `components/dashboard/` currently contain hardcoded mock objects and direct image asset imports (`@/assets/img/doctors/doctor-01.jpg`). In Elovira, these will be refactored into feature components (`apps/web/src/features/dashboard/components/*`) with separated container/presentation layers.
3. **Accessibility (a11y):** Radix UI primitives guarantee keyboard navigation, ARIA attributes, and focus trapping. The ECharts library provides `usePlotKeyboard` for data point traversal.
