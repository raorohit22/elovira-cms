# Implementation Plan: Shared Packages Foundation (Phase 2 & Phase 3)

**Document ID:** IMP-2026-11-09-002  
**Target Packages:** `packages/shared-types`, `packages/contracts`, `packages/ui`, `packages/config-eslint`, `packages/config-typescript`  
**Status:** In Execution  
**Author:** Elovira Architecture Group  
**Date:** 2026-11-09

---

## 1. Objective

Establish the foundational shared packages in the Elovira monorepo to power both the backend NestJS CMS API (`apps/api`) and the frontend React 19 CMS web client (`apps/web`):

1. **`@elovira/shared-types`**: Canonical domain types, interfaces, enums, and utility types for the 28 Clinic Management System modules.
2. **`@elovira/contracts`**: End-to-end type-safe Zod validation schemas and DTO contracts for authentication, patient intake, appointment scheduling, clinical encounters, vitals, electronic prescriptions, and clinic billing.
3. **`@elovira/ui`**: Accessible UI primitives (Radix UI) and the comprehensive Apache ECharts data visualization suite ported from `react-preclinic/src/components/charts/`, along with Tailwind CSS v4 design tokens and `charts.css`.
4. **`@elovira/config-eslint` & `@elovira/config-typescript`**: Shared tooling configurations for monorepo-wide code consistency.

---

## 2. Architecture & Dependency Flow

```
                         apps/web (React 19)          apps/api (NestJS CMS)
                                  │                             │
                                  ├──────────────┬──────────────┤
                                  ▼              ▼              ▼
                            @elovira/ui  @elovira/contracts  @elovira/shared-types
                           (Radix/Charts)  (Zod Schemas)     (Domain Types)
```

---

## 3. Package Deliverables

### A. `@elovira/shared-types`

- Enums: `AppointmentStatus`, `EncounterStatus`, `EncounterType`, `DocStatus`, `SystemRole`, `Gender`, `BloodGroup`, `PaymentStatus`, `QueueStatus`.
- Entities:
  - Patient & Contact (`CanonicalPatient`, `PatientSummary`, `EmergencyContact`)
  - Practitioner & Schedule (`CanonicalPractitioner`, `PractitionerSchedule`)
  - Appointment & Queue (`CanonicalAppointment`, `CanonicalQueueEntry`)
  - Clinical Encounter & Vitals (`CanonicalEncounter`, `CanonicalVitals`, `SoapNote`)
  - Diagnosis & Prescription (`CanonicalDiagnosis`, `CanonicalPrescription`, `PrescriptionItem`)
  - Lab & Pharmacy (`LabTestDefinition`, `LabOrderRecord`, `PharmacyItem`, `PharmacyBatch`)
  - Billing & Invoicing (`CanonicalInvoice`, `CanonicalInvoiceItem`, `ClinicTariff`)
  - Tenancy & Organizations (`TenantRecord`, `BranchRecord`)

### B. `@elovira/contracts`

- Zod Schemas & Inferred Types:
  - `LoginSchema` & `RefreshTokenSchema`
  - `CreatePatientSchema` & `UpdatePatientSchema`
  - `BookAppointmentSchema` & `RescheduleAppointmentSchema`
  - `CreateQueueEntrySchema` & `UpdateQueueStatusSchema`
  - `StartEncounterSchema` & `FinishEncounterSchema`
  - `RecordVitalsSchema`
  - `CreatePrescriptionSchema`
  - `CreateInvoiceSchema` & `RecordPaymentSchema`
  - Standard API Response Envelopes (`ApiResponse<T>`, `PaginatedResponse<T>`)

### C. `@elovira/ui`

- Core UI Primitives:
  - `Button` (`button.tsx`)
  - `Badge` (`badge.tsx`)
  - `Input` (`input.tsx`)
  - `Table` (`table.tsx`)
  - `Dialog` / `Modal` (`dialog.tsx`)
  - `DropdownMenu` (`dropdown-menu.tsx`)
  - `Tabs` (`tabs.tsx`)
- Enterprise Apache ECharts Library (Ported directly from `react-preclinic/src/components/charts/`):
  - `AreaChart`, `BarChart`, `LineChart`, `DonutChart`, `PercentageBarChart`, `FunnelChart`, `HeatmapChart`, `CalendarHeatmapChart`, `SankeyChart`, `ScatterChart`, `NumberCard`
  - `ChartCard`, `ChartContainer`, `ChartLegend`, `ChartScale`, `ChartTooltip`
  - Core hooks: `useChart`, `useAxisChart`, `useAxisChartTooltip`, `usePlotKeyboard`, `useTooltipDismiss`
  - Theme token hooks: `useChartTokens`, `resolveCssVariables`, `DEFAULT_PALETTE`
  - Styling: `charts.css`
- Layout utilities: `cn()` helper (`clsx` + `tailwind-merge`).

---

## 4. Acceptance Criteria

- All shared packages have their own `package.json`, `tsconfig.json`, and typed `src/index.ts` entrypoint.
- Monorepo root `tsconfig.base.json` aliases resolve cleanly to package source files.
- Zero cyclic dependencies.
- Changes committed to `feat/packages-foundation`.
