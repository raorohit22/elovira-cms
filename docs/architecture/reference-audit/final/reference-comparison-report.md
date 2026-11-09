# Reference Comparison Report

**Document ID:** AUD-FIN-001  
**Target Codebases:** `react-preclinic` (Frontend) & `backend` (Backend)  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This report delivers a side-by-side engineering comparison between the frontend reference (`react-preclinic`) and backend reference (`backend`), assessing architectural maturity, schema parity, security, and production readiness.

---

## 2. Comprehensive Architectural Comparison Matrix

| Evaluation Dimension | Frontend Reference (`react-preclinic`) | Backend Reference (`backend`) | Project Elovira Synthesis |
| :--- | :--- | :--- | :--- |
| **Architectural Model** | Single-Page Application (SPA) with file-system routing. | Modular Monolith (37 Core + 28 Clinic + 57 HIS modules). | **Unified Monorepo:** React 19 SPA (`apps/web`) coupled with NestJS Modular Monolith (`apps/api`) via shared contracts (`packages/contracts`). |
| **Routing Engine** | `@tanstack/react-router` with generated `routeTree.gen.ts` (5,262 lines). | NestJS standard controller decorator routing (`@Controller`, `@Get`, `@Post`). | **User Mandate Applied:** Migrate frontend to `react-router-dom` with domain-scoped route trees and nested layout boundaries. |
| **Design System & Styling**| Tailwind CSS v4 `@theme` design tokens with Radix UI and shadcn/ui. | Standard JSON REST envelopes; no direct UI rendering. | **Retained & Standardized:** Port Tailwind v4 styling tokens and Radix primitives into `@elovira/ui`. |
| **Data Visualization** | Comprehensive Apache ECharts library in `src/components/charts/`. | Raw time-series database tables (`his_analytics`, `cln_vitals`). | **Retained & Standardized:** Keep the enterprise ECharts component suite, connecting it to backend time-series aggregation endpoints. |
| **State Management** | Hardcoded static mock arrays; local component memory mutations. | PostgreSQL 17 relational persistence with ACID transactions. | **Server-State Separation:** Discard mock arrays. Manage server state strictly via TanStack Query with tenant-scoped cache keys. |
| **Multi-Tenancy** | None (client-side template with no tenant awareness). | Thread-local `AsyncLocalStorage` context + PostgreSQL Native RLS. | **Database-Enforced:** Enforce multi-tenancy at database engine level; inject `x-tenant-id` automatically via frontend HTTP client. |
| **Security & Auth** | Mock login UI forms without backend token handling. | Zero-Trust Default-Deny guard, RBAC engine, PermLevels 0-9. | **Production Security:** Zero-Trust default-deny baseline; short-lived JWTs; Redis session revocation; role guards on routes. |
| **Testing Coverage** | Vitest present in `package.json`, but test suites are sparse. | 803-line 7-wave E2E test (`his-enterprise-lifecycle.e2e-spec.ts`). | **Test-Driven Baseline:** Automated CI pipeline executing unit tests, contract tests, and Docker-backed E2E integration tests. |

---

## 3. High-Value Assets to Preserve

1. **Frontend Assets:**
   * Modern **Tailwind CSS v4** design tokens, typography scales, and CSS variables in `src/index.css`.
   * The complete **Apache ECharts** component suite in `src/components/charts` (`AreaChart`, `BarChart`, `DonutChart`, `LineChart`, `charts.css`).
   * Accessible **Radix UI** primitives in `src/components/ui/` (`Button`, `Dialog`, `DropdownMenu`, `Tabs`, `Table`).
   * Responsive layout frame in `src/components/layout/AppLayout.tsx`.
2. **Backend Assets:**
   * The global **Zero-Trust Default-Deny** pipeline and **RBAC** policy engine.
   * The thread-local **`AsyncLocalStorage` RequestContext** middleware.
   * The dual-pool **PostgreSQL DatabaseService** with read-replica routing and PgBouncer safety.
   * The **Transactional Outbox** pattern and cryptographic audit chaining.
   * The domain logic and invariants embedded in the 7-wave lifecycle tests.
