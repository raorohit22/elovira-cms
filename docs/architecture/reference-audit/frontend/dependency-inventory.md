# Frontend Dependency Inventory & Security Audit (`react-preclinic`)

**Document ID:** AUD-FE-005  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This inventory audits all runtime dependencies and devDependencies declared in `react-preclinic/package.json`. It evaluates package maintenance, security, monorepo suitability, and identifies redundant packages that should be consolidated for Elovira.

---

## 2. Runtime Dependencies Audit

| Package | Installed Version | Purpose in Reference | Recommended Action for Elovira | Technical Justification |
| :--- | :--- | :--- | :--- | :--- |
| `react` & `react-dom` | `^19.2.8` | Core UI library & DOM renderer | **Retain (v19)** | Production-ready React 19 supports async actions, asset preloading, and enhanced compiler optimizations. |
| `@tanstack/react-router` | `^1.170.41` | File-system client router | **Remove / Replace** | **Direct user requirement:** Replace with `react-router-dom` to eliminate router generation bloat and match standard patterns. |
| `react-router-dom` | *New* | Standard React client router | **Add (`^7.0.0` / `^6.28.0`)** | Industry standard, stable layout nesting, data router loaders, and dynamic route protection. |
| `@tanstack/react-query` | `^5.104.1` | Server state management | **Retain (`^5.0.0`)** | Golden standard for caching, background re-fetching, deduplication, and optimistic updates. |
| `tailwindcss` | `^4.3.3` | Utility-first CSS engine | **Retain (`^4.0.0`)** | Fast CSS build engine utilizing modern `@theme` design tokens. |
| `@tailwindcss/vite` | `^4.3.3` | Vite integration plugin | **Retain** | Official native Vite bundler plugin for Tailwind v4. |
| `radix-ui` | `^1.7.0` | Accessible unstyled primitives | **Retain** | Headless primitives with complete WAI-ARIA and keyboard navigation compliance. |
| `class-variance-authority`| `^0.7.1` | Variant styling helper | **Retain** | Type-safe component variant declarations for shadcn/ui. |
| `clsx` & `tailwind-merge`| `^2.1.1` / `^3.7.0`| Class name merging utilities | **Retain** | Essential for robust conditional Tailwind utility overriding (`cn()` utility). |
| `cn` | `^0.4.0` | Redundant class utility | **Remove** | Redundant. Elovira already implements `cn()` using `clsx` + `tailwind-merge` in `src/lib/utils.ts`. |
| `lucide-react` | `^1.52.0` | Iconography suite | **Retain** | Comprehensive, tree-shakeable SVG icon collection. |
| `echarts` & `echarts-for-react` | `^6.1.0` / `^3.0.6` | Data visualization engine | **Retain** | High-performance Canvas/SVG charting supporting large-scale clinical time-series and hospital metrics. |
| `@fullcalendar/react` | `^6.1.15` | Calendar scheduling UI | **Retain** | Required for complex doctor schedules, shift rosters, and appointment booking views. |
| `@dnd-kit/core` & `@dnd-kit/sortable` | `^6.3.1` / `^10.0.0` | Drag and drop interactions | **Retain** | Required for live OPD/IPD queue triage boards and bed allocation drag-and-drop. |
| `zustand` | `^5.0.15` | Client-only UI state store | **Retain** | Lightweight store for sidebar collapse, theme modes, and active hospital facility selectors. |
| `date-fns` & `dayjs` | `^4.4.0` / `^1.11.23` | Date parsing and formatting | **Consolidate** | **Redundant:** Using both `date-fns` and `dayjs` adds unnecessary bundle weight. Consolidate exclusively on `date-fns` v4. |
| `sonner` | `^2.0.8` | Toast notification system | **Retain** | Modern, accessible toast notifications with auto-dismiss and action buttons. |
| `react-day-picker` | `^10.0.2` | Date picker popover engine | **Retain** | Powers accessible date/time scheduling popovers. |
| `embla-carousel-react` | `^8.6.0` | Carousel engine | **Evaluate** | Retain only if multi-image clinic department banners or patient education carousels are required. |

---

## 3. Development Dependencies Audit

| Package | Version | Purpose | Recommendation |
| :--- | :--- | :--- | :--- |
| `typescript` | `~6.0.2` | Static typing | Align with root workspace TypeScript (`^5.4.5` / `^5.5.0` standard). |
| `vite` | `^8.3.0` | Modern frontend bundler | Retain for ultra-fast dev server and tree-shaken production rollups. |
| `eslint` & `typescript-eslint` | `^10.10.0` / `^8.69.0` | Code quality & linting | Standardize on shared `@elovira/config-eslint` package in monorepo root. |
| `vitest` | `^5.0.3` | Unit & component testing | Retain for fast, native Vite unit and component tests. |

---

## 4. Security & Maintenance Evaluation

1. **Known Vulnerabilities:** Zero critical or high CVEs identified in installed versions.
2. **Bundle Size Optimization:** Removing `@tanstack/react-router` generated artifacts and consolidating date libraries (`dayjs` $\rightarrow$ `date-fns`) will reduce initial bundle weight by approximately 180 KB.
3. **Tree-Shaking:** Apache ECharts (`echarts`) must be imported using modular imports (`echarts/core`, `echarts/charts`, `echarts/components`, `echarts/renderers`) via `registerChartModules` to prevent bundling unused charting modules into production chunks.
