# Architecture Decision Records (ADRs) Master Log

**Document ID:** ADR-LOG-001  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This log establishes the Architecture Decision Records (ADRs) that formally govern the technical architecture of Project Elovira. Architectural changes must be documented via formal ADR updates.

---

## 2. Active Architecture Decision Records

| ADR ID | Title | Status | Date | Decision Summary |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | **Adoption of Enterprise Modular Monolith** | **Accepted** | 2026-11-09 | Reject microservices; build a single cohesive NestJS backend with strict domain module boundaries and transactional integrity. |
| **ADR-002** | **PostgreSQL Native Row-Level Security for Multi-Tenancy** | **Accepted** | 2026-11-09 | Enforce multi-tenant data isolation at the database engine level using PostgreSQL RLS and thread-local session variables (`set_config`). |
| **ADR-003** | **Zero-Trust Default-Deny Security Architecture** | **Accepted** | 2026-11-09 | All API endpoints fail closed by default (`401 Unauthorized`) unless explicitly marked with `@Public()`. |
| **ADR-004** | **Frontend Routing Migration to react-router-dom** | **Accepted** | 2026-11-09 | Migrate from `@tanstack/react-router` to `react-router-dom` to eliminate large auto-generated route trees and establish clean nested layouts. |
| **ADR-005** | **Preservation of Apache ECharts Visualization Suite** | **Accepted** | 2026-11-09 | Retain the comprehensive enterprise charting library (`src/components/charts`) from the frontend reference, standardizing it in `@elovira/ui`. |
| **ADR-006** | **Submittable & Amendable Financial Ledger Standard** | **Accepted** | 2026-11-09 | Implement Frappe/ERPNext document lifecycle standard (`docstatus` 0/1/2) for all financial invoices and billing vouchers. |
| **ADR-007** | **Transactional Outbox for Domain Event Dispatching** | **Accepted** | 2026-11-09 | Atomically commit domain events to PostgreSQL within business transactions before asynchronous background dispatch via Redis. |
| **ADR-008** | **Unified Zod Validation Contracts Package** | **Accepted** | 2026-11-09 | Establish `packages/contracts` containing shared Zod schemas consumed by React Hook Form on the frontend and NestJS controllers on the backend. |

---

## 3. Open Architectural Decisions (Backlog)

1. **ADR-009 (Query Builder Selection):** Finalize whether to run Kysely as a lightweight type-safe query layer over the PostgreSQL pool or retain raw parameterized SQL with strict interface mappers.
2. **ADR-010 (Clinical Terminology Caching):** Decide whether to bundle standard SNOMED CT and ICD-10 search lookups locally in PostgreSQL full-text search indexes or offload to a dedicated terminology micro-service/API.
3. **ADR-011 (Real-Time Clinical Queue Transport):** Evaluate WebSockets vs Server-Sent Events (SSE) for live nursing queue board synchronization across clinic waiting rooms.
