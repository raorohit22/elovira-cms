# Backend Technical Debt & Architectural Risk Report (`backend`)

**Document ID:** AUD-BE-010  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This report catalogues all technical debt, code smells, architectural risks, and maintenance hazards identified during the deep forensic audit of the backend reference codebase.

---

## 2. Technical Debt Register

| Debt ID | Category | Severity | File / Location | Description & Architectural Impact | Remediation in Elovira |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEBT-BE-001** | Architecture / Coupling | **Critical** | `src/apps/his/repositories/his.repository.ts` (7,927 lines) | **Monolithic God-Repository:** Concentrates SQL persistence for 57 distinct hospital domains into one massive file, violating SRP and causing high merge conflict risk. | Decompose into domain-scoped repositories (`PatientRepository`, `WardRepository`, `BillingRepository`) inside feature modules. |
| **DEBT-BE-002** | Fault Tolerance / State | **High** | `HisMemoryStore`, `ClinicMemoryStore` | **In-Memory Fallbacks:** Several services fall back to in-memory Maps when the database is disconnected, leading to silent state loss upon container restart. | Eliminate in-memory mock stores in production paths. Fail fast with explicit HTTP 503 / `DatabaseConnectionException`. |
| **DEBT-BE-003** | Schema Type Safety | **Medium** | Raw SQL queries across repositories | Raw parameterized SQL strings lack compile-time checking of table/column names, risking runtime errors if column names drift. | Evaluate a zero-overhead type-safe query builder (e.g. **Kysely**) running on top of the PostgreSQL connection pool. |
| **DEBT-BE-004** | Migration Engine | **Medium** | `scripts/run-migrations.ts` | The custom SQL migration runner scans flat files but lacks automated down-migration / rollback capabilities. | Formalize migration versioning with forward and backward rollback scripts and automated checksum validation. |
| **DEBT-BE-005** | Distributed Tracing | **Medium** | `RequestContextMiddleware` | Generates correlation IDs but lacks OpenTelemetry exporter hooks for distributed APM tracing (e.g. Jaeger, Datadog). | Add OpenTelemetry SDK instrumentation to propagate trace contexts across HTTP and Redis queues. |
| **DEBT-BE-006** | Secret Handling | **High** | `docker-compose.yml`, `.env.example` | Default fallback JWT secrets (`development_fallback_jwt_secret...`) can accidentally be deployed if `.env` is unconfigured. | Enforce fail-fast bootstrap validation in `config.validation.ts`: throw fatal error if `JWT_SECRET` is unset or $< 32$ chars in production. |

---

## 3. Risk Assessment Matrix

```
┌─────────────────────────────────────────────────────────────┐
│                       IMPACT                                │
│       Low             Medium                  High          │
│   ┌──────────────┬──────────────────────┬──────────────────┐│
│ H │              │                      │ DEBT-BE-001 (God)││
│ I │              │ DEBT-BE-003 (SQL Typ)│ DEBT-BE-002 (Mem)││
│ G │              │ DEBT-BE-004 (Migr)   │ DEBT-BE-006 (Sec)││
│ H │              │                      │                  ││
│   ├──────────────┼──────────────────────┼──────────────────┤│
│ M │              │ DEBT-BE-005 (Otel)   │                  ││
│ E │              │                      │                  ││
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

## 4. Remediation Plan for Elovira Monolith Architecture

1. **Phase 1 (Architecture Design):** Define strict module boundary rules prohibiting cross-domain imports and enforcing independent domain repositories.
2. **Phase 6 (Core Platform):** Build the hardened `apps/api/src/platform/database/` subsystem, incorporating fail-fast connection handling, connection health probes, and migration verification.
3. **Phase 7 (Identity & Multi-Tenancy):** Harden environment configuration validation to ensure production deployments fail closed if cryptographic keys or database credentials are missing.
