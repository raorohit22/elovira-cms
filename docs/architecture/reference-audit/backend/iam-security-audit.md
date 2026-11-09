# Backend Identity & Access Management (IAM) Audit (`backend`)

**Document ID:** AUD-BE-005  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This audit assesses the Identity and Access Management (IAM) subsystem of the backend reference (`src/modules/iam/*`). The reference implements a zero-trust, multi-tenant security architecture with fine-grained Role-Based Access Control (RBAC), column-level masking (PermLevels 0–9), contextual user-match rules, secure impersonation delegation, and cryptographic API keys.

---

## 2. Core IAM Modules & Component Structure

```
src/modules/iam/
├── iam.module.ts                         # Global NestJS module registration
├── iam.controller.ts                     # Login, token refresh, password resets, logout
├── services/
│   ├── token.service.ts                  # Cryptographic JWT signing & session validation
│   ├── password.service.ts               # Bcrypt password hashing with high salt rounds
│   ├── policy-engine.service.ts          # Granular RBAC & wildcard evaluation
│   ├── api-key.service.ts                # Salted SHA-256 API key hashing & scoping
│   ├── field-permission.service.ts       # PermLevels (0-9) dynamic column-level masking
│   ├── user-permission.service.ts        # Multi-dimensional row-level contextual matching
│   └── impersonation.service.ts          # Short-lived (15-min) privileged session delegation
└── controllers/
    ├── field-permission.controller.ts
    ├── user-permission.controller.ts
    └── impersonation.controller.ts
```

---

## 3. Zero-Trust Default-Deny & Route Protection

The core security philosophy is codified in **ADR-001** and enforced by `DefaultDenyAuthGuard` (`src/common/guards/default-deny-auth.guard.ts`):

1. **Default-Deny Access:** Every endpoint in the platform rejects unauthenticated calls by default, returning `401 Unauthorized`.
2. **Explicit Public Opt-In:** Only routes explicitly decorated with `@Public()` (e.g. `/api/v1/auth/login`, `/health/liveness`) bypass authentication.
3. **Defense-in-Depth RBAC:** Authenticated routes enforce granular permissions using `@RequirePermissions('patients:read')` or `@RequirePermissions('billing:write')`.

### RBAC Permission Evaluation Hierarchy
* **Wildcards (`*`):** A permission assignment of `*` grants unrestricted access across all resources (assigned to `SuperAdmin`).
* **Domain Wildcards (`patients:*`):** Grants all CRUD permissions within a domain boundary (`patients:create`, `patients:read`, `patients:update`, `patients:delete`).
* **Contextual User Match:** Dynamically restricts query results based on assigned clinical departments, territories, or doctor IDs.

---

## 4. Advanced Security Capabilities

### A. Field-Level Permissions (PermLevels 0–9)
Inspired by Frappe Framework standards:
* Columns are assigned a permission level from `0` (Standard) to `9` (Executive / Security Officer).
* A standard nurse or receptionist viewing a patient record can see clinical history and phone numbers (Level 0), but cannot view billing balances, national identity documents, or salary information (Level 5+).
* Enforced during JSON response serialization via `FieldPermissionService.maskFields()`.

### B. Privileged Impersonation Protocol
* Allows authorized system administrators or clinical supervisors to temporarily assume another user's session for troubleshooting or clinical emergency review.
* Strictly capped at **15 minutes TTL**.
* Preserves both the real actor identity (`callerId`) and impersonated identity (`impersonatedUserId`) in cryptographic claims, logging every transaction to the immutable audit chain.

### C. Emergency Break-Glass Override Protocol
* In life-threatening clinical emergencies (e.g. trauma care in the ER), a physician can trigger a "Break-Glass" protocol to access an unassigned patient's EHR records without prior authorization.
* **Audit Enforcement:** The override immediately records an un-cancellable `BreakGlassEventRecord` with mandatory justification, sending real-time alerts to the hospital Chief Medical Officer (CMO) and Compliance Officer.

---

## 5. Security & Cryptographic Assessment

| Security Control | Reference Implementation | Evaluation | Recommendation for Elovira |
| :--- | :--- | :--- | :--- |
| **Password Storage** | `bcryptjs` with configurable work factor (default 12) | **Strong** | Retain Argon2id or Bcrypt with work factor $\ge 12$. |
| **Session Invalidation** | Centralized session store in Redis with instant revocation | **Strong** | Retain. On logout or password change, all refresh tokens are instantly revoked. |
| **API Keys** | Salted and SHA-256 hashed; never stored in plaintext | **Strong** | Retain for machine-to-machine integrations (e.g. laboratory analyzer interfaces). |
| **JWT Secrets** | Configured via environment variable (`JWT_SECRET`) | **Satisfactory** | Enforce minimum 32-character high-entropy secret; fail bootstrap if unset. |

---

## 6. Elovira IAM Architecture Plan

1. Migrate IAM core services into `apps/api/src/core/identity/`.
2. Extract permission enum contracts into `@elovira/contracts` so both frontend route guards and backend controllers share identical permission types.
3. Integrate Multi-Factor Authentication (TOTP / SMS OTP) as a mandatory requirement for administrative and clinical accounts handling patient records.
