/**
 * @fileoverview Centralized Frontend Route Permission & Role Landing Policy
 * @module config/route-permissions
 */

import type { AuthUser } from '@/store/auth';

/** Mirrors backend RbacGuard hierarchical wildcard matching on client navigation/guards. */
export function hasUserPermission(user: AuthUser | null, required: string[]): boolean {
  if (!user) return false;
  if (user.isSuperAdmin || user.permissions.includes('*')) return true;

  return required.every((req) => {
    if (user.permissions.includes(req)) return true;
    const parts = req.split(':');
    for (let i = parts.length - 1; i >= 1; i -= 1) {
      if (user.permissions.includes(`${parts.slice(0, i).join(':')}:*`)) {
        return true;
      }
    }
    return false;
  });
}

const PREFIX_PERMISSIONS: Array<{ prefix: string; permissions: string[] }> = [
  { prefix: '/doctor-dashboard', permissions: ['clinic:doctor-portal:read'] },
  { prefix: '/doctors-', permissions: ['clinic:doctor-portal:read'] },
  { prefix: '/online-consultations', permissions: ['clinic:telehealth:read'] },
  { prefix: '/patient-report', permissions: ['clinic:reports:read'] },
  { prefix: '/patient-', permissions: ['clinic:portal:read'] },
  { prefix: '/pharmacist-', permissions: ['clinic:pharmacy:read'] },
  { prefix: '/pharmacy', permissions: ['clinic:pharmacy:read'] },
  { prefix: '/nurse-', permissions: ['clinic:vitals:read'] },
  { prefix: '/receptionist-appointments', permissions: ['clinic:appointments:read'] },
  { prefix: '/receptionist-new-appointment', permissions: ['clinic:appointments:write'] },
  { prefix: '/receptionist-appointment-', permissions: ['clinic:appointments:read'] },
  { prefix: '/receptionist-patients', permissions: ['clinic:patients:read'] },
  { prefix: '/receptionist-create-patient', permissions: ['clinic:patients:write'] },
  { prefix: '/receptionist-payments', permissions: ['clinic:invoices:read'] },
  { prefix: '/receptionist-', permissions: ['clinic:queue:read'] },
  { prefix: '/clinic/patients', permissions: ['clinic:patients:read'] },
  { prefix: '/clinic/doctors', permissions: ['clinic:practitioners:read'] },
  { prefix: '/clinical/lab', permissions: ['clinic:lab:read'] },
  { prefix: '/clinical/upload', permissions: ['clinic:lab:write'] },
  { prefix: '/clinical/imaging', permissions: ['clinic:radiology:read'] },
  { prefix: '/clinical/assessments', permissions: ['clinic:encounters:read'] },
  { prefix: '/clinical/insights', permissions: ['clinic:dashboard:read'] },
  { prefix: '/clinical/diabetes-care', permissions: ['clinic:patients:read'] },
  { prefix: '/clinical/medical-camps', permissions: ['clinic:dashboard:read'] },
  { prefix: '/clinic/locations', permissions: ['clinic:branches:read'] },
  { prefix: '/custom-fields-settings', permissions: ['metadata:read'] },
  { prefix: '/language-settings', permissions: ['localization:read'] },
  { prefix: '/localization-settings', permissions: ['localization:read'] },
  { prefix: '/organization-settings', permissions: ['branding:read'] },
  { prefix: '/roles-and-permissions', permissions: ['iam:roles:read'] },
  { prefix: '/permissions', permissions: ['iam:roles:read'] },
  { prefix: '/delete-account-request', permissions: ['users:read'] },
  { prefix: '/finance-accounts', permissions: ['clinic:finance:read'] },
  { prefix: '/expenses', permissions: ['clinic:staff:read'] },
  { prefix: '/expense-category', permissions: ['clinic:staff:read'] },
  { prefix: '/clinic/packages', permissions: ['clinic:packages:read'] },
  { prefix: '/income-report', permissions: ['clinic:finance:read'] },
  { prefix: '/expense-report', permissions: ['clinic:finance:read'] },
  { prefix: '/profit-and-loss', permissions: ['clinic:finance:read'] },
  { prefix: '/income', permissions: ['clinic:finance:read'] },
  { prefix: '/invoices', permissions: ['clinic:invoices:read'] },
  { prefix: '/add-invoice', permissions: ['clinic:invoices:write'] },
  { prefix: '/edit-invoice', permissions: ['clinic:invoices:write'] },
  { prefix: '/invoice-details', permissions: ['clinic:invoices:read'] },
  { prefix: '/applications/invoices', permissions: ['clinic:invoices:read'] },
  { prefix: '/insurance-claims', permissions: ['clinic:finance:read'] },
  { prefix: '/tax-rates-settings', permissions: ['regional:tax:read'] },
  { prefix: '/database-backup-settings', permissions: ['backup:read'] },
  { prefix: '/system-backup-settings', permissions: ['backup:read'] },
];

/** Returns required permissions for a route path, or `undefined` when open to any authenticated user. */
export function getRequiredPermissionsForPath(pathname: string): string[] | undefined {
  const match = PREFIX_PERMISSIONS.find((entry) => pathname.startsWith(entry.prefix));
  return match?.permissions;
}

/** Resolves the role-appropriate default home route after login. */
export function resolveDefaultLandingRoute(user: AuthUser | null): string {
  if (!user) return '/login-cover';
  if (user.isSuperAdmin || user.roles.includes('role_org_admin')) return '/';
  if (user.roles.includes('role_doctor')) return '/doctor-dashboard';
  if (user.roles.includes('role_patient')) return '/patient-dashboard';
  if (user.roles.includes('role_nurse')) return '/nurse-dashboard';
  if (user.roles.includes('role_receptionist')) return '/receptionist-dashboard';
  if (user.roles.includes('role_pharmacist')) return '/pharmacist-dashboard';
  if (user.roles.includes('role_lab_tech')) return '/clinical/lab-tests';
  return '/';
}
