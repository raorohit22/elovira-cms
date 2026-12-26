/**
 * @fileoverview Canonical `/<module>/<submenu>` Route Aliases Across All Clinic Modules
 * @module config/module-route-aliases
 */

import type { ModuleId } from './module-registry-types';

export interface ModuleRouteAlias {
  readonly moduleId: ModuleId;
  readonly canonicalPath: string;
  readonly sourceRouteKey: string;
  readonly legacyPath: string;
}

/** Default module landing target when visiting `/<moduleId>` directly. */
export const MODULE_ROOT_DEFAULTS: Readonly<Record<ModuleId, string>> = {
  registrations: '/registrations/patients',
  opd: '/opd/appointments',
  scheduling: '/scheduling/appointments',
  'health-checkup': '/health-checkup/packages',
  'patient-docs': '/patient-docs/templates',
  laboratory: '/laboratory/lab-tests',
  radiology: '/radiology/imaging',
  pharmacy: '/pharmacy/medicines',
  inventory: '/inventory/stock-management',
  purchase: '/purchase/purchase-orders',
  billing: '/billing/invoices',
  accounts: '/accounts/transactions',
  assets: '/assets/devices',
  employee: '/employee/staffs',
  'hr-payroll': '/hr-payroll/attendance',
  'duty-roster': '/duty-roster/doctor-schedules',
  'mis-reports': '/mis-reports/appointments',
  logs: '/logs/security-overview',
  masters: '/masters',
  setup: '/setup/users',
};

export const MODULE_ROUTE_ALIASES: readonly ModuleRouteAlias[] = [
  // Registrations
  { moduleId: 'registrations', canonicalPath: '/registrations/patients', sourceRouteKey: 'clinic/patients/index', legacyPath: '/clinic/patients' },
  { moduleId: 'registrations', canonicalPath: '/registrations/patient-details', sourceRouteKey: 'clinic/patients/patient-details', legacyPath: '/clinic/patients/patient-details' },
  { moduleId: 'registrations', canonicalPath: '/registrations/create-patient', sourceRouteKey: 'clinic/patients/create-patient', legacyPath: '/clinic/patients/create-patient' },
  { moduleId: 'registrations', canonicalPath: '/registrations/queue-live', sourceRouteKey: 'receptionist-queue-live/index', legacyPath: '/receptionist-queue-live' },
  { moduleId: 'registrations', canonicalPath: '/registrations/queue-generate-token', sourceRouteKey: 'receptionist-queue-generate-token/index', legacyPath: '/receptionist-queue-generate-token' },
  { moduleId: 'registrations', canonicalPath: '/registrations/queue-waiting-list', sourceRouteKey: 'receptionist-queue-waiting-list/index', legacyPath: '/receptionist-queue-waiting-list' },
  { moduleId: 'registrations', canonicalPath: '/registrations/queue-display', sourceRouteKey: 'queue-display/index', legacyPath: '/queue-display' },

  // OPD
  { moduleId: 'opd', canonicalPath: '/opd/appointments', sourceRouteKey: 'doctors-appointments/index', legacyPath: '/doctors-appointments' },
  { moduleId: 'opd', canonicalPath: '/opd/appointment-requests', sourceRouteKey: 'doctors-appointment-requests/index', legacyPath: '/doctors-appointment-requests' },
  { moduleId: 'opd', canonicalPath: '/opd/prescriptions', sourceRouteKey: 'doctors-prescriptions/index', legacyPath: '/doctors-prescriptions' },
  { moduleId: 'opd', canonicalPath: '/opd/reviews', sourceRouteKey: 'doctors-reviews/index', legacyPath: '/doctors-reviews' },
  { moduleId: 'opd', canonicalPath: '/opd/online-consultations', sourceRouteKey: 'online-consultations/index', legacyPath: '/online-consultations' },
  { moduleId: 'opd', canonicalPath: '/opd/nurse-queue', sourceRouteKey: 'nurse-queue-live/index', legacyPath: '/nurse-queue-live' },
  { moduleId: 'opd', canonicalPath: '/opd/nurse-patients', sourceRouteKey: 'nurse-patients/index', legacyPath: '/nurse-patients' },
  { moduleId: 'opd', canonicalPath: '/opd/vitals/heart-rate', sourceRouteKey: 'nurse-heart-rate/index', legacyPath: '/nurse-heart-rate' },
  { moduleId: 'opd', canonicalPath: '/opd/vitals/blood-pressure', sourceRouteKey: 'nurse-blood-pressure/index', legacyPath: '/nurse-blood-pressure' },
  { moduleId: 'opd', canonicalPath: '/opd/vitals/oxygen-level', sourceRouteKey: 'nurse-oxygen-level/index', legacyPath: '/nurse-oxygen-level' },
  { moduleId: 'opd', canonicalPath: '/opd/clinical-notes', sourceRouteKey: 'nurse-clinical-notes/index', legacyPath: '/nurse-clinical-notes' },
  { moduleId: 'opd', canonicalPath: '/opd/critical-alerts', sourceRouteKey: 'nurse-critical-alerts/index', legacyPath: '/nurse-critical-alerts' },
  { moduleId: 'opd', canonicalPath: '/opd/doctors', sourceRouteKey: 'clinic/doctors/index', legacyPath: '/clinic/doctors' },
  { moduleId: 'opd', canonicalPath: '/opd/doctor-details', sourceRouteKey: 'clinic/doctors/doctor-details', legacyPath: '/clinic/doctors/doctor-details' },
  { moduleId: 'opd', canonicalPath: '/opd/doctor-schedule', sourceRouteKey: 'clinic/doctors/doctor-schedule', legacyPath: '/clinic/doctors/doctor-schedule' },
  { moduleId: 'opd', canonicalPath: '/opd/add-doctor', sourceRouteKey: 'clinic/doctors/add-doctor', legacyPath: '/clinic/doctors/add-doctor' },
  { moduleId: 'opd', canonicalPath: '/opd/edit-doctor', sourceRouteKey: 'clinic/doctors/edit-doctor', legacyPath: '/clinic/doctors/edit-doctor' },
  { moduleId: 'opd', canonicalPath: '/opd/assessments', sourceRouteKey: 'clinical/assessments/index', legacyPath: '/clinical/assessments' },
  { moduleId: 'opd', canonicalPath: '/opd/insights', sourceRouteKey: 'clinical/insights/index', legacyPath: '/clinical/insights' },

  // Scheduling
  { moduleId: 'scheduling', canonicalPath: '/scheduling/appointments', sourceRouteKey: 'receptionist-appointments/index', legacyPath: '/receptionist-appointments' },
  { moduleId: 'scheduling', canonicalPath: '/scheduling/new-appointment', sourceRouteKey: 'receptionist-new-appointment/index', legacyPath: '/receptionist-new-appointment' },
  { moduleId: 'scheduling', canonicalPath: '/scheduling/calendar', sourceRouteKey: 'receptionist-appointment-calendar/index', legacyPath: '/receptionist-appointment-calendar' },
  { moduleId: 'scheduling', canonicalPath: '/scheduling/appointment-requests', sourceRouteKey: 'receptionist-appointment-requests/index', legacyPath: '/receptionist-appointment-requests' },
  { moduleId: 'scheduling', canonicalPath: '/scheduling/settings', sourceRouteKey: 'appointment-settings/index', legacyPath: '/appointment-settings' },

  // Health Checkup
  { moduleId: 'health-checkup', canonicalPath: '/health-checkup/packages', sourceRouteKey: 'clinic/packages/index', legacyPath: '/clinic/packages' },
  { moduleId: 'health-checkup', canonicalPath: '/health-checkup/services', sourceRouteKey: 'clinic/services/index', legacyPath: '/clinic/services' },
  { moduleId: 'health-checkup', canonicalPath: '/health-checkup/medical-camps', sourceRouteKey: 'clinical/medical-camps/index', legacyPath: '/clinical/medical-camps' },
  { moduleId: 'health-checkup', canonicalPath: '/health-checkup/diabetes-care', sourceRouteKey: 'clinical/diabetes-care/index', legacyPath: '/clinical/diabetes-care' },

  // Patient Docs
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/templates', sourceRouteKey: 'document-templates-settings/index', legacyPath: '/document-templates-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/paper-sizes', sourceRouteKey: 'paper-sizes-settings/index', legacyPath: '/paper-sizes-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/print-defaults', sourceRouteKey: 'print-defaults-settings/index', legacyPath: '/print-defaults-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/pdf-settings', sourceRouteKey: 'pdf-settings/index', legacyPath: '/pdf-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/export-settings', sourceRouteKey: 'export-settings/index', legacyPath: '/export-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/branding', sourceRouteKey: 'document-branding-settings/index', legacyPath: '/document-branding-settings' },
  { moduleId: 'patient-docs', canonicalPath: '/patient-docs/export-history', sourceRouteKey: 'export-history-settings/index', legacyPath: '/export-history-settings' },

  // Laboratory & Radiology
  { moduleId: 'laboratory', canonicalPath: '/laboratory/lab-tests', sourceRouteKey: 'clinical/lab-tests/index', legacyPath: '/clinical/lab-tests' },
  { moduleId: 'laboratory', canonicalPath: '/laboratory/lab-reports', sourceRouteKey: 'clinical/lab-reports/index', legacyPath: '/clinical/lab-reports' },
  { moduleId: 'laboratory', canonicalPath: '/laboratory/upload-reports', sourceRouteKey: 'clinical/upload-reports/index', legacyPath: '/clinical/upload-reports' },
  { moduleId: 'radiology', canonicalPath: '/radiology/imaging', sourceRouteKey: 'clinical/imaging-radiology/index', legacyPath: '/clinical/imaging-radiology' },

  // Pharmacy, Inventory & Purchase
  { moduleId: 'pharmacy', canonicalPath: '/pharmacy/medicines', sourceRouteKey: 'pharmacy/medicines/index', legacyPath: '/pharmacy/medicines' },
  { moduleId: 'pharmacy', canonicalPath: '/pharmacy/dispensing-orders', sourceRouteKey: 'pharmacist-orders/index', legacyPath: '/pharmacist-orders' },
  { moduleId: 'inventory', canonicalPath: '/inventory/stock-management', sourceRouteKey: 'pharmacy/inventory/stock-management/index', legacyPath: '/pharmacy/inventory/stock-management' },
  { moduleId: 'inventory', canonicalPath: '/inventory/expiry-alerts', sourceRouteKey: 'pharmacy/inventory/expiry-alerts/index', legacyPath: '/pharmacy/inventory/expiry-alerts' },
  { moduleId: 'inventory', canonicalPath: '/inventory/transfers', sourceRouteKey: 'pharmacy/inventory/transfers/index', legacyPath: '/pharmacy/inventory/transfers' },
  { moduleId: 'purchase', canonicalPath: '/purchase/purchase-orders', sourceRouteKey: 'pharmacy/inventory/purchase-orders/index', legacyPath: '/pharmacy/inventory/purchase-orders' },
  { moduleId: 'purchase', canonicalPath: '/purchase/suppliers', sourceRouteKey: 'pharmacy/inventory/suppliers/index', legacyPath: '/pharmacy/inventory/suppliers' },

  // Billing, Accounts & Assets
  { moduleId: 'billing', canonicalPath: '/billing/invoices', sourceRouteKey: 'invoices/index', legacyPath: '/invoices' },
  { moduleId: 'billing', canonicalPath: '/billing/add-invoice', sourceRouteKey: 'invoices/add-invoice', legacyPath: '/invoices/add-invoice' },
  { moduleId: 'billing', canonicalPath: '/billing/edit-invoice', sourceRouteKey: 'invoices/edit-invoice', legacyPath: '/invoices/edit-invoice' },
  { moduleId: 'billing', canonicalPath: '/billing/invoice-details', sourceRouteKey: 'invoices/invoice-details', legacyPath: '/invoices/invoice-details' },
  { moduleId: 'billing', canonicalPath: '/billing/payments', sourceRouteKey: 'receptionist-payments/index', legacyPath: '/receptionist-payments' },
  { moduleId: 'billing', canonicalPath: '/billing/insurance-claims', sourceRouteKey: 'insurance-claims/index', legacyPath: '/insurance-claims' },
  { moduleId: 'billing', canonicalPath: '/billing/invoice-settings', sourceRouteKey: 'invoice-settings/index', legacyPath: '/invoice-settings' },
  { moduleId: 'billing', canonicalPath: '/billing/invoice-templates', sourceRouteKey: 'invoice-templates-settings/index', legacyPath: '/invoice-templates-settings' },
  { moduleId: 'billing', canonicalPath: '/billing/signatures', sourceRouteKey: 'signatures-settings/index', legacyPath: '/signatures-settings' },
  { moduleId: 'accounts', canonicalPath: '/accounts/transactions', sourceRouteKey: 'finance-accounts/transactions/index', legacyPath: '/finance-accounts/transactions' },
  { moduleId: 'accounts', canonicalPath: '/accounts/payments', sourceRouteKey: 'finance-accounts/payments/index', legacyPath: '/finance-accounts/payments' },
  { moduleId: 'accounts', canonicalPath: '/accounts/income', sourceRouteKey: 'income/index', legacyPath: '/income' },
  { moduleId: 'accounts', canonicalPath: '/accounts/expenses', sourceRouteKey: 'expenses/index', legacyPath: '/expenses' },
  { moduleId: 'accounts', canonicalPath: '/accounts/bank-accounts', sourceRouteKey: 'bank-accounts-settings/index', legacyPath: '/bank-accounts-settings' },
  { moduleId: 'accounts', canonicalPath: '/accounts/income-report', sourceRouteKey: 'income-report/index', legacyPath: '/income-report' },
  { moduleId: 'accounts', canonicalPath: '/accounts/expense-report', sourceRouteKey: 'expense-report/index', legacyPath: '/expense-report' },
  { moduleId: 'accounts', canonicalPath: '/accounts/profit-and-loss', sourceRouteKey: 'profit-and-loss/index', legacyPath: '/profit-and-loss' },
  { moduleId: 'assets', canonicalPath: '/assets/devices', sourceRouteKey: 'clinic/assets/index', legacyPath: '/clinic/assets' },

  // Employee, HR & Payroll, Duty Roster
  { moduleId: 'employee', canonicalPath: '/employee/staffs', sourceRouteKey: 'hrm/staffs/index', legacyPath: '/hrm/staffs' },
  { moduleId: 'employee', canonicalPath: '/employee/doctors', sourceRouteKey: 'clinic/doctors/index', legacyPath: '/clinic/doctors' },
  { moduleId: 'employee', canonicalPath: '/employee/doctor-details', sourceRouteKey: 'clinic/doctors/doctor-details', legacyPath: '/clinic/doctors/doctor-details' },
  { moduleId: 'employee', canonicalPath: '/employee/doctor-schedule', sourceRouteKey: 'clinic/doctors/doctor-schedule', legacyPath: '/clinic/doctors/doctor-schedule' },
  { moduleId: 'employee', canonicalPath: '/employee/add-doctor', sourceRouteKey: 'clinic/doctors/add-doctor', legacyPath: '/clinic/doctors/add-doctor' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/attendance', sourceRouteKey: 'hrm/attendance/index', legacyPath: '/hrm/attendance' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/leaves', sourceRouteKey: 'hrm/leaves/index', legacyPath: '/hrm/leaves' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/leave-types', sourceRouteKey: 'hrm/leaves/types', legacyPath: '/hrm/leaves/types' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/holidays', sourceRouteKey: 'hrm/holidays/index', legacyPath: '/hrm/holidays' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/payroll', sourceRouteKey: 'hrm/payroll/index', legacyPath: '/hrm/payroll' },
  { moduleId: 'hr-payroll', canonicalPath: '/hr-payroll/doctor-leaves', sourceRouteKey: 'doctors-leaves/index', legacyPath: '/doctors-leaves' },
  { moduleId: 'duty-roster', canonicalPath: '/duty-roster/doctor-schedules', sourceRouteKey: 'clinic/doctors/doctor-schedule', legacyPath: '/clinic/doctors/doctor-schedule' },
  { moduleId: 'duty-roster', canonicalPath: '/duty-roster/my-schedule', sourceRouteKey: 'doctors-schedules/index', legacyPath: '/doctors-schedules' },
  { moduleId: 'duty-roster', canonicalPath: '/duty-roster/working-hours', sourceRouteKey: 'working-hours-settings/index', legacyPath: '/working-hours-settings' },

  // MIS / Reports & Logs
  { moduleId: 'mis-reports', canonicalPath: '/mis-reports/appointments', sourceRouteKey: 'appointment-report/index', legacyPath: '/appointment-report' },
  { moduleId: 'mis-reports', canonicalPath: '/mis-reports/patients', sourceRouteKey: 'patient-report/index', legacyPath: '/patient-report' },
  { moduleId: 'mis-reports', canonicalPath: '/mis-reports/income', sourceRouteKey: 'income-report/index', legacyPath: '/income-report' },
  { moduleId: 'mis-reports', canonicalPath: '/mis-reports/expense', sourceRouteKey: 'expense-report/index', legacyPath: '/expense-report' },
  { moduleId: 'mis-reports', canonicalPath: '/mis-reports/profit-and-loss', sourceRouteKey: 'profit-and-loss/index', legacyPath: '/profit-and-loss' },
  { moduleId: 'logs', canonicalPath: '/logs/security-overview', sourceRouteKey: 'security/overview/index', legacyPath: '/security/overview' },
  { moduleId: 'logs', canonicalPath: '/logs/user-activity', sourceRouteKey: 'security/users/index', legacyPath: '/security/users' },
  { moduleId: 'logs', canonicalPath: '/logs/ip-access-control', sourceRouteKey: 'security/ip-access-control/index', legacyPath: '/security/ip-access-control' },
  { moduleId: 'logs', canonicalPath: '/logs/trusted-networks', sourceRouteKey: 'security/trusted-networks/index', legacyPath: '/security/trusted-networks' },
  { moduleId: 'logs', canonicalPath: '/logs/devices', sourceRouteKey: 'security/devices/index', legacyPath: '/security/devices' },
  { moduleId: 'logs', canonicalPath: '/logs/access-policies', sourceRouteKey: 'security/policies/index', legacyPath: '/security/policies' },
  { moduleId: 'logs', canonicalPath: '/logs/suspicious-activity', sourceRouteKey: 'security/suspicious-activity/index', legacyPath: '/security/suspicious-activity' },
  { moduleId: 'logs', canonicalPath: '/logs/security-audit', sourceRouteKey: 'security/audit/index', legacyPath: '/security/audit' },
  { moduleId: 'logs', canonicalPath: '/logs/iam-simulator', sourceRouteKey: 'iam/simulator/index', legacyPath: '/iam/simulator' },
  { moduleId: 'logs', canonicalPath: '/logs/announcements', sourceRouteKey: 'announcements/index', legacyPath: '/announcements' },
  { moduleId: 'logs', canonicalPath: '/logs/contact-messages', sourceRouteKey: 'contact-messages/index', legacyPath: '/contact-messages' },
  { moduleId: 'logs', canonicalPath: '/logs/tickets', sourceRouteKey: 'tickets/index', legacyPath: '/tickets' },
  { moduleId: 'logs', canonicalPath: '/logs/newsletters', sourceRouteKey: 'newsletters/index', legacyPath: '/newsletters' },

  // Setup
  { moduleId: 'setup', canonicalPath: '/setup/users', sourceRouteKey: 'users/index', legacyPath: '/users' },
  { moduleId: 'setup', canonicalPath: '/setup/roles-and-permissions', sourceRouteKey: 'roles-and-permissions/index', legacyPath: '/roles-and-permissions' },
  { moduleId: 'setup', canonicalPath: '/setup/locations', sourceRouteKey: 'clinic/locations/index', legacyPath: '/clinic/locations' },
  { moduleId: 'setup', canonicalPath: '/setup/deletion-requests', sourceRouteKey: 'delete-account-request/index', legacyPath: '/delete-account-request' },
  { moduleId: 'setup', canonicalPath: '/setup/organization', sourceRouteKey: 'organization-settings/index', legacyPath: '/organization-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/localization', sourceRouteKey: 'localization-settings/index', legacyPath: '/localization-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/languages', sourceRouteKey: 'language-settings/index', legacyPath: '/language-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/prefixes', sourceRouteKey: 'prefixes-settings/index', legacyPath: '/prefixes-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/seo', sourceRouteKey: 'seo-setup-settings/index', legacyPath: '/seo-setup-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/maintenance-mode', sourceRouteKey: 'maintenance-mode-settings/index', legacyPath: '/maintenance-mode-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/login-and-register', sourceRouteKey: 'login-and-register-settings/index', legacyPath: '/login-and-register-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/preferences', sourceRouteKey: 'preferences-settings/index', legacyPath: '/preferences-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/appointment-settings', sourceRouteKey: 'appointment-settings/index', legacyPath: '/appointment-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/working-hours', sourceRouteKey: 'working-hours-settings/index', legacyPath: '/working-hours-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/invoice-settings', sourceRouteKey: 'invoice-settings/index', legacyPath: '/invoice-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/invoice-templates', sourceRouteKey: 'invoice-templates-settings/index', legacyPath: '/invoice-templates-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/signatures', sourceRouteKey: 'signatures-settings/index', legacyPath: '/signatures-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/custom-fields', sourceRouteKey: 'custom-fields-settings/index', legacyPath: '/custom-fields-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/email-settings', sourceRouteKey: 'email-settings/index', legacyPath: '/email-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/email-templates', sourceRouteKey: 'email-templates-settings/index', legacyPath: '/email-templates-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/sms-gateways', sourceRouteKey: 'sms-gateways-settings/index', legacyPath: '/sms-gateways-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/sms-templates', sourceRouteKey: 'sms-templates-settings/index', legacyPath: '/sms-templates-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/notification-governance', sourceRouteKey: 'notification-governance-settings/index', legacyPath: '/notification-governance-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/gdpr-cookies', sourceRouteKey: 'gdpr-cookies-settings/index', legacyPath: '/gdpr-cookies-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/bank-accounts', sourceRouteKey: 'bank-accounts-settings/index', legacyPath: '/bank-accounts-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/system-backup', sourceRouteKey: 'system-backup-settings/index', legacyPath: '/system-backup-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/database-backup', sourceRouteKey: 'database-backup-settings/index', legacyPath: '/database-backup-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/ip-access-control', sourceRouteKey: 'security/ip-access-control/index', legacyPath: '/security/ip-access-control' },
  { moduleId: 'setup', canonicalPath: '/setup/cronjobs', sourceRouteKey: 'cronjob-settings/index', legacyPath: '/cronjob-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/storage', sourceRouteKey: 'storage-settings/index', legacyPath: '/storage-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/clear-cache', sourceRouteKey: 'clear-cache-settings/index', legacyPath: '/clear-cache-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/sitemap', sourceRouteKey: 'sitemap-settings/index', legacyPath: '/sitemap-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/system-update', sourceRouteKey: 'system-update/index', legacyPath: '/system-update' },
  { moduleId: 'setup', canonicalPath: '/setup/integrations', sourceRouteKey: 'integrations-settings/index', legacyPath: '/integrations-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/profile', sourceRouteKey: 'profile/index', legacyPath: '/profile' },
  { moduleId: 'setup', canonicalPath: '/setup/profile-settings', sourceRouteKey: 'profile-settings/index', legacyPath: '/profile-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/appearance-settings', sourceRouteKey: 'appearance-settings/index', legacyPath: '/appearance-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/security-settings', sourceRouteKey: 'security-settings/index', legacyPath: '/security-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/notifications', sourceRouteKey: 'notifications/index', legacyPath: '/notifications' },
  { moduleId: 'setup', canonicalPath: '/setup/notifications-settings', sourceRouteKey: 'notifications-settings/index', legacyPath: '/notifications-settings' },
  { moduleId: 'setup', canonicalPath: '/setup/privacy-policy', sourceRouteKey: 'privacy-policy/index', legacyPath: '/privacy-policy' },
  { moduleId: 'setup', canonicalPath: '/setup/terms-and-conditions', sourceRouteKey: 'terms-and-conditions/index', legacyPath: '/terms-and-conditions' },
];
