/**
 * @fileoverview Centralized Enterprise Module Registry & Category Taxonomy (20 Clinic Modules)
 * @module config/module-registry
 */

import {
  BadgeDollarSign,
  CalendarClock,
  Database,
  FileBarChart,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { CORE_CLINIC_MODULES } from './module-registry-core';
import {
  MODULE_CATEGORIES,
  OVERVIEW_DASHBOARD_ITEM,
  overviewSection,
  pickNav,
  type AppModuleDefinition,
  type ModuleCategoryId,
  type ModuleCategoryMeta,
  type ModuleColorScheme,
  type ModuleId,
} from './module-registry-types';

export {
  MODULE_CATEGORIES,
  type AppModuleDefinition,
  type ModuleCategoryId,
  type ModuleCategoryMeta,
  type ModuleColorScheme,
  type ModuleId,
};

const PLATFORM_AND_WORKFORCE_MODULES: readonly AppModuleDefinition[] = [
  {
    id: 'employee',
    title: 'Employee',
    shortDescription: 'Clinic employees, practitioners & onboarding',
    category: 'workforce',
    icon: Users,
    colors: { tileBg: 'bg-blue-500/12', iconText: 'text-blue-600 dark:text-blue-400', badgeBg: 'bg-blue-500/10' },
    defaultRoute: '/hrm/staffs',
    routePrefixes: ['/hrm/staffs'],
    requiredPermissions: ['clinic:staff:read', 'clinic:practitioners:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('employee'),
      { id: 'emp_core', sectionTitle: 'Staff & Doctors', items: [pickNav('hrm_staff'), pickNav('clinic_practitioners')] },
    ],
  },
  {
    id: 'hr-payroll',
    title: 'HR & Payroll',
    shortDescription: 'Attendance tracking, leave policies, holidays & payroll',
    category: 'workforce',
    icon: BadgeDollarSign,
    colors: { tileBg: 'bg-rose-500/12', iconText: 'text-rose-600 dark:text-rose-400', badgeBg: 'bg-rose-500/10' },
    defaultRoute: '/hrm/attendance',
    routePrefixes: ['/hrm/attendance', '/hrm/leaves', '/hrm/holidays', '/hrm/payroll', '/doctors-leaves'],
    requiredPermissions: ['clinic:staff:read', 'clinic:doctor-portal:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('hr-payroll'),
      { id: 'hr_core', sectionTitle: 'Attendance & Payroll', items: [pickNav('hrm_att'), pickNav('hrm_leaves'), pickNav('hrm_ltypes'), pickNav('hrm_hol'), pickNav('hrm_pay'), pickNav('doc_leaves')] },
    ],
  },
  {
    id: 'duty-roster',
    title: 'Duty Roster',
    shortDescription: 'Doctor schedules, clinic shifts & working hours',
    category: 'workforce',
    icon: CalendarClock,
    colors: { tileBg: 'bg-indigo-500/12', iconText: 'text-indigo-600 dark:text-indigo-400', badgeBg: 'bg-indigo-500/10' },
    defaultRoute: '/clinic/doctors/doctor-schedule',
    routePrefixes: ['/clinic/doctors/doctor-schedule', '/doctors-schedules', '/working-hours-settings'],
    requiredPermissions: ['clinic:practitioners:read', 'clinic:doctor-portal:read', 'settings:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('duty-roster'),
      { id: 'dr_core', sectionTitle: 'Rosters & Shifts', items: [pickNav('docs_sched'), pickNav('doc_schedule'), pickNav('cset_hrs')] },
    ],
  },
  {
    id: 'mis-reports',
    title: 'MIS / Reports',
    shortDescription: 'Clinical, operational & financial management reports',
    category: 'governance',
    icon: FileBarChart,
    colors: { tileBg: 'bg-violet-500/12', iconText: 'text-violet-600 dark:text-violet-400', badgeBg: 'bg-violet-500/10' },
    defaultRoute: '/appointment-report',
    routePrefixes: ['/appointment-report', '/patient-report'],
    requiredPermissions: ['clinic:reports:read', 'clinic:finance:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('mis-reports'),
      { id: 'mis_core', sectionTitle: 'Analytics & MIS', items: [pickNav('reports_group')] },
    ],
  },
  {
    id: 'logs',
    title: 'Logs',
    shortDescription: 'Security overview, IP access, audit trails & support',
    category: 'governance',
    icon: ShieldAlert,
    colors: { tileBg: 'bg-red-500/12', iconText: 'text-red-600 dark:text-red-400', badgeBg: 'bg-red-500/10' },
    defaultRoute: '/security/overview',
    routePrefixes: ['/security', '/iam/simulator', '/announcements', '/contact-messages', '/tickets', '/newsletters'],
    requiredPermissions: ['security.dashboard.read', 'security.audit.read', 'security.events.read', 'security.ip.read', 'security:read', 'audit:read', 'iam:roles:read', 'settings:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('logs'),
      { id: 'log_sec', sectionTitle: 'Security & Audit', items: [pickNav('iam_security_group'), pickNav('iam_simulator')] },
      { id: 'log_sup', sectionTitle: 'Support & Comms', items: [pickNav('support_group')] },
    ],
  },
  {
    id: 'masters',
    title: 'Masters',
    shortDescription: '37 operational, clinical, lab & financial catalogs',
    category: 'platform',
    icon: Database,
    colors: { tileBg: 'bg-blue-500/12', iconText: 'text-blue-600 dark:text-blue-400', badgeBg: 'bg-blue-500/10' },
    defaultRoute: '/masters',
    routePrefixes: ['/masters'],
    requiredPermissions: [
      'masters.registry.read', 'masters.geographic.read', 'masters.healthcare.read',
      'masters.clinical.read', 'masters.medical_catalog.read', 'masters.laboratory.read',
      'masters.financial.read', 'masters.services.read', 'clinic:branches:read',
      'clinic:practitioners:read', 'clinic:encounters:read', 'clinic:pharmacy:read',
      'clinic:lab:read', 'clinic:finance:read', 'clinic:tariffs:read',
      'clinic:packages:read', 'clinic:appointments:read', 'clinic:staff:read',
      'clinic:patients:read', 'clinic:procedures:read', 'clinic:terminology:read',
      'clinic:radiology:read', 'clinic:invoices:read', 'regional:tax:read',
      'catalog:read', 'localization:read', 'settings:read',
    ],
    permissionMode: 'any',
    sections: [
      {
        id: 'mst_overview',
        sectionTitle: 'Overview',
        items: [{ ...OVERVIEW_DASHBOARD_ITEM, id: 'masters_hub_dashboard', path: '/masters' }],
      },
    ],
  },
  {
    id: 'setup',
    title: 'Setup',
    shortDescription: 'Users, RBAC roles, branches & global configuration',
    category: 'platform',
    icon: Settings,
    colors: { tileBg: 'bg-slate-500/12', iconText: 'text-slate-700 dark:text-slate-300', badgeBg: 'bg-slate-500/10' },
    defaultRoute: '/users',
    routePrefixes: ['/users', '/roles-and-permissions', '/delete-account-request', '/clinic/locations', '/organization-settings', '/localization-settings', '/language-settings', '/prefixes-settings', '/seo-setup-settings', '/maintenance-mode-settings', '/login-and-register-settings', '/preferences-settings', '/custom-fields-settings', '/email-settings', '/email-templates-settings', '/sms-gateways-settings', '/sms-templates-settings', '/notification-governance-settings', '/gdpr-cookies-settings', '/system-backup-settings', '/database-backup-settings', '/cronjob-settings', '/storage-settings', '/clear-cache-settings', '/sitemap-settings', '/system-update', '/integrations-settings'],
    requiredPermissions: ['users:read', 'iam:roles:read', 'clinic:branches:read', 'branding:read', 'localization:read', 'metadata:read', 'notifications:read', 'notifications:rules:read', 'backup:read', 'scheduling:read', 'settings:read'],
    permissionMode: 'any',
    sections: [
      overviewSection('setup'),
      { id: 'stp_access', sectionTitle: 'Access & Locations', items: [pickNav('iam_users'), pickNav('iam_roles'), pickNav('ops_locations'), pickNav('iam_delete_req')] },
      { id: 'stp_cfg', sectionTitle: 'System & Preferences', items: [pickNav('website_settings'), pickNav('clinic_settings'), pickNav('app_settings'), pickNav('system_settings')] },
      { id: 'stp_self', sectionTitle: 'Account & Personalization', items: [pickNav('self_profile'), pickNav('self_account')] },
    ],
  },
];

export const APP_MODULE_REGISTRY: readonly AppModuleDefinition[] = [
  ...CORE_CLINIC_MODULES,
  ...PLATFORM_AND_WORKFORCE_MODULES,
];

export const MODULE_MAP: ReadonlyMap<ModuleId, AppModuleDefinition> = new Map(
  APP_MODULE_REGISTRY.map((mod) => [mod.id, mod]),
);
