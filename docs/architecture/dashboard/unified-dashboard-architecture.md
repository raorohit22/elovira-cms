# Unified Enterprise Administration Dashboard Architecture & Migration Plan

## 1. Executive Audit Summary

Elovira is an on-premises / vendor-hosted Clinic Management Software (CMS) product. The prior dashboard architecture fragmented telemetry across five separate sidebar links and independent route entrypoints (`/` Admin Overview, `/doctor-dashboard`, `/nurse-dashboard`, `/receptionist-dashboard`, `/pharmacist-dashboard`). As a result, SuperAdmin and Organization Admin accounts saw five stacked dashboard items in the primary sidebar, operational metrics lacked date-range, branch, and department filters, and several functional modules (Laboratory/Diagnostics, HR Attendance & Workforce, Financial Refunds/Arrears, Administration & Security Audit) had no unified executive visibility.

This document establishes the consolidated **Unified Enterprise Administration Dashboard** served from `/`, backed by a single sidebar **Dashboard** entry, deterministic permission-evaluated sections, database-persisted personalization preferences, and real PostgreSQL aggregation queries.

---

## 2. Existing Dashboard -> Widget -> API -> Unified Mapping

| Existing Dashboard | Existing Widgets & Components | Backend API Sources | New Unified Dashboard Section & View |
|---|---|---|---|
| **Admin / Root Overview** (`/`) | `StatSummaryCard` (Doctors, Patients, Appts, Revenue) | `GET /clinic/dashboard/admin` | **Section A: Executive Overview** (`overview`) |
| **Admin / Root Overview** (`/`) | `AppointmentStatsChart` | `GET /clinic/dashboard/admin` | **Section A: Executive Overview** / **Section C: Front Desk** |
| **Admin / Root Overview** (`/`) | `PopularDoctorsGrid`, `DoctorsScheduleWidget`, `LeaveRequestsWidget` | `GET /clinic/dashboard/admin`, `GET /clinic/hrm/leaves` | **Section D: Staff & Workforce Overview** (`workforce`) |
| **Admin / Root Overview** (`/`) | `TopDepartmentsChart` | `GET /clinic/dashboard/admin` | **Section B: Clinical Operations** / **Section J: Reports** |
| **Admin / Root Overview** (`/`) | `UpcomingAppointmentsWidget`, `AllAppointmentsTable` | `GET /clinic/appointments`, `/clinic/dashboard/admin` | **Section C: Appointments & Front Desk** (`front-desk`) |
| **Admin / Root Overview** (`/`) | `IncomeByTreatmentWidget`, `RecentTransactionsWidget` | `GET /clinic/dashboard/admin` | **Section E: Financial Overview** (`financial`) |
| **Admin / Root Overview** (`/`) | `TopPatientsWidget` | `GET /clinic/dashboard/admin` | **Section H: Patient Overview** (`patients`) |
| **Admin / Root Overview** (`/`) | `PlatformSuperAdminBanner` | `/users`, `/roles`, `/iam/audit-logs` | **Section I: Administration & Config** (`admin`) |
| **Doctor Dashboard** (`/doctor-dashboard`) | `DoctorStatCards`, `UpcomingAppointmentCard`, `DoctorAppointmentsChart`, `DoctorMetricCounters`, `DoctorRecentAppointmentsTable`, `DoctorAvailabilityWidget`, `DoctorAppointmentStatsDonut`, `DoctorTopPatientsWidget` | `GET /clinic/doctor-portal/dashboard` | **Section B: Clinical Operations** & **Doctor Workbench** inside `clinical` view + legacy route redirect |
| **Nurse Dashboard** (`/nurse-dashboard`) | `NurseStatCards`, `NurseVitalsTrendChart`, `NurseWardOccupancyChart`, `NurseLiveVitalsTable`, `NurseMedicationScheduleWidget`, `NurseWardActivityChart`, `NurseShiftHandoverWidget` | `GET /clinic/dashboard/nurse` | **Section B: Clinical Operations** (Triage & Vitals widgets inside `clinical` view) + legacy route redirect |
| **Receptionist Dashboard** (`/receptionist-dashboard`) | `ReceptionistStatCards`, `ReceptionistDailyFootfallChart`, `ReceptionistChannelChart`, `ReceptionistTodayAppointmentsTable`, `ReceptionistLiveQueueWidget`, `ReceptionistPaymentCollectionChart`, `ReceptionistAppointmentRequestsWidget` | `GET /clinic/dashboard/receptionist` | **Section C: Appointments & Front Desk** (`front-desk`) & **Section E: Financial Overview** + legacy route redirect |
| **Pharmacist Dashboard** (`/pharmacist-dashboard`) | `PharmacistStatCards`, `PharmacySalesTrendChart`, `StockByCategoryDonut`, `RecentPrescriptionsTable`, `ExpiryAlertsWidget`, `LowStockMedicinesTable`, `TopSellingMedicinesWidget`, `SuppliersOverviewWidget` | `GET /clinic/dashboard/pharmacist` | **Section F: Pharmacy & Inventory Overview** (`pharmacy`) + legacy route redirect |
| *Gap Closed* | Workforce Attendance & Department Headcount Widget | `GET /clinic/dashboard/unified` (`hr_employees`, `hr_departments`, `hr_attendance`) | **Section D: Staff & Workforce Overview** (`workforce`) |
| *Gap Closed* | Laboratory & Radiology Diagnostics Summary Widget | `GET /clinic/dashboard/unified` (`cln_lab_orders`, `his_radiology_orders`) | **Section G: Laboratory & Diagnostics Overview** (`diagnostics`) |
| *Gap Closed* | Patient Demographics & New Registration Trends Widget | `GET /clinic/dashboard/unified` (`cln_patients`, `cln_followups`) | **Section H: Patient Management Overview** (`patients`) |
| *Gap Closed* | Organization Governance, Audit & Alerts Health Widget | `GET /clinic/dashboard/unified` (`users`, `roles`, `iam_authorization_audit_logs`, `notification_delivery_logs`, `cln_branches`) | **Section I: Administration & Configuration** (`admin`) |
| *Gap Closed* | Clinical & Operational Analytics Summary Widget | `GET /clinic/dashboard/unified` (`cln_diagnoses`, `cln_practitioners`, `cln_invoices`) | **Section J: Reports & Analytics** (`reports`) |

---

## 3. Target Architecture & Security Model

### 3.1 Single Main Sidebar Entry
- `CLINICAL_NAVIGATION_SECTIONS` exposes **one** navigation item under `Main`: `{ id: 'dash_overview', title: 'Dashboard', path: '/', icon: LayoutDashboard, accessPolicy: 'authenticated' }`.
- All four standalone role dashboard menu entries (`dash_doctor`, `dash_nurse`, `dash_receptionist`, `dash_pharmacist`) are removed from the sidebar.
- All other functional clinic modules (`Patients`, `Doctors Directory`, `Appointments`, `Queue Management`, `Doctor Practice`, `Nursing Station`, `Lab & Diagnostics`, `Pharmacy`, `Invoices`, `HRM & Staffing`, `Analytics & Reports`, `Administration & IAM`, `Settings`) remain intact.

### 3.2 Ten Permission-Controlled Sections & Secondary Views
Secondary in-dashboard view tabs live inside `/` (`?view=<tabId>`) and appear strictly when the caller satisfies at least one required permission for that domain:

1. `overview` — **Executive & Personalized Overview**: dynamically shows all permitted sections arranged according to user preferences / role defaults.
2. `clinical` — **Clinical Operations**: requires `clinic:dashboard:read` OR `clinic:doctor-portal:read` OR `clinic:encounters:read` OR `clinic:vitals:read`.
3. `front-desk` — **Front Desk & Appointments**: requires `clinic:dashboard:read` OR `clinic:appointments:read` OR `clinic:queue:read`.
4. `workforce` — **Staff & Workforce**: requires `clinic:dashboard:read` OR `clinic:practitioners:read` OR `clinic:staff:read`.
5. `financial` — **Financial Overview**: requires `clinic:dashboard:read` OR `clinic:finance:read` OR `clinic:invoices:read` OR `accounting:read`.
6. `pharmacy` — **Pharmacy & Inventory**: requires `clinic:pharmacy:read`.
7. `diagnostics` — **Laboratory & Diagnostics**: requires `clinic:lab:read` OR `clinic:radiology:read`.
8. `patients` — **Patient Overview**: requires `clinic:dashboard:read` OR `clinic:patients:read`.
9. `admin` — **Administration & Security**: requires `users:read` OR `iam:roles:read` OR `settings:read` OR `audit:read`.
10. `reports` — **Reports & Analytics**: requires `clinic:reports:read`.

### 3.3 Backend Authorization & Tenant/Branch Isolation
- `GET /clinic/dashboard/unified` uses `@SelfService()` authentication + explicit per-section authorization via `matchesPermissionPattern` and `hasAnyPermission` against the caller's effective permissions & `deniedPermissions`.
- Unprivileged callers (`role_member`, `role_patient`) receive an empty `authorizedSections: []` payload and zero clinical/financial rows.
- Explicitly requesting an unauthorized `?branchId=` throws `ForbiddenException` when the user holds scoped `allowedBranches` not matching the target branch.
- Personalization endpoints (`GET/PUT/DELETE /clinic/dashboard/preferences`) persist widget order, visibility, span size, and preferred filters in PostgreSQL (`user_dashboard_preferences` with `FORCE ROW LEVEL SECURITY`). Any widget ID whose section is unauthorized is filtered out both on read and render.

### 3.4 Legacy Route Migration & Multi-Role Convergence
- Legacy routes (`/doctor-dashboard`, `/nurse-dashboard`, `/receptionist-dashboard`, `/pharmacist-dashboard`) retain their permission policies in `route-policies.ts` (unauthorized users still receive `403 Access Denied`), and when authorized redirect seamlessly into the corresponding Unified Dashboard view (`/?view=clinical`, `/?view=front-desk`, `/?view=pharmacy`).
- Role default landing routes point directly into unified views (`/?view=clinical`, `/?view=front-desk`, `/?view=pharmacy`, or `/`). Users holding multiple roles see all authorized tabs and sections inside `/` simultaneously.
