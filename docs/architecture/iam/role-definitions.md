# System Roles & Dynamic Enterprise Role Lifecycle

Elovira preserves 9 stable system role definitions (`apps/api/src/modules/iam/constants/system-roles.ts`) while allowing Organization Administrators to dynamically create, clone, configure inheritance DAGs, set custom landing routes, toggle active status, and scope assignments per branch/department without code modifications.

---

## 1. Official System Roles & Seeded Accounts

| Role ID | Display Name | Default Landing Route | Seeded Accounts | Baseline Scope |
|---|---|---|---|---|
| `role_superadmin` | `SuperAdmin` | `/` | `admin@elovira.dev` | `["*"]` (Unrestricted platform governance & tenancy administration) |
| `role_org_admin` | `Admin` | `/` | `orgadmin@elovira.dev` | `users:*`, `teams:*`, `clinic:*`, `settings:*`, `branding:*`, `localization:*`, `backup:*`, `accounting:*`, `notifications:*`, `iam:*`, `metadata:*`, `primitives:*`, `regional:*`, `audit:read` |
| `role_doctor` | `Doctor` | `/doctor-dashboard` | `dr.smith@elovira.dev`, `dr.chen@elovira.dev` | `clinic:doctor-portal:*`, `clinic:patients:*`, `clinic:appointments:*`, `clinic:encounters:*`, `clinic:ehr:read`, `clinic:vitals:*`, `clinic:diagnoses:*`, `clinic:prescriptions:*`, `clinic:lab:read` |
| `role_nurse` | `Nurse` | `/nurse-dashboard` | `nurse.sarah@elovira.dev` | `clinic:vitals:*`, `clinic:patients:*`, `clinic:queue:*`, `clinic:forms:*`, `clinic:documents:*`, `clinic:appointments:read`, `clinic:encounters:read`, `clinic:ehr:read`, `clinic:lab:read` |
| `role_receptionist` | `Receptionist` | `/receptionist-dashboard` | `receptionist@elovira.dev` | `clinic:patients:*`, `clinic:appointments:*`, `clinic:queue:*`, `clinic:invoices:*`, `clinic:packages:*`, `clinic:consents:*`, `clinic:finance:read`, `clinic:tariffs:read` |
| `role_pharmacist` | `Pharmacist` | `/pharmacist-dashboard` | `pharmacist@elovira.dev` | `clinic:pharmacy:*`, `clinic:prescriptions:read`, `clinic:patients:read` |
| `role_lab_tech` | `Lab Technician` | `/clinical/lab-tests` | `labtech@elovira.dev` | `clinic:lab:*`, `clinic:radiology:*`, `clinic:documents:*`, `clinic:patients:read` |
| `role_patient` | `Patient` | `/` | `patient@elovira.dev` | `clinic:portal:*`, `clinic:telehealth:*`, `clinic:consents:*`, `own:appointments:read`, `own:documents:read`, `own:packages:read` |
| `role_member` | `Member` | `/` | _(none seeded)_ | `users:read`, `tenancy:read`, `iam:me:read`, `iam:self:*` |

---

## 2. Dynamic Custom Roles & Lifecycle Controls (`DynamicRoleService`)

- **Create & Clone (`POST /iam/roles`, `POST /iam/roles/:id/clone`):** Organization Admins can clone any non-SuperAdmin role (optionally copying inheritance edges), set a custom `landing_route` and `description`, and assign fine-grained canonical (`domain.resource.action`) or legacy (`domain:resource:action`) permissions with per-permission `DataScope`.
- **DAG Inheritance (`PUT /iam/roles/:id/inheritance`):** Supports `ALL` and `SELECTED` parent inheritance modes with cycle rejection (`wouldInheritanceCreateCycle`) and privilege-escalation stripping (`*`, `tenancy:*`, `platform.*`).
- **System Protection & Deactivation (`PATCH /iam/roles/:id/status`):** Built-in system roles cannot be deleted or deactivated; custom roles can be deactivated safely (`is_active = false`), immediately excluding them from `AuthorizationEngineService.resolveEffectiveProfile`.

---

## 3. Idempotent Non-Destructive Seeding (`DatabaseSeederService`)

- Synchronizes official system role names/descriptions idempotently (`ON CONFLICT (id) DO UPDATE`) and adds missing baseline grants (`ON CONFLICT DO NOTHING`) without overwriting admin permission customizations, multi-role assignments, or custom roles unless `SEED_RECONCILE_STRICT=true` is explicitly enabled.
- Syncs `CANONICAL_PERMISSION_CATALOG` into `iam_permissions` and ensures baseline `iam_user_role_assignments` rows exist idempotently.
