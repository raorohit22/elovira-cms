# ELOVIRA — Phase 0 Reference Repository Deep Audit
## Executive Engineering Knowledge Base & Architectural Baseline

**Project Codename:** Elovira  
**Product Category:** Healthcare Management Platform / Enterprise Clinic Management System (CMS) / Hospital Information System (HIS)  
**Architecture:** Enterprise Modular Monolith  
**Audit Date:** 2026-11-09  
**Status:** Approved & Baselined  

---

## 1. Audit Purpose & Scope

This directory constitutes the official Phase 0 Engineering Audit for Project Elovira. Prior to establishing the modular monolith architecture or authoring application code, a thorough forensic analysis was executed against two supplied reference codebases:

1. **Frontend Reference (`react-preclinic`):**
   * Path: `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`
   * Purpose: User interface, healthcare workflow presentation, layout primitives, CSS/Tailwind design tokens, and ECharts visualization library.
   * Key Decisions: Standardize on React 19, Tailwind CSS v4 design tokens, and migrate routing from `@tanstack/react-router` to `react-router-dom`. Retain and adapt the enterprise ECharts visualization suite (`src/components/charts`).

2. **Backend Reference (`backend` / `enterprise-core-platform`):**
   * Path: `C:\Users\Administrator\Downloads\backend`
   * Purpose: Enterprise core platform infrastructure (37 universal modules), Clinic Management System (28 feature modules), and Hospital Information System (57 feature modules with 7,927 lines of parameterized SQL in `HisRepository`).
   * Key Decisions: Enterprise Modular Monolith in NestJS, PostgreSQL 17/18 with Row-Level Security (RLS), Redis 7 caching, and thread-local tenant isolation via `AsyncLocalStorage`.

---

## 2. Directory Structure of Audit Deliverables

```
docs/architecture/reference-audit/
├── README.md                                          <-- This master index
│
├── frontend/
│   ├── architecture-overview.md                       <-- Frontend runtime, build, & layout analysis
│   ├── routing-and-page-inventory.md                  <-- Route-by-route audit & react-router-dom migration plan
│   ├── component-inventory.md                         <-- UI primitives, forms, tables, and ECharts catalog
│   ├── design-system-audit.md                         <-- Tailwind v4 @theme tokens, typography, & CSS variables
│   ├── dependency-inventory.md                        <-- Package lifecycle, maintenance, & security review
│   ├── business-functionality-audit.md                <-- Mock vs real state audit across clinical personas
│   └── technical-debt-report.md                       <-- Frontend coupling, bundle bloat, & debt registry
│
├── backend/
│   ├── architecture-overview.md                       <-- NestJS engine, global pipeline, & request lifecycle
│   ├── business-module-inventory.md                   <-- Audit of all 37 core, 28 clinic, & 57 HIS modules
│   ├── domain-model-inventory.md                      <-- Entity relationships, clinical lifecycles, & invariants
│   ├── database-and-persistence-audit.md              <-- PostgreSQL dual-pool, PgBouncer, RLS, & queries
│   ├── iam-security-audit.md                          <-- Zero-trust default-deny, RBAC, & cryptographic tokens
│   ├── tenant-isolation-audit.md                      <-- Thread-local context, schema scoping, & leak prevention
│   ├── integration-inventory.md                       <-- ABDM India (M1-M3), HL7 v2, FHIR R4, & payment webhooks
│   ├── background-processing-audit.md                 <-- Redis queues, workers, idempotency, & schedulers
│   ├── testing-and-quality-audit.md                   <-- 7-wave E2E lifecycle test audit & coverage analysis
│   └── technical-debt-report.md                       <-- God-repository anti-patterns & memory fallbacks
│
├── cross-reference/
│   ├── frontend-backend-feature-mapping.md            <-- Route to API controller contract alignment matrix
│   ├── module-dependency-matrix.md                   <-- Cross-module communication & boundaries
│   ├── shared-domain-model.md                         <-- Canonical domain entities shared across apps
│   ├── reusable-capabilities.md                       <-- Enterprise features reusable across healthcare
│   └── gaps-and-conflicts.md                          <-- Schema mismatches, missing endpoints, & UI gaps
│
├── decisions/
│   ├── architectural-recommendations.md               <-- Core architecture decisions for Elovira
│   ├── technology-selection.md                        <-- Package & runtime decisions with technical justification
│   ├── security-recommendations.md                    <-- Healthcare data protection & compliance standards
│   └── open-architectural-decisions.md                <-- Architecture Decision Records (ADRs) backlog
│
└── final/
    ├── reference-comparison-report.md                 <-- Comparative engineering matrix
    ├── elovira-architecture-recommendation.md         <-- Definitive modular monolith blueprint
    └── implementation-readiness-report.md             <-- Phase 1-11 go/no-go readiness assessment
```

---

## 3. Key Findings Summary

1. **Routing Strategy:** `react-preclinic` implements `@tanstack/react-router` across 5,262 lines of generated code. Per user directive, Elovira will replace this with a cleanly decoupled `react-router-dom` configuration with nested layouts, lazy-loaded feature boundaries, and route guards.
2. **Visualizations:** The enterprise chart library under `react-preclinic/src/components/charts` provides high-performance Apache ECharts wrappers (Area, Bar, Line, Donut, Heatmap, Sankey) with design system tokens (`charts.css`). This component suite will be preserved directly in `@elovira/ui`.
3. **Database & Persistence:** The backend provides a battle-tested PostgreSQL connection pool with read-replica routing and PgBouncer compatibility. However, the monolithic `HisRepository` (7,927 lines) must be decomposed into domain-scoped repositories (`PatientRepository`, `WardRepository`, `BillingRepository`) within individual domain modules.
4. **Data Isolation:** Backend multi-tenancy is enforced at the database level via PostgreSQL Row-Level Security (`set_config('app.current_tenant_id', $1, true)`), preventing tenant leakage across all clinical workflows.
