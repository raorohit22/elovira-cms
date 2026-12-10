# Official System Role Definitions & Discrepancy Register

This document defines the 9 official system roles for Elovira, their stable IDs, seeded accounts, target permission scopes, and observed discrepancies between the live database (`elovira_dev`) / code (`database-seeder.service.ts`) and specification.

---

## 1. Role Inventory & Seeded Accounts

| Role ID | Display Name | Landing Route | Seeded Accounts | Target Access Scope |
|---|---|---|---|---|
| `role_superadmin` | `SuperAdmin` | `/` | `admin@elovira.dev` (plus `superadmin@enterprise.com` legacy test acct in DB) | `["*"]` (Unrestricted cross-tenant platform administration) |
| `role_org_admin` | `Admin` | `/` | `orgadmin@elovira.dev` | `users:*`, `teams:*`, `clinic:*`, `settings:*`, `branding:*`, `localization:*`, `backup:*`, `accounting:*`, `notifications:*`, `iam:*`, `metadata:*`, `primitives:*`, `regional:*`, `audit:read` |
| `role_doctor` | `Doctor` | `/doctor-dashboard` | `dr.smith@elovira.dev`, `dr.chen@elovira.dev` | `clinic:doctor-portal:*`, `clinic:patients:*`, `clinic:appointments:*`, `clinic:encounters:*`, `clinic:ehr:read`, `clinic:vitals:*`, `clinic:diagnoses:*`, `clinic:prescriptions:*`, `clinic:lab:read` |
| `role_nurse` | `Nurse` | `/nurse-dashboard` | `nurse.sarah@elovira.dev` | `clinic:vitals:*`, `clinic:patients:*`, `clinic:queue:*`, `clinic:forms:*`, `clinic:documents:*`, `clinic:appointments:read`, `clinic:encounters:read`, `clinic:ehr:read`, `clinic:lab:read` |
| `role_receptionist` | `Receptionist` | `/receptionist-dashboard` | `receptionist@elovira.dev` | `clinic:patients:*`, `clinic:appointments:*`, `clinic:queue:*`, `clinic:invoices:*`, `clinic:packages:*`, `clinic:consents:*`, `clinic:finance:read`, `clinic:tariffs:read` |
| `role_pharmacist` | `Pharmacist` | `/pharmacist-dashboard` | `pharmacist@elovira.dev` | `clinic:pharmacy:*`, `clinic:prescriptions:read`, `clinic:patients:read` |
| `role_lab_tech` | `Lab Technician` | `/clinical/lab-tests` | `labtech@elovira.dev` | `clinic:lab:*`, `clinic:radiology:*`, `clinic:documents:*`, `clinic:patients:read` |
| `role_patient` | `Patient` | `/patient-dashboard` | `patient@elovira.dev` | `clinic:portal:*`, `clinic:telehealth:*`, `clinic:consents:*`, `own:appointments:read`, `own:documents:read`, `own:packages:read` |
| `role_member` | `Member` | `/` | _(none seeded for `@elovira.dev`; `member@enterprise.com` exists in `tenant_acme`)_ | `users:read`, `tenancy:read`, `iam:me:read`, `iam:self:*` |

> **Note on Non-System Roles in DB:** `role_faf0e450191b4a41` (`Guards`, `is_system = false`) exists in `elovira_dev`. Seeding MUST preserve custom non-system roles and custom permission assignments.

---

## 2. Discrepancies Found in Existing DB / Seeder (`elovira_dev` & `database-seeder.service.ts`)

| Role ID | Current Live Count | Discrepancy vs Official Scope | Action & Rationale |
|---|---|---|---|
| `role_org_admin` | 20 perms | Contained legacy `administration:reports:*` grants not in official 14 scopes; also account `orgadmin@elovira.dev` is partitioned in `'system'` tenant alongside clinic demo data. | Restrict seeded grants strictly to the 14 official scopes; decouple cross-tenant privileges from `tenantId === 'system'` onto `isSuperAdmin === true` so Org Admin is always tenant-isolated and cannot elevate to `*` or touch `role_superadmin`. |
| `role_doctor` | 34 perms | Over-granted with `clinic:lab:*` + `clinic:lab:write` (should ONLY have `clinic:lab:read`), `clinic:dashboard:read`, `clinic:finance:read`, `clinic:staff:read`, `clinic:radiology:*`, `clinic:branches:read`, `clinic:packages:read`, `clinic:procedures:read`, `clinic:queue:read`, `clinic:terminology:read`, `metadata:read`, `primitives:read`, `settings:*`, `notifications:*`, plus portal/clinical convenience grants (`clinic:telehealth:*`, `clinic:documents:*`, `clinic:forms:*`, `clinic:consents:*`, `clinic:followup:write`, `clinic:practitioners:read`, `iam:me:read`, `iam:self:*`). | Trim to the 9 official scopes. Route self-service auth/session/notification endpoints via explicit `@SelfService()` decorator instead of silently granting `iam:*`/`settings:*`. **Flagged for product review:** `Doctor` sidebar currently has `/online-consultations` (`clinic:telehealth:read`) which is excluded from Doctor's explicit 9-scope grant. |
| `role_nurse` | 20 perms | Over-granted `clinic:dashboard:read`, `clinic:consents:read`, `clinic:branches:read`, `metadata:read`, `primitives:read`, `notifications:read`, `settings:*`, `iam:me:read`, `iam:self:*`. | Trim to exact 9 official scopes. Update `GET /clinic/dashboard/nurse` and `/clinic/workspace/nursing/*` to require `clinic:vitals:read`/`write` rather than `clinic:dashboard:read`. |
| `role_receptionist` | 20 perms | Over-granted `clinic:dashboard:read`, `clinic:branches:read`, `clinic:practitioners:read`, `clinic:notifications:write`, `metadata:read`, `primitives:read`, `notifications:read`, `settings:*`, `iam:me:read`, `iam:self:*`, plus redundant `clinic:invoices:read`. | Trim to exact 8 official scopes. Update `GET /clinic/dashboard/receptionist` to require `clinic:appointments:read`. **Flagged for review:** `Receptionist` creating appointments may need read access to practitioner directory (`clinic:practitioners:read`). |
| `role_pharmacist` | 10 perms | Over-granted `clinic:dashboard:read`, `clinic:branches:read`, `notifications:read`, `settings:*`, `iam:me:read`, `iam:self:*`. | Trim to exact 3 official scopes (`clinic:pharmacy:*`, `clinic:prescriptions:read`, `clinic:patients:read`). Update `GET /clinic/dashboard/pharmacist` to require `clinic:pharmacy:read`. |
| `role_lab_tech` | 9 perms | Over-granted `clinic:dashboard:read`, `clinic:branches:read`, `notifications:read`, `iam:me:read`, `iam:self:*`. | Trim to exact 4 official scopes (`clinic:lab:*`, `clinic:radiology:*`, `clinic:documents:*`, `clinic:patients:read`). |
| `role_patient` | 9 perms | Seeded `clinic:appointments:read`, `clinic:documents:read`, `clinic:packages:read` instead of `own:appointments:read`, `own:documents:read`, `own:packages:read`; also had `iam:me:read`, `iam:self:*`, `notifications:read`. | Trim strictly to official 6 scopes (`clinic:portal:*`, `clinic:telehealth:*`, `clinic:consents:*`, `own:appointments:read`, `own:documents:read`, `own:packages:read`). Enforce backend ownership on `own:*` endpoints, fix `POST /clinic/teleconsultations/prescriptions` privilege escalation, and add `/clinic/patient-portal/invoices/:id/pay` under `clinic:portal:write`. |
| `role_member` | 4 perms | Matches official 4 scopes (`users:read`, `tenancy:read`, `iam:me:read`, `iam:self:*`). | Preserve exact grants; restrict `tenancy:read` responses in `TenancyController` to the user's authorized tenant memberships rather than listing all platform tenants. |
| `role_superadmin` | 1 perm (`*`) | Matches `["*"]`. | Preserve exact grant and explicit cross-tenant bypass checks (`isSuperAdmin === true`). |

---

## 3. Idempotent Synchronization Strategy

- System role synchronization MUST update system role metadata (`roles` rows with `id IN (<official 9 ids>)` using `ON CONFLICT (id) DO UPDATE`) and reconcile `role_permissions` ONLY for those 9 system roles when out of sync, **without**:
  - Deleting or altering custom tenant roles (`is_system = false`, e.g. `role_faf0e450191b4a41`)
  - Deleting or resetting existing user records or credentials
  - Resetting the database
