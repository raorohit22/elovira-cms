# Route-to-Permission Mapping & Policy Alignments

> **Source of Truth:** `apps/web/src/config/route-policies.ts`, `apps/web/src/config/route-permissions.ts`, `apps/web/src/components/common/ProtectedRoute.tsx`, verified against `apps/api` `@RequirePermissions` decorators by `apps/web/src/lib/__tests__/rbac-navigation.test.tsx` and `apps/web/src/lib/__tests__/enterprise-iam-dynamic.test.tsx`.

---

## 1. Key Route Authorization & Alignment Guarantees

1. **Zero Hardcoded `requiredRoles` on Workstations:**
   `/nurse-dashboard` (`clinic:vitals:read`) and `/receptionist-dashboard` (`clinic:appointments:write` + `clinic:queue:write`) rely on effective permissions rather than hardcoded system role IDs so cloned and custom roles operate identically.
2. **Backend-Aligned Settings & Governance Routes:**
   - `/iam/simulator`: `iam:roles:read`, `iam.simulator.execute`, or `audit:read` (`any`)
   - `/ban-ip-address-settings`: `security:read` or `settings:read` (`any`, matching `SecurityOpsController` `@RequireAnyPermission('security:read', 'settings:read')`)
   - `/cronjob-settings`: `scheduling:read` or `settings:read` (`any`, matching `SchedulingController` `@RequireAnyPermission('scheduling:read', 'settings:read')`)
   - `/currencies-settings`: `localization:read`
   - `/email-templates-settings` & `/sms-templates-settings`: `notifications:read`
   - `/delete-account-request`: `users:read`
   - `/appointment-report`: `clinic:reports:read`
   - `/custom-fields-settings`: `metadata:read`
3. **Inline Action & Emergency Access Controls (`<PermissionGate>` & `<BreakGlassModal>`):**
   - `NurseLiveQueue.tsx`: Fixed `/queue-display` & `/clinic/patients/patient-details?id=...` links; guarded `Generate Token`, `Call Patient`, `Complete Visit`, and `Cancel Token` with `clinic:queue:write`.
   - `patient-details.tsx`: Guarded encounter launch (`clinic:encounters:write`), appointment booking (`clinic:appointments:write`), and integrated `BreakGlassModal` for audited emergency access activation.
   - `pharmacy/medicines`, `MedicineTableView`, `InvoiceTableView`, `LabTestTableView`, `hrm/staffs`, `StaffsTableView`: Guarded create/edit/delete/upload actions with domain write permissions.
4. **Public & System Error Routes:**
   - Unauthenticated standalone routes: `/login-cover`, `/login-basic`, `/register-*`, `/forgot-password-*`, `/reset-password-*`, `/email-verification-*`, `/two-step-verification-*`, `/lock-screen`, `/kiosk`, `/queue-display`.
   - Application infrastructure error pages preserved: `/error-403`, `/error-404`, `/error-500`.
