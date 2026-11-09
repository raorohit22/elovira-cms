# Frontend Technical Debt & Architectural Risk Report (`react-preclinic`)

**Document ID:** AUD-FE-007  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This report catalogues all technical debt, code smells, performance bottlenecks, and architectural risks identified during the forensic audit of `react-preclinic`. These issues must be proactively addressed during the Elovira foundation phase.

---

## 2. Technical Debt Register

| Debt ID | Category | Severity | File / Location | Description & Impact | Remediation in Elovira |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEBT-FE-001** | Routing / Build | **High** | `src/routeTree.gen.ts` (5,262 lines) | Fragile, giant auto-generated router manifest tightly coupled to `@tanstack/react-router`. Causes slow IDE indexing and merge conflicts. | **User Mandate:** Replace with clean, modular `react-router-dom` configuration with domain-scoped route trees. |
| **DEBT-FE-002** | State Architecture | **High** | `src/components/dashboard/*`, `src/routes/*` | Business data is inlined as static mock arrays inside view components. Zero separation between Presentation and Data layers. | Extract feature-sliced data access hooks (`usePatientsQuery`, `useAppointmentsQuery`) using TanStack Query. |
| **DEBT-FE-003** | Form Validation | **High** | `src/routes/add-patient/*`, `src/routes/add-invoice/*` | Uncontrolled inputs and manual state handlers without schema validation. Invalid inputs can bypass client boundaries. | Standardize on **React Hook Form** + **Zod** schemas sharing validation contracts with backend DTOs. |
| **DEBT-FE-004** | Dependency Bloat | **Medium** | `package.json` | Redundant date libraries (`date-fns` v4 AND `dayjs` v1.11), duplicate utility package `cn`. | Consolidate exclusively on `date-fns` v4; eliminate `cn` package in favor of internal `src/lib/utils.ts`. |
| **DEBT-FE-005** | Asset Bundling | **Medium** | `src/assets/img/*` | Static raster assets (doctor photos, backgrounds) are directly imported into components, bloating the production bundle. | Relocate static assets to cloud object storage (S3/MinIO) or serve as optimized WebP/SVG through CDN. |
| **DEBT-FE-006** | Chart Imports | **Medium** | `src/components/charts/*` | Potential to import entire Apache ECharts library if imported directly without tree-shaking barrel configuration. | Enforce modular ECharts imports via `registerChartModules` in `@elovira/ui` chart packages. |
| **DEBT-FE-007** | Accessibility (a11y) | **Medium** | Custom table headers & custom dropdown triggers | Several custom dropdowns and badges lack explicit `aria-label`, `aria-expanded`, and keyboard navigation support. | Enforce Radix UI primitives with full WAI-ARIA compliance across all interactive elements. |
| **DEBT-FE-008** | Error Boundaries | **High** | Entire `App.tsx` & route tree | No React Error Boundaries wrapped around route viewports or ECharts canvas renders. An unhandled rendering error crashes the whole app. | Implement domain-scoped `ErrorBoundary` components with graceful fallback UI and Sentry/structured logging telemetry. |

---

## 3. Risk Assessment Matrix

```
┌─────────────────────────────────────────────────────────────┐
│                       IMPACT                                │
│       Low             Medium                  High          │
│   ┌──────────────┬──────────────────────┬──────────────────┐│
│ H │              │                      │ DEBT-FE-001 (Gen)││
│ I │              │ DEBT-FE-004 (Deps)   │ DEBT-FE-002 (Mock)│
│ G │              │ DEBT-FE-005 (Assets) │ DEBT-FE-003 (Zod)││
│ H │              │                      │ DEBT-FE-008 (Err)││
│   ├──────────────┼──────────────────────┼──────────────────┤│
│ M │              │ DEBT-FE-006 (EChart) │                  ││
│ E │              │ DEBT-FE-007 (a11y)   │                  ││
│ D │              │                      │                  ││
│   ├──────────────┼──────────────────────┼──────────────────┤│
│ L │              │                      │                  ││
│ O │              │                      │                  ││
│ W │              │                      │                  ││
│   └──────────────┴──────────────────────┴──────────────────┘│
│                    PROBABILITY                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Remediation Action Plan for Phase 1 & Phase 9

1. **Phase 1 (Architecture Design):** Define `@elovira/contracts` schema package to unify Zod schemas between NestJS controllers and React Hook Form.
2. **Phase 9 (Frontend Foundation):** 
   * Bootstrap `apps/web` with Vite, React 19, and `react-router-dom`.
   * Port `@elovira/ui` containing the Radix primitives, Tailwind CSS v4 design tokens, and the complete ECharts visualization suite (`src/components/charts`).
   * Mount centralized React Error Boundaries and TanStack Query provider with global offline resilience and retry policies.
