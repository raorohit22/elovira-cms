# Frontend Routing & Page Inventory (`react-preclinic`)

**Document ID:** AUD-FE-002  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Routing Engine Analysis

In `react-preclinic`, routing is currently powered by `@tanstack/react-router` (v1.170.41) using file-system routing under `src/routes/` and compiled into `src/routeTree.gen.ts` (5,262 lines).

### Migration Requirement
Per user instruction:
> **"Routing: @tanstack/react-router will not be used, instead use react router dom."**

Elovira will replace `@tanstack/react-router` with `react-router-dom` (v7 / v6 Data Router API) using `createBrowserRouter` or modular route configuration trees grouped by business domain with code-splitting (`React.lazy`).

---

## 2. Comprehensive Page & Persona Inventory

The reference project organizes healthcare administration into distinct persona workflows and functional modules:

### A. Core Executive & Administrative Dashboards
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `/admin/dashboard` | Main operational hospital dashboard | `StatSummaryCard`, `AppointmentStatsChart`, `PopularDoctorsGrid`, `UpcomingAppointmentsWidget`, `TopDepartmentsChart` | **Mock:** Static state, mock arrays for appointments and revenue. |
| `/doctor-dashboard` | `/doctor/dashboard` | Physician clinical command center | `DoctorMetrics`, `PatientQueueWidget`, `RecentConsultationsTable` | **Mock:** Hardcoded appointment cards, non-functional action triggers. |
| `/nurse-dashboard` | `/nurse/dashboard` | Inpatient ward & triage status | `NurseShiftSummary`, `VitalsAlertCard`, `BedOccupancyWidget` | **Mock:** Static telemetry metrics. |
| `/pharmacist-dashboard` | `/pharmacy/dashboard` | Medication inventory & dispense queues | `StockAlertWidget`, `ExpiringMedicinesTable`, `PrescriptionQueue` | **Mock:** Hardcoded batch and expiry dates. |
| `/patient-dashboard` | `/portal/dashboard` | Patient engagement portal | `UpcomingAppointmentsCard`, `PrescriptionHistoryWidget`, `BillingSummary` | **Mock:** Static patient demographics and balances. |

### B. Patient Management & Directory Workflows
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/patients` | `/patients` | Master patient index (MPI) search & roster | `DataTable`, `PatientAvatar`, `StatusBadge`, `FilterDrawer` | **Mock:** Static list of 20 patients; no server-side pagination. |
| `/patient-details/$id` | `/patients/:id` | Unified 360-degree patient chart | `Tabs` (Demographics, Encounters, Vitals, Invoices, Timeline) | **Mock:** Unbound UI; static medical history cards. |
| `/add-patient` | `/patients/new` | Multi-step patient registration wizard | Input fields, Select, FileUpload, Address form | **Mock:** Form submit logs to console or sets local state; no validation schema. |

### C. Clinical Operations & Consultations
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/appointments` | `/appointments` | Master appointment schedule & queue | `FullCalendar`, `ListViewToggle`, `DoctorSelectDropdown` | **Interactive Prototype:** Renders FullCalendar events from static array. |
| `/doctors-appointments` | `/doctor/appointments` | Doctor-specific consultation roster | `AppointmentTable`, `ActionMenu` (Complete, Cancel, No-Show) | **Mock:** Non-persistent status toggles. |
| `/nurse-queue-live` | `/clinical/queue` | Live OPD/IPD queue triage board | `DragAndDrop` queue columns (`@dnd-kit/core`), `TokenBadge` | **Interactive UI:** Supports drag-and-drop between columns in local state. |
| `/patient-vitals-dashboard`| `/patients/:id/vitals` | Longitudinal physiological tracking | `LineChart` (Systolic/Diastolic, Pulse, SpO2, Temp), `VitalsTable` | **Interactive UI:** ECharts line graphs rendering static vitals timeline. |

### D. Pharmacy & Inventory Management
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/pharmacist-medicines` | `/pharmacy/medicines` | Formulary item catalog & stock levels | `DataTable`, `StockLevelBar`, `CategoryFilter` | **Mock:** Static list of medications. |
| `/pharmacist-stock-management` | `/pharmacy/stock` | Batch tracking, FEFO management | `BatchTable`, `ExpiryPill`, `TransferModal` | **Mock:** Static lot numbers and expiry dates. |
| `/pharmacist-purchase-orders` | `/pharmacy/orders` | Supplier purchase indent and orders | `PoRosterTable`, `StatusDropdown`, `CreatePoModal` | **Mock:** Non-functional modal triggers. |

### E. Financial, Billing & Invoicing
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/invoices` | `/billing/invoices` | Billing directory & receivables roster | `DataTable`, `PaymentStatusBadge`, `DateRangePicker` | **Mock:** Static invoices list. |
| `/invoices-details` | `/billing/invoices/:id`| Comprehensive invoice voucher | `PrintView`, `InvoiceSummaryTable`, `TaxBreakdownCard` | **Mock:** Hardcoded line items, taxes, and totals. |
| `/add-invoice` | `/billing/invoices/new`| Point of sale / bill generation form | Dynamic line item repeater, tariff selector, discount calculator | **Interactive UI:** Line item additions calculate totals in local state. |

### F. Administration, IAM & Configuration
| Path in Reference | Elovira Target Route | Business Purpose | UI Components Used | Interactivity / Mock Status |
| :--- | :--- | :--- | :--- | :--- |
| `/permissions` | `/admin/permissions` | Granular RBAC matrix configuration | `CheckboxMatrix`, `RoleSelect`, `SaveButton` | **Mock:** Static permissions checklist. |
| `/organization-settings` | `/admin/organization`| Multi-tenant organization profile | Form inputs (Tax ID, Logo Upload, Address, Currencies) | **Mock:** Unbound settings form. |
| `/database-backup-settings`| `/admin/backups` | Scheduled automated database dumps | Backup history table, Trigger manual snapshot button | **Mock:** Visual mockup. |

---

## 3. Route Migration Strategy (`react-router-dom`)

The new Elovira router architecture will be built under `apps/web/src/app/router/`:

```typescript
// Proposed Elovira Router Blueprint (react-router-dom v7/v6)
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthGuard } from '@/app/guards/AuthGuard';
import { RoleGuard } from '@/app/guards/RoleGuard';

export const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboardPage /> },
      {
        path: 'patients',
        children: [
          { index: true, element: <PatientListPage /> },
          { path: 'new', element: <PatientRegistrationWizard /> },
          { path: ':patientId', element: <PatientDetailsPage /> },
          { path: ':patientId/vitals', element: <PatientVitalsPage /> },
        ],
      },
      {
        path: 'appointments',
        children: [
          { index: true, element: <AppointmentCalendarPage /> },
          { path: 'queue', element: <LiveQueueBoardPage /> },
        ],
      },
      {
        path: 'billing',
        children: [
          { index: true, element: <InvoiceListPage /> },
          { path: 'new', element: <CreateInvoicePage /> },
          { path: ':invoiceId', element: <InvoiceDetailsPage /> },
        ],
      },
      {
        path: 'pharmacy',
        children: [
          { path: 'dashboard', element: <PharmacyDashboardPage /> },
          { path: 'medicines', element: <MedicineInventoryPage /> },
        ],
      },
      {
        path: 'admin',
        element: <RoleGuard allowedRoles={['SuperAdmin', 'Admin']} />,
        children: [
          { path: 'organization', element: <OrganizationSettingsPage /> },
          { path: 'permissions', element: <PermissionsMatrixPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
```

### Architectural Benefits:
1. **Zero Generator Clutter:** Eliminates the fragile 5,262-line `routeTree.gen.ts` file that required constant build-time code generation.
2. **Standard Route Guards:** Unifies authentication, active tenant identification, and role validation at clean layout boundaries.
3. **Data Pre-fetching & Suspense:** Integrates seamlessly with React 19 `<Suspense>` and TanStack Query `queryClient.prefetchQuery`.
