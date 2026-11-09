# Security Policy & Vulnerability Reporting

## 1. Healthcare Security Commitment

Project Elovira processes sensitive electronic health records (EHR) and personally identifiable information (PII). We enforce:

- Zero-Trust Default-Deny endpoint protection (`DefaultDenyAuthGuard`).
- Mandatory database Row-Level Security (`RLS`) to prevent cross-tenant data leakage.
- Cryptographic SHA-256 audit chaining on all clinical mutations.
- Strict compliance with India's Digital Personal Data Protection (DPDP) Act.

---

## 2. Reporting a Vulnerability

If you discover a security vulnerability within Elovira, do not disclose it publicly or open a public GitHub issue.

Please send an encrypted vulnerability disclosure report to:
`security@elovira.health`

Include:

1. Subsystem or module affected.
2. Step-by-step reproduction instructions or Proof of Concept (PoC).
3. Assessment of impact (e.g. data leakage, privilege escalation).
