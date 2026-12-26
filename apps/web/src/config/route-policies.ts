/**
 * @fileoverview Declarative Application Route Authorization Policy Table
 * @module config/route-policies
 */

export type RouteAccessPolicy = 'public' | 'authenticated' | 'permissions';

export interface RoutePolicyRule {
  pattern: string;
  match: 'exact' | 'prefix';
  access: RouteAccessPolicy;
  requiredPermissions?: readonly string[];
  permissionMode?: 'all' | 'any';
  requiredRoles?: readonly string[];
}

/**
 * Public routes accessible without authentication (login, registration, kiosk displays, error handlers).
 */
export const PUBLIC_ROUTE_PREFIXES: readonly string[] = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/email-verification',
  '/two-step-verification',
  '/lock-screen',
  '/error-',
  '/kiosk',
  '/queue-display',
];

/**
 * Declarative authorization rules for every valid application route.
 * Longest matching pattern is evaluated automatically. Unmapped routes fail closed.
 */
export const ROUTE_POLICY_RULES: readonly RoutePolicyRule[] = [
  // Authenticated Root & Self-Service Pages (available across all 9 signed-in roles)
  { pattern: '/', match: 'exact', access: 'authenticated' },
  { pattern: '/profile', match: 'exact', access: 'authenticated' },
  { pattern: '/profile-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/appearance-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/security-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/notifications', match: 'exact', access: 'authenticated' },
  { pattern: '/notifications-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/settings/notifications', match: 'exact', access: 'authenticated' },
  { pattern: '/privacy-policy', match: 'exact', access: 'authenticated' },
  { pattern: '/terms-and-conditions', match: 'exact', access: 'authenticated' },

  // Doctor Portal & Workstation
  { pattern: '/doctor-dashboard', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:doctor-portal:read'] },
  { pattern: '/doctors-profile-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/doctors-password-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/doctors-notification-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/doctors-', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:doctor-portal:read'] },

  // Nurse Portal & Triage Station
  {
    pattern: '/nurse-dashboard',
    match: 'prefix',
    access: 'permissions',
    requiredPermissions: ['clinic:vitals:read'],
  },
  { pattern: '/nurse-queue-live', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:queue:read'] },
  { pattern: '/nurse-patients', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:patients:read'] },
  { pattern: '/nurse-messages', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:vitals:read'] },
  { pattern: '/nurse-profile-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-password-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-notification-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-security-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-help-support', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-privacy-policy', match: 'exact', access: 'authenticated' },
  { pattern: '/nurse-patient-care-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:vitals:read'] },
  { pattern: '/nurse-notes-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:vitals:read'] },
  { pattern: '/nurse-shift-task-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:vitals:read'] },
  { pattern: '/nurse-', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:vitals:read'] },

  // Receptionist Front Desk
  {
    pattern: '/receptionist-dashboard',
    match: 'prefix',
    access: 'permissions',
    requiredPermissions: ['clinic:appointments:write', 'clinic:queue:write'],
  },
  { pattern: '/receptionist-new-appointment', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:write'] },
  { pattern: '/receptionist-appointments', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:read'] },
  { pattern: '/receptionist-appointment-calendar', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:read'] },
  { pattern: '/receptionist-appointment-requests', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:read'] },
  { pattern: '/receptionist-appointment-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:write'] },
  { pattern: '/receptionist-queue-generate-token', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:queue:write'] },
  { pattern: '/receptionist-queue-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:queue:write'] },
  { pattern: '/receptionist-queue-', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:queue:read'] },
  { pattern: '/receptionist-create-patient', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:patients:write'] },
  { pattern: '/receptionist-patients', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:patients:read'] },
  { pattern: '/receptionist-registration-preferences', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:patients:write'] },
  { pattern: '/receptionist-payments', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:invoices:read'] },
  { pattern: '/receptionist-messages', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:appointments:read'] },
  { pattern: '/receptionist-profile-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/receptionist-password-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/receptionist-notification-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/receptionist-security-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/receptionist-printer-settings', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:invoices:read'] },

  // Pharmacist Portal & Pharmacy Inventory
  { pattern: '/pharmacist-profile-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/pharmacist-password-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/pharmacist-notification-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/pharmacist-security-settings', match: 'exact', access: 'authenticated' },
  { pattern: '/pharmacist-', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:pharmacy:read'] },
  { pattern: '/pharmacy', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:pharmacy:read'] },

  // Clinical Reports & Telehealth
  { pattern: '/patient-report', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:reports:read'] },
  { pattern: '/online-consultations', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:telehealth:read', 'clinic:doctor-portal:read'], permissionMode: 'any' },

  // Clinical & Diagnostic Modules
  { pattern: '/clinical/lab-tests', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:lab:read'] },
  { pattern: '/clinical/lab-reports', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:lab:read'] },
  { pattern: '/clinical/upload-reports', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:lab:write', 'clinic:documents:write'], permissionMode: 'any' },
  { pattern: '/clinical/imaging-radiology', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:radiology:read'] },
  { pattern: '/clinical/assessments', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:encounters:read'] },
  { pattern: '/clinical/insights', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:encounters:read'] },
  { pattern: '/clinical/diabetes-care', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:vitals:read', 'clinic:encounters:read'], permissionMode: 'any' },
  { pattern: '/clinical/medical-camps', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },

  // Core Clinic Directory, Packages, Locations & HRM
  { pattern: '/clinic/patients/create-patient', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:patients:write'] },
  { pattern: '/clinic/patients', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:patients:read'] },
  { pattern: '/clinic/doctors/add-doctor', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:practitioners:write'] },
  { pattern: '/clinic/doctors/edit-doctor', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:practitioners:write'] },
  { pattern: '/clinic/doctors', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:practitioners:read'] },
  { pattern: '/clinic/packages', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:packages:read', 'own:packages:read'], permissionMode: 'any' },
  { pattern: '/clinic/locations', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:branches:read'] },
  { pattern: '/clinic/services', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:tariffs:read'] },
  { pattern: '/clinic/specializations', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:tariffs:read'] },
  { pattern: '/clinic/assets', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:staff:read'] },
  { pattern: '/countries', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:branches:read'] },
  { pattern: '/states', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:branches:read'] },
  { pattern: '/cities', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:branches:read'] },
  { pattern: '/hrm', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:staff:read'] },
  { pattern: '/expenses', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:staff:read'] },
  { pattern: '/expense-category', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:staff:read'] },

  // Billing, Invoices, Finance & Reports
  { pattern: '/invoices/add-invoice', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:write'] },
  { pattern: '/invoices/edit-invoice', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:write'] },
  { pattern: '/invoices', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:read'] },
  { pattern: '/applications/invoices/add-invoice', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:write'] },
  { pattern: '/applications/invoices/edit-invoice', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:write'] },
  { pattern: '/applications/invoices', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:invoices:read'] },
  { pattern: '/income', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/income-report', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/expense-report', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/profit-and-loss', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/insurance-claims', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/finance-accounts', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:finance:read'] },
  { pattern: '/appointment-report', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:reports:read'] },

  // IAM, Administration, Settings & Admin Workspace / CMS
  { pattern: '/users', match: 'prefix', access: 'permissions', requiredPermissions: ['users:read'] },
  { pattern: '/roles-and-permissions', match: 'prefix', access: 'permissions', requiredPermissions: ['iam:roles:read'] },
  { pattern: '/permissions', match: 'prefix', access: 'permissions', requiredPermissions: ['iam:roles:read'] },
  { pattern: '/iam/simulator', match: 'prefix', access: 'permissions', requiredPermissions: ['iam:roles:read', 'iam.simulator.execute', 'audit:read'], permissionMode: 'any' },
  { pattern: '/delete-account-request', match: 'prefix', access: 'permissions', requiredPermissions: ['users:read'] },
  { pattern: '/organization-settings', match: 'exact', access: 'permissions', requiredPermissions: ['branding:read'] },
  { pattern: '/prefixes-settings', match: 'exact', access: 'permissions', requiredPermissions: ['branding:read'] },
  { pattern: '/seo-setup-settings', match: 'exact', access: 'permissions', requiredPermissions: ['branding:read'] },
  { pattern: '/localization-settings', match: 'exact', access: 'permissions', requiredPermissions: ['localization:read'] },
  { pattern: '/language-settings', match: 'exact', access: 'permissions', requiredPermissions: ['localization:read'] },
  { pattern: '/currencies-settings', match: 'exact', access: 'permissions', requiredPermissions: ['localization:read'] },
  { pattern: '/email-templates-settings', match: 'exact', access: 'permissions', requiredPermissions: ['notifications:read'] },
  { pattern: '/sms-templates-settings', match: 'exact', access: 'permissions', requiredPermissions: ['notifications:read'] },
  { pattern: '/notification-governance-settings', match: 'exact', access: 'permissions', requiredPermissions: ['notifications:rules:read', 'notifications:read'], permissionMode: 'any' },
  { pattern: '/custom-fields-settings', match: 'exact', access: 'permissions', requiredPermissions: ['metadata:read'] },
  { pattern: '/tax-rates-settings', match: 'exact', access: 'permissions', requiredPermissions: ['regional:tax:read'] },
  { pattern: '/system-backup-settings', match: 'exact', access: 'permissions', requiredPermissions: ['backup:read'] },
  { pattern: '/database-backup-settings', match: 'exact', access: 'permissions', requiredPermissions: ['backup:read'] },
  { pattern: '/security/overview', match: 'exact', access: 'permissions', requiredPermissions: ['security.dashboard.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/users', match: 'exact', access: 'permissions', requiredPermissions: ['security.users.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/ip-access-control', match: 'exact', access: 'permissions', requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/security/trusted-networks', match: 'exact', access: 'permissions', requiredPermissions: ['security.network.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/devices', match: 'exact', access: 'permissions', requiredPermissions: ['security.devices.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/policies', match: 'exact', access: 'permissions', requiredPermissions: ['security.policy.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/suspicious-activity', match: 'exact', access: 'permissions', requiredPermissions: ['security.events.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/security/audit', match: 'exact', access: 'permissions', requiredPermissions: ['security.audit.read', 'security:read'], permissionMode: 'any' },
  { pattern: '/ban-ip-address-settings', match: 'exact', access: 'permissions', requiredPermissions: ['security:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/cronjob-settings', match: 'exact', access: 'permissions', requiredPermissions: ['scheduling:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/queue-token-prefix-settings', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:queue:write', 'settings:read'], permissionMode: 'any' },
  { pattern: '/document-templates-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:templates:read', 'documents:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/paper-sizes-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:settings:read', 'documents:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/print-defaults-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/pdf-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/export-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/document-branding-settings', match: 'exact', access: 'permissions', requiredPermissions: ['branding:read', 'documents:settings:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/export-history-settings', match: 'exact', access: 'permissions', requiredPermissions: ['documents:audit:read', 'documents:read', 'audit:read'], permissionMode: 'any' },
  { pattern: '/system-update', match: 'exact', access: 'permissions', requiredPermissions: ['settings:read'] },
  { pattern: '-settings', match: 'prefix', access: 'permissions', requiredPermissions: ['settings:read'] },

  // Enterprise Master Data Management (MDM) Center
  { pattern: '/masters/geographic', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.geographic.read', 'clinic:branches:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/healthcare', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.healthcare.read', 'clinic:practitioners:read', 'clinic:staff:read', 'clinic:tariffs:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/clinical', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.clinical.read', 'clinic:terminology:read', 'clinic:encounters:read', 'clinic:patients:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/medical', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.medical_catalog.read', 'clinic:pharmacy:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/laboratory', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.laboratory.read', 'clinic:lab:read', 'clinic:radiology:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/financial/tax-categories', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.financial.read', 'regional:tax:read', 'clinic:invoices:read'], permissionMode: 'any' },
  { pattern: '/masters/financial/currencies', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.financial.read', 'localization:read', 'clinic:finance:read'], permissionMode: 'any' },
  { pattern: '/masters/financial/payment-methods', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.financial.read', 'clinic:finance:read', 'clinic:invoices:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/masters/financial', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.financial.read', 'clinic:finance:read', 'clinic:staff:read', 'clinic:invoices:read', 'regional:tax:read', 'localization:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters/services/packages', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.services.read', 'clinic:packages:read', 'own:packages:read'], permissionMode: 'any' },
  { pattern: '/masters/services/cancellation-reasons', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.services.read', 'clinic:appointments:read', 'settings:read'], permissionMode: 'any' },
  { pattern: '/masters/services', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.services.read', 'clinic:tariffs:read', 'clinic:appointments:read', 'clinic:packages:read', 'masters.registry.read'], permissionMode: 'any' },
  { pattern: '/masters', match: 'prefix', access: 'permissions', requiredPermissions: ['masters.registry.read', 'masters.geographic.read', 'masters.healthcare.read', 'masters.clinical.read', 'masters.medical_catalog.read', 'masters.laboratory.read', 'masters.financial.read', 'masters.services.read', 'reference-data:read', 'clinic:branches:read', 'clinic:tariffs:read', 'clinic:lab:read', 'clinic:pharmacy:read', 'clinic:finance:read', 'clinic:staff:read', 'clinic:terminology:read', 'regional:tax:read', 'localization:read'], permissionMode: 'any' },

  // Admin Workspace & Support Desk
  { pattern: '/applications/', match: 'prefix', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },
  { pattern: '/announcements', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },
  { pattern: '/contact-messages', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },
  { pattern: '/newsletters', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },
  { pattern: '/tickets', match: 'exact', access: 'permissions', requiredPermissions: ['clinic:dashboard:read'] },
];
