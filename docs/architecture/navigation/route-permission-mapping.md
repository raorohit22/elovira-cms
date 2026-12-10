# Route-to-Permission Mapping & Route Inventory (225 Routes)

## 1. Phase 0 Route Authorization Findings

- Total file-system route components under `apps/web/src/routes`: **225**.
- Covered by `PREFIX_PERMISSIONS` (`apps/web/src/config/route-permissions.ts`): **60**.
- Uncovered (Failing Open in `ProtectedRoute` & `Sidebar`): **165** routes — including `doctor`, `nurse`, `patient`, `pharmacist`, and `receptionist` sub-routes, ALL `/hrm/*` routes, ALL `/settings` except 5, `/clinic/services`, `/clinic/specializations`, `/clinic/assets`, `/countries`/`/states`/`/cities`, `/applications/*`, and all theme demo pages!
- `ProtectedRoute.tsx:38` redirects unauthenticated users to `/login` (non-existent URL!), while `ProfileDropdown.tsx:65` redirects to `/login-basic` and `LoginCover` is `/login-cover`.

---

## 2. Centralized Route Policy Classification

All routes resolve through a **Default-Deny Longest-Match Policy Table** (`ROUTE_POLICIES` + explicit public/auth whitelist):

### A. Public Standalone Routes (Unauthenticated Allowed)
- Canonical Auth: `/login-cover`, `/login-basic`, `/register-cover`, `/register-basic`, `/forgot-password-cover`, `/forgot-password-basic`, `/reset-password-cover`, `/reset-password-basic`, `/email-verification-cover`, `/email-verification-basic`, `/two-step-verification-cover`, `/two-step-verification-basic`, `/lock-screen` (redirects cleanly from legacy `/login`, `/register`, `-illustration` if needed)
- Public Non-PHI Displays: `/kiosk`, `/queue-display`
- System Error Pages (NOT in Nav): `/error-403`, `/error-404`, `/error-500`

### B. Authenticated Self-Service Routes (`access: 'authenticated'`)
- `/` (Role-adaptive Home: SuperAdmin -> Platform Overview, Org Admin -> Clinic Admin Dashboard, Member -> Member Workspace Overview, Clinical/Patient Portal roles with dedicated landing route -> smooth landing redirect or quick portal gateway)
- `/profile`, `/profile-settings`, `/security-settings`, `/notifications-settings`, `/privacy-policy`, `/terms-and-conditions`

### C. Permission-Guarded Business Routes (`access: 'permissions'`)
- **Doctor Portal:** `/doctor-dashboard`, `/doctors-*` -> `clinic:doctor-portal:read` (with `/doctors-appointments` etc. also checking portal read; profile/password/notification settings -> `authenticated` or `clinic:doctor-portal:read`)
- **Nurse Portal:** `/nurse-dashboard`, `/nurse-heart-rate`, `/nurse-blood-pressure`, `/nurse-oxygen-level`, `/nurse-clinical-notes`, `/nurse-critical-alerts` -> `clinic:vitals:read` (plus `/nurse-queue-live` -> `clinic:queue:read`, `/nurse-patients` -> `clinic:patients:read`)
- **Receptionist Portal:** `/receptionist-dashboard`, `/receptionist-appointments`, `/receptionist-appointment-calendar`, `/receptionist-appointment-requests` -> `clinic:appointments:read`; `/receptionist-new-appointment` -> `clinic:appointments:write`; `/receptionist-queue-*` -> `clinic:queue:read`; `/receptionist-patients` -> `clinic:patients:read`; `/receptionist-create-patient` -> `clinic:patients:write`; `/receptionist-payments` -> `clinic:invoices:read`
- **Pharmacist & Pharmacy:** `/pharmacist-*`, `/pharmacy/*` -> `clinic:pharmacy:read`
- **Lab & Diagnostics:** `/clinical/lab-tests`, `/clinical/lab-reports` -> `clinic:lab:read`; `/clinical/upload-reports` -> `clinic:lab:write` or `clinic:documents:write` (`any`); `/clinical/imaging-radiology` -> `clinic:radiology:read`
- **Clinical Modules:** `/clinical/assessments`, `/clinical/insights` -> `clinic:encounters:read`; `/clinical/diabetes-care` -> `clinic:patients:read`; `/clinical/medical-camps` -> `clinic:dashboard:read`
- **Patient Directory & Practitioners:** `/clinic/patients` -> `clinic:patients:read`; `/clinic/patients/create-patient` -> `clinic:patients:write`; `/clinic/patients/patient-details` -> `clinic:patients:read`; `/clinic/doctors` -> `clinic:practitioners:read`; `/clinic/doctors/add-doctor`, `/clinic/doctors/edit-doctor` -> `clinic:practitioners:write`; `/clinic/doctors/doctor-details`, `/clinic/doctors/doctor-schedule` -> `clinic:practitioners:read`
- **Clinic Resources & HRM:** `/clinic/locations`, `/countries`, `/states`, `/cities` -> `clinic:branches:read`; `/clinic/services`, `/clinic/specializations`, `/clinic/assets` -> `clinic:staff:read`; `/clinic/packages` -> `clinic:packages:read`; `/hrm/*`, `/expenses`, `/expense-category` -> `clinic:staff:read`
- **Billing, Finance & Reports:** `/invoices`, `/invoices/*`, `/applications/invoices*` -> `clinic:invoices:read` (`add`/`edit` -> `write`); `/income`, `/finance-accounts/*`, `/insurance-claims`, `/income-report`, `/expense-report`, `/profit-and-loss` -> `clinic:finance:read`; `/appointment-report` -> `clinic:appointments:read`; `/patient-report` -> `clinic:reports:read`
- **Patient Portal & Telehealth:** `/patient-dashboard`, `/patient-appointments`, `/patient-doctors`, `/patient-prescriptions`, `/patient-invoices`, `/patient-vitals-dashboard`, `/patient-health-reports`, `/patient-ai-*` -> `clinic:portal:read`; `/online-consultations` -> `clinic:telehealth:read`
- **IAM & Administration Settings:** `/roles-and-permissions`, `/permissions` -> `iam:roles:read`; `/delete-account-request` -> `users:read`; `/organization-settings`, `/prefixes-settings`, `/seo-setup-settings` -> `branding:read`; `/localization-settings`, `/language-settings` -> `localization:read`; `/system-backup-settings`, `/database-backup-settings` -> `backup:read`; `/tax-rates-settings` -> `regional:tax:read`; `/custom-fields-settings` -> `metadata:read`; `/notifications-settings` -> `authenticated`; remaining system/clinic/app settings (`/*-settings`, `/system-update`, `/integrations-settings`) -> `settings:read`
- **Workspace & CMS/Support Modules (Gated strictly — hidden from clinicians/patients unless permitted):** `/applications/{chat,calendar,contacts,email,kanban,notes,todo}`, `/pages`, `/blogs`, `/add-blog`, `/edit-blog`, `/blog-*`, `/faq`, `/testimonials`, `/announcements`, `/contact-messages`, `/newsletters`, `/tickets` -> `clinic:dashboard:read` (Admin / SuperAdmin only; real portal messaging stays on `authenticated` `/clinic/workspace/messages` routes for portal message tabs).
- **Theme Demo Showcase Pages (TO BE REMOVED IN PHASE 7):** `/coming-soon`, `/under-maintenance`, `/gallery`, `/pricing` + all dead navigation links (`/voice-call`, `/video-call`, `/outgoing-call`, `/incoming-call`, `/call-history`, `/applications/file-manager`, `/applications/social-feed`, `/applications/search-list`, `/starter`, `/timeline`).
