# Healthcare Security, Compliance & Data Protection Standards

**Document ID:** ADR-REC-003  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Regulatory Context & Compliance Mandates

As an enterprise healthcare platform handling Electronic Health Records (EHR) and clinical operations, Elovira must be designed from the ground up to comply with:
1. **India Digital Personal Data Protection Act (DPDP Act 2023):** Standards for processing Sensitive Personal Data (SPDI), explicit purpose limitation, notice and consent mechanisms, and data principal rights (access, correction, erasure).
2. **Ayushman Bharat Digital Mission (ABDM) Standards:** End-to-end encryption of health data in transit using ECDH key exchange and AES-GCM 256-bit encryption.
3. **OWASP Top 10 & ASVS Level 2:** Proactive prevention of Injection, Broken Authentication, Broken Access Control, Security Misconfiguration, and Cryptographic Failures.
4. **NABH (National Accreditation Board for Hospitals) Clinical Standards:** Unalterable clinical audit trails, prescription legibility, and emergency break-glass accountability.

---

## 2. Core Security Controls Specification

```
┌────────────────────────────────────────────────────────────────────────┐
│                   ELOVIRA SECURITY CONTROLS ENGINE                     │
├─────────────────────────┬─────────────────────────┬────────────────────┤
│   IDENTITY & ACCESS     │   DATA AT REST & TRANSIT│   AUDIT & COMPLIANCE
│  - Default-Deny Guard   │  - TLS 1.3 Strict       │  - SHA-256 Hash Chain
│  - MFA on Admin/Doctor  │  - AES-256-GCM DB Crypt │  - Break-Glass Log 
│  - 15-min Session TTL   │  - PostgreSQL Native RLS│  - Zero PHI in Logs
│  - Revocation via Redis │  - Signed S3 Upload URLs│  - Tamper Detection
└─────────────────────────┴─────────────────────────┴────────────────────┘
```

### A. Authentication & Session Lifecycles
* **Tokens:** Short-lived access tokens (15-minute TTL) paired with single-use refresh token rotation stored in Redis.
* **Instant Revocation:** Password resets, administrative account locks, or suspicious activity triggers immediate invalidation of all active user sessions in Redis.
* **Multi-Factor Authentication (MFA):** Mandatory for all clinical staff (Doctors, Nurses, Pharmacists) and hospital administrators accessing patient records.

### B. Tenant Isolation & Row-Level Security (RLS)
* **Zero Trust in Frontend:** Frontend tenant parameters (`x-tenant-id`) are verified against cryptographically validated JWT session claims.
* **Database Session Scoping:** PostgreSQL RLS policies enforce that no query can access another tenant's data, even if an application SQL query accidentally omits the `tenant_id` WHERE clause.

### C. Sensitive Data Encryption & Sanitization
* **Data in Transit:** Enforce strict HTTPS / TLS 1.3 with HSTS headers.
* **Data at Rest:** Transparent Data Encryption (TDE) on PostgreSQL storage volumes; application-level AES-256-GCM encryption for national IDs, Aadhaar tokens, and private clinical observations.
* **Log Sanitization:** Zero Patient Health Information (PHI), credit card numbers, passwords, or authentication bearer tokens may be written to application logs or console streams. Structured logging must pass through a strict regex redaction filter.

### D. Cryptographic Audit Chaining (`AuditModule`)
* All sensitive mutations (Patient registration, EHR clinical note edits, prescription creation, financial voucher amendment) compute a SHA-256 forward-linked hash chaining:
  $$\text{Hash}_n = \text{SHA256}(\text{Hash}_{n-1} \parallel \text{Timestamp} \parallel \text{ActorID} \parallel \text{PayloadDiff})$$
* Automated background verification runners periodically traverse the chain, raising critical security alerts if any historical record has been altered directly in the database.
