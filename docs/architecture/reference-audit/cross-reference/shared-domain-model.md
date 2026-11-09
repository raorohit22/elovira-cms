# Shared Domain Model & Canonical Schema Alignment

**Document ID:** AUD-XR-003  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

A primary source of software friction in enterprise platforms is data model divergence between the frontend UI models and backend database schemas. 

This document establishes the canonical shared domain types, enum definitions, and schema normalization rules that bridge the `react-preclinic` UI and `backend` PostgreSQL persistence layers into a unified TypeScript contract package: `packages/shared-types`.

---

## 2. Canonical Enum Definitions

### A. Appointment Status (`AppointmentStatus`)
```typescript
export enum AppointmentStatus {
  REQUESTED = 'REQUESTED',
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  CHECKED_IN = 'CHECKED_IN',
  IN_CONSULTATION = 'IN_CONSULTATION',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}
```

### B. Clinical Encounter Type & Status (`EncounterType`, `EncounterStatus`)
```typescript
export enum EncounterType {
  AMBULATORY = 'AMBULATORY',       // Standard Outpatient (OPD)
  EMERGENCY = 'EMERGENCY',         // Emergency Room (ER)
  INPATIENT = 'INPATIENT',         // Inpatient Ward (IPD)
  TELECONSULTATION = 'TELEHEALTH', // Remote Video / Telehealth
  HOME_VISIT = 'HOME_VISIT',
}

export enum EncounterStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED',
}
```

### C. Financial Document Status (`DocStatus` - Frappe / ERPNext Standard)
```typescript
export enum DocStatus {
  DRAFT = 0,      // Uncommitted editable draft
  SUBMITTED = 1,  // Committed, frozen, ledger posted
  CANCELLED = 2,  // Voided / reversed
}
```

### D. User & Hospital Staff Roles (`SystemRole`)
```typescript
export enum SystemRole {
  SUPER_ADMIN = 'SuperAdmin',
  ORG_ADMIN = 'Admin',
  PHYSICIAN = 'Physician',
  SURGEON = 'Surgeon',
  NURSE = 'Nurse',
  PHARMACIST = 'Pharmacist',
  LAB_TECHNICIAN = 'LabTechnician',
  BILLING_CLERK = 'BillingClerk',
  RECEPTIONIST = 'Receptionist',
  PATIENT = 'Patient',
}
```

---

## 3. Canonical Domain Entities (`packages/shared-types`)

### A. Canonical Patient Summary
```typescript
export interface CanonicalPatient {
  id: string;                     // UUIDv4
  tenantId: string;               // UUIDv4
  mrn: string;                    // Formatted Medical Record Number (e.g. MRN-2026-00481)
  firstName: string;
  lastName: string;
  fullName: string;
  dob: string;                    // ISO 8601 Date: YYYY-MM-DD
  age?: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  phone: string;
  email?: string;
  nationalId?: string;
  abhaId?: string;                // ABDM 14-digit Ayushman Bharat Health Account
  address?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  isActive: boolean;
  createdAt: string;              // ISO 8601 UTC timestamp
  updatedAt: string;
}
```

### B. Canonical Clinical Vitals
```typescript
export interface CanonicalVitals {
  id: string;
  tenantId: string;
  patientId: string;
  encounterId?: string;
  recordedAt: string;             // ISO 8601 UTC timestamp
  recordedByUserId: string;
  temperatureCelsius?: number;
  systolicBpMmHg?: number;
  diastolicBpMmHg?: number;
  heartRateBpm?: number;
  respiratoryRateBpm?: number;
  spo2Percent?: number;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
}
```

### C. Canonical Invoice Voucher
```typescript
export interface CanonicalInvoiceItem {
  id: string;
  itemType: 'CONSULTATION' | 'PROCEDURE' | 'MEDICATION' | 'LAB_TEST' | 'ROOM_RENT' | 'OTHER';
  itemId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface CanonicalInvoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;          // Atomic sequence (e.g. INV-2026-10492)
  patientId: string;
  encounterId?: string;
  docStatus: DocStatus;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  balanceAmount: number;
  currency: string;               // ISO 4217 (e.g. INR, USD)
  paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  items: CanonicalInvoiceItem[];
  createdAt: string;
}
```

---

## 4. Normalization Rules & Casing Conventions

1. **Database Layer (PostgreSQL):** Strict `snake_case` column and table naming (`first_name`, `dob`, `tenant_id`, `cln_patients`).
2. **API & Application Layer (TypeScript):** Strict `camelCase` property naming (`firstName`, `dob`, `tenantId`).
3. **Automatic Serialization:** Handled transparently by NestJS interceptors and repository base mappers, guaranteeing that developers work with clean, idiomatic TypeScript objects on both frontend and backend.
