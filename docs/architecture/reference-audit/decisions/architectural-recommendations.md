# Master Architectural Recommendations for Project Elovira

**Document ID:** ADR-REC-001  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Primary Architectural Recommendation: Enterprise Modular Monolith

### Decision
Project Elovira will be engineered strictly as an **Enterprise Modular Monolith**. Microservices are rejected for the initial phases of the platform.

### Technical Justification
1. **Clinical Transactional Integrity:** Healthcare workflows (such as admitting a patient, allocating a surgical bed, reserving cross-matched blood units, and generating unbilled charges) require strict ACID transactional guarantees across PostgreSQL table boundaries. Microservices introduce distributed transactions (Sagas, 2-phase commit), network latency, eventual consistency anomalies, and extreme operational overhead that are unjustified for the current platform scale.
2. **Simplified Operational Surface:** A modular monolith deploys as a single cohesive unit while maintaining strict logical boundaries inside the codebase. This drastically reduces DevOps complexity, continuous delivery overhead, and cloud hosting costs.
3. **Extraction Readiness:** By strictly enforcing dependency inversion, domain events, and forbidding direct cross-module SQL joins, any individual domain module (such as Laboratory or Pharmacy) can be extracted into an independent microservice in the future if required by extreme scaling needs.

---

## 2. Monorepo Organization & Workspace Boundaries

### Decision
Adopt a modern, high-performance monorepo utilizing **pnpm workspaces**:

```
elovira/
├── apps/
│   ├── web/                    # React 19 Frontend Client (react-router-dom + Tailwind v4)
│   └── api/                    # NestJS Enterprise Modular Monolith Backend
├── packages/
│   ├── contracts/              # Shared Zod validation schemas & API DTOs
│   ├── shared-types/           # Shared domain entities, enums, and types
│   ├── ui/                     # Shared Radix UI primitives & ECharts visualization suite
│   ├── config-eslint/          # Unified enterprise linting rules
│   └── config-typescript/      # Shared strict tsconfig bases
└── infrastructure/             # Docker Compose, PostgreSQL RLS, and migration scripts
```

---

## 3. Core Architectural Principles for Elovira

1. **Domain-Driven Design (DDD) Bounded Contexts:** Each business module owns its domain entities, business rules, repositories, and presentation controllers.
2. **Zero-Trust Default-Deny:** All API endpoints fail closed (401 Unauthorized) unless explicitly decorated with `@Public()`.
3. **Database-Enforced Multi-Tenancy:** Multi-tenancy is enforced at the database engine level via PostgreSQL Row-Level Security (RLS) using thread-local session variables (`app.current_tenant_id`). Frontend tenant filtering is never relied upon as a security boundary.
4. **Explicit Contract Sharing:** Frontend forms and backend controllers share identical Zod schemas through `@elovira/contracts`, eliminating data serialization bugs at compile time.
