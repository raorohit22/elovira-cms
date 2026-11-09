# Backend Reference Architecture Overview (`backend` / `enterprise-core-platform`)

**Document ID:** AUD-BE-001  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

The backend reference repository (`enterprise-core-platform`) is an enterprise-grade NestJS backend implementing a high-performance Modular Monolith architecture. It synthesizes architectural patterns from Frappe Framework / ERPNext and Fleetbase, featuring:
- **37 Enterprise Core Universal Modules** (`src/modules/*`) covering IAM, tenancy, cryptographic audit chaining, events, outbox orchestration, and spatial primitives.
- **Enterprise Clinic Management System (CMS - 28 Modules)** (`src/apps/clinic/*`) covering primary care, queue management, encounters, vitals, prescriptions, and billing.
- **Enterprise Hospital Information System (HIS - 57 Modules)** (`src/apps/his/*`) covering inpatient wards, operating suites, blood banking, RIS/PACS, pharmacy batch tracking, TPA insurance adjudication, and ABDM/FHIR R4 interoperability.

---

## 2. Global Defense-in-Depth Pipeline

The application request-response lifecycle is orchestrated in `src/app.module.ts` and `src/main.ts` through a 6-stage security pipeline:

```
                          INCOMING HTTP REQUEST
                                    │
                                    ▼
       1. RequestContextMiddleware (AsyncLocalStorage Thread-Local)
          - Assigns requestId (UUIDv4) and correlationId
          - Extracts 'x-tenant-id' and binds tenant execution scope
                                    │
                                    ▼
       2. TokenAuthMiddleware (Cryptographic Session Extraction)
          - Parses Authorization Bearer JWT
          - Validates cryptographic signature and session revocation
                                    │
                                    ▼
       3. ThrottlerGuard (Multi-Tiered Rate Limiter)
          - Protects against brute-force / DoS attacks
                                    │
                                    ▼
       4. DefaultDenyAuthGuard (Zero-Trust Security Engine)
          - ADR-001 Zero-Trust: All routes fail closed (401 Unauthorized)
          - Only routes decorated with explicit @Public() are bypassed
                                    │
                                    ▼
       5. RbacGuard (Tenant-Scoped Permission Evaluator)
          - Evaluates @RequirePermissions('resource:action')
          - Enforces Wildcards (*), PermLevels (0-9), and contextual matching
                                    │
                                    ▼
       6. TransformResponseInterceptor & GlobalExceptionFilter
          - Standardizes JSON payload envelopes
          - Masks internal database error stacks into RFC 7807 problem details
```

---

## 3. Technology Stack & Infrastructure Layer

| Infrastructure Layer | Technology | Configuration in Reference | Architectural Purpose |
| :--- | :--- | :--- | :--- |
| **Framework Engine** | NestJS | `10.3.8` / `10.4.22` | Modular DI container, interceptors, and decorators |
| **Language Runtime** | Node.js / TypeScript | `Node 22` / `TS 5.4.5` | Modern asynchronous runtime |
| **Relational Database** | PostgreSQL 17/18 | `pg` (`^8.23.1`) | ACID relational persistence with Native Row-Level Security (RLS) |
| **Connection Pooling** | PgBouncer / Dual-Pool | Primary + Read Replica | Intelligent routing of SELECT queries to read replicas; write failover |
| **In-Memory Cache & Bus**| Redis 7 | `ioredis` (`^5.4.1`) | Distributed caching, pub/sub domain events, presence leases, rate limiting |
| **Queue / Background Jobs**| BullMQ / Redis | Custom job worker patterns | Asynchronous report generation, webhook dispatch, SMS/Email delivery |
| **Security & Cryptography**| Helmet, Bcrypt, WebCrypto | `helmet` (`7.1.0`), `bcryptjs` | Security HTTP headers, salted password hashing, SHA-256 HMAC signatures |

---

## 4. Execution Trace: Request to Persistence

To verify architectural compliance, we traced a concrete request through the system:

```
[HTTP Request] POST /api/v1/his/patients (Payload: { name, dob, gender, phone })
      │
      ▼
[RequestContextMiddleware]
      ├─ Allocates AsyncLocalStorage store: { requestId: 'req_81f2...', tenantId: 'tenant_apollo' }
      │
      ▼
[DefaultDenyAuthGuard & RbacGuard]
      ├─ Verifies JWT Claims -> User 'usr_dr_sharma'
      ├─ Evaluates @RequirePermissions('patients:create') -> PASSED
      │
      ▼
[PatientRegistrationController]
      ├─ Validates DTO via ValidationPipe (class-validator / class-transformer)
      │
      ▼
[PatientRegistrationService]
      ├─ Generates sequential MRN via NumberingModule
      ├─ Checks deduplication rules via MpiDeduplicationModule
      │
      ▼
[HisRepository / DatabaseService]
      ├─ Enforces PostgreSQL session RLS: set_config('app.current_tenant_id', 'tenant_apollo', true)
      ├─ Executes parameterized INSERT: INSERT INTO his_patients (...) VALUES ($1, $2, ...)
      │
      ▼
[PostgreSQL 17 Database]
      ├─ Validates unique MRN constraint and tenant foreign key
      │
      ▼
[TransformResponseInterceptor]
      └─ Formats JSON envelope: { success: true, data: { id, mrn, name }, timestamp: 1731135200 }
```

---

## 5. Architectural Quality Assessment

### Strengths
1. **Production-Ready Multi-Tenancy:** Hardened thread-local isolation using Node's native `AsyncLocalStorage` prevents accidental cross-tenant data leakage across nested service calls.
2. **Zero-Trust Security Baseline:** Implementing `DefaultDenyAuthGuard` globally guarantees that new endpoints cannot accidentally be exposed without authentication.
3. **Dual-Pool Database Scalability:** Intelligent query inspection transparently offloads `SELECT` queries to Read Replicas while safeguarding transactional writes on the Primary pool.

### Architectural Risks to Address in Elovira
1. **God-Repository Anti-Pattern:** `HisRepository` concentrates **7,927 lines** and 57 distinct clinical domains into a single class. In Elovira, this will be decomposed into domain-specific repositories (`PatientRepository`, `WardRepository`, `PharmacyRepository`).
2. **In-Memory Fallbacks:** Several services fallback to in-memory maps (`HisMemoryStore`, `ClinicMemoryStore`) when the database pool is uninitialized. In a production enterprise deployment, the system must fail-fast and return structured 503 Service Unavailable errors.
