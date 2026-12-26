/**
 * @fileoverview Billing, HRM, Analytics, Workspace & Administration Navigation Sections
 * @module config/navigation-sections-admin
 */

import type { NavSection } from '@/types/navigation';

export const ADMIN_NAVIGATION_SECTIONS: readonly NavSection[] = [
  {
    id: 'clinic_ops_billing',
    sectionTitle: 'Finance & Operations',
    items: [
      { id: 'ops_locations', title: 'Clinic Locations', path: '/clinic/locations', requiredPermissions: ['clinic:branches:read'] },
      { id: 'ops_services', title: 'Services & Tariffs', path: '/clinic/services', requiredPermissions: ['clinic:tariffs:read'] },
      { id: 'ops_assets', title: 'Assets & Devices', path: '/clinic/assets', requiredPermissions: ['clinic:staff:read'] },
      {
        id: 'fin_invoices',
        title: 'Invoices',
        children: [
          { id: 'inv_all', title: 'All Invoices', path: '/invoices', requiredPermissions: ['clinic:invoices:read'] },
          { id: 'inv_rec_pay', title: 'Front-Desk Payments', path: '/receptionist-payments', requiredPermissions: ['clinic:invoices:read'] },
        ],
      },
      { id: 'fin_income', title: 'Income', path: '/income', requiredPermissions: ['clinic:finance:read'] },
      { id: 'fin_payments', title: 'Payments Ledger', path: '/finance-accounts/payments', requiredPermissions: ['clinic:finance:read'] },
      { id: 'fin_txns', title: 'Transactions', path: '/finance-accounts/transactions', requiredPermissions: ['clinic:finance:read'] },
      { id: 'fin_claims', title: 'Insurance Claims', path: '/insurance-claims', requiredPermissions: ['clinic:finance:read'] },
      { id: 'fin_expenses', title: 'Expenses', path: '/expenses', requiredPermissions: ['clinic:staff:read'] },
      {
        id: 'hrm_group',
        title: 'HRM & Staffing',
        children: [
          { id: 'hrm_staff', title: 'Staffs', path: '/hrm/staffs', requiredPermissions: ['clinic:staff:read'] },
          { id: 'hrm_att', title: 'Attendance', path: '/hrm/attendance', requiredPermissions: ['clinic:staff:read'] },
          { id: 'hrm_leaves', title: 'Leaves', path: '/hrm/leaves', requiredPermissions: ['clinic:staff:read'] },
          { id: 'hrm_ltypes', title: 'Leave Types', path: '/hrm/leaves/types', requiredPermissions: ['clinic:staff:read'] },
          { id: 'hrm_hol', title: 'Holidays', path: '/hrm/holidays', requiredPermissions: ['clinic:staff:read'] },
          { id: 'hrm_pay', title: 'Payroll', path: '/hrm/payroll', requiredPermissions: ['clinic:staff:read'] },
        ],
      },
      {
        id: 'reports_group',
        title: 'Analytics & Reports',
        children: [
          { id: 'rep_appt', title: 'Appointment Report', path: '/appointment-report', requiredPermissions: ['clinic:reports:read'] },
          { id: 'rep_patient', title: 'Patient Report', path: '/patient-report', requiredPermissions: ['clinic:reports:read'] },
          { id: 'rep_inc', title: 'Income Report', path: '/income-report', requiredPermissions: ['clinic:finance:read'] },
          { id: 'rep_exp', title: 'Expense Report', path: '/expense-report', requiredPermissions: ['clinic:finance:read'] },
          { id: 'rep_pl', title: 'Profit & Loss', path: '/profit-and-loss', requiredPermissions: ['clinic:finance:read'] },
        ],
      },
    ],
  },
  {
    id: 'support_locations',
    sectionTitle: 'Support',
    items: [
      {
        id: 'support_group',
        title: 'Support Desk',
        requiredPermissions: ['clinic:dashboard:read'],
        children: [
          { id: 'sup_ann', title: 'Announcements', path: '/announcements', requiredPermissions: ['clinic:dashboard:read'] },
          { id: 'sup_msg', title: 'Contact Messages', path: '/contact-messages', requiredPermissions: ['clinic:dashboard:read'] },
          { id: 'sup_tkt', title: 'Tickets', path: '/tickets', requiredPermissions: ['clinic:dashboard:read'] },
          { id: 'sup_news', title: 'Newsletters', path: '/newsletters', requiredPermissions: ['clinic:dashboard:read'] },
        ],
      },
    ],
  },
  {
    id: 'administration_iam',
    sectionTitle: 'Administration & IAM',
    items: [
      { id: 'iam_users', title: 'Users & Access', path: '/users', requiredPermissions: ['users:read'] },
      { id: 'iam_roles', title: 'Roles & Permissions', path: '/roles-and-permissions', requiredPermissions: ['iam:roles:read'] },
      { id: 'iam_simulator', title: 'IAM Simulator & Audit', path: '/iam/simulator', requiredPermissions: ['iam:roles:read', 'iam.simulator.execute', 'audit:read'], permissionMode: 'any' },
      {
        id: 'iam_security_group',
        title: 'Security',
        children: [
          { id: 'sec_overview', title: 'Security Overview', path: '/security/overview', requiredPermissions: ['security.dashboard.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_users', title: 'User Activity', path: '/security/users', requiredPermissions: ['security.users.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_ip', title: 'IP Access Control', path: '/security/ip-access-control', requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'], permissionMode: 'any' },
          { id: 'sec_networks', title: 'Trusted Networks', path: '/security/trusted-networks', requiredPermissions: ['security.network.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_devices', title: 'Device Management', path: '/security/devices', requiredPermissions: ['security.devices.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_policies', title: 'Access Policies', path: '/security/policies', requiredPermissions: ['security.policy.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_events', title: 'Suspicious Activity', path: '/security/suspicious-activity', requiredPermissions: ['security.events.read', 'security:read'], permissionMode: 'any' },
          { id: 'sec_audit', title: 'Security Audit Logs', path: '/security/audit', requiredPermissions: ['security.audit.read', 'security:read'], permissionMode: 'any' },
        ],
      },
      { id: 'iam_delete_req', title: 'Deletion Requests', path: '/delete-account-request', requiredPermissions: ['users:read'] },
      {
        id: 'website_settings',
        title: 'Organization & Locale',
        children: [
          { id: 'set_org', title: 'Organization Branding', path: '/organization-settings', requiredPermissions: ['branding:read'] },
          { id: 'set_loc', title: 'Localization', path: '/localization-settings', requiredPermissions: ['localization:read'] },
          { id: 'set_lang', title: 'Languages', path: '/language-settings', requiredPermissions: ['localization:read'] },
          { id: 'set_pref', title: 'Prefixes', path: '/prefixes-settings', requiredPermissions: ['branding:read'] },
          { id: 'set_seo', title: 'SEO Setup', path: '/seo-setup-settings', requiredPermissions: ['branding:read'] },
          { id: 'set_maint', title: 'Maintenance Mode', path: '/maintenance-mode-settings', requiredPermissions: ['settings:read'] },
          { id: 'set_auth', title: 'Login & Register', path: '/login-and-register-settings', requiredPermissions: ['settings:read'] },
          { id: 'set_prefs', title: 'Preferences', path: '/preferences-settings', requiredPermissions: ['settings:read'] },
        ],
      },
      {
        id: 'clinic_settings',
        title: 'Clinic Settings',
        children: [
          { id: 'cset_appt', title: 'Appointment Settings', path: '/appointment-settings', requiredPermissions: ['settings:read'] },
          { id: 'cset_hrs', title: 'Working Hours', path: '/working-hours-settings', requiredPermissions: ['settings:read'] },
        ],
      },
      {
        id: 'app_settings',
        title: 'App & Metadata',
        children: [
          { id: 'aset_inv', title: 'Invoice Settings', path: '/invoice-settings', requiredPermissions: ['settings:read'] },
          { id: 'aset_itpl', title: 'Invoice Templates', path: '/invoice-templates-settings', requiredPermissions: ['settings:read'] },
          { id: 'aset_sig', title: 'Signatures', path: '/signatures-settings', requiredPermissions: ['settings:read'] },
          { id: 'aset_cf', title: 'Custom Fields', path: '/custom-fields-settings', requiredPermissions: ['metadata:read'] },
        ],
      },
      {
        id: 'documents_printing',
        title: 'Documents & Printing',
        children: [
          { id: 'doc_tpls', title: 'Document Templates', path: '/document-templates-settings', requiredPermissions: ['documents:templates:read', 'documents:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_paper', title: 'Paper Sizes', path: '/paper-sizes-settings', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_print', title: 'Print Defaults', path: '/print-defaults-settings', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_pdf', title: 'PDF Settings', path: '/pdf-settings', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_exp', title: 'Excel & CSV Settings', path: '/export-settings', requiredPermissions: ['documents:settings:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_brand', title: 'Document Branding', path: '/document-branding-settings', requiredPermissions: ['branding:read', 'documents:settings:read', 'settings:read'], permissionMode: 'any' },
          { id: 'doc_hist', title: 'Export History', path: '/export-history-settings', requiredPermissions: ['documents:audit:read', 'documents:read', 'audit:read'], permissionMode: 'any' },
        ],
      },
      {
        id: 'system_settings',
        title: 'System & Finance Config',
        children: [
          { id: 'sset_email', title: 'Email Settings', path: '/email-settings', requiredPermissions: ['settings:read'] },
          { id: 'sset_etpl', title: 'Email Templates', path: '/email-templates-settings', requiredPermissions: ['notifications:read'] },
          { id: 'sset_sms', title: 'SMS Gateways', path: '/sms-gateways-settings', requiredPermissions: ['settings:read'] },
          { id: 'sset_stpl', title: 'SMS Templates', path: '/sms-templates-settings', requiredPermissions: ['notifications:read'] },
          { id: 'sset_notif_gov', title: 'Notification Governance', path: '/notification-governance-settings', requiredPermissions: ['notifications:rules:read', 'notifications:read'], permissionMode: 'any' },
          { id: 'sset_gdpr', title: 'GDPR Cookies', path: '/gdpr-cookies-settings', requiredPermissions: ['settings:read'] },
          { id: 'fset_bank', title: 'Bank Accounts', path: '/bank-accounts-settings', requiredPermissions: ['settings:read'] },
          { id: 'oset_sysb', title: 'System Backup', path: '/system-backup-settings', requiredPermissions: ['backup:read'] },
          { id: 'oset_dbb', title: 'Database Backup', path: '/database-backup-settings', requiredPermissions: ['backup:read'] },
          { id: 'oset_ip', title: 'IP Access Control', path: '/security/ip-access-control', requiredPermissions: ['security.ip.read', 'security:read', 'settings:read'], permissionMode: 'any' },
          { id: 'oset_cron', title: 'Scheduled Jobs', path: '/cronjob-settings', requiredPermissions: ['scheduling:read', 'settings:read'], permissionMode: 'any' },
          { id: 'oset_stor', title: 'Storage Config', path: '/storage-settings', requiredPermissions: ['settings:read'] },
          { id: 'oset_cache', title: 'Clear Cache', path: '/clear-cache-settings', requiredPermissions: ['settings:read'] },
          { id: 'oset_map', title: 'Sitemap', path: '/sitemap-settings', requiredPermissions: ['settings:read'] },
          { id: 'oset_upd', title: 'System Updates', path: '/system-update', requiredPermissions: ['settings:read'] },
          { id: 'sset_int', title: 'Integrations', path: '/integrations-settings', requiredPermissions: ['settings:read'] },
        ],
      },
      { id: 'self_profile', title: 'My Profile', path: '/profile', accessPolicy: 'authenticated' },
      {
        id: 'self_account',
        title: 'Account & Security',
        children: [
          { id: 'acc_pref', title: 'Profile Settings', path: '/profile-settings', accessPolicy: 'authenticated' },
          { id: 'acc_appearance', title: 'Appearance & Personalization', path: '/appearance-settings', accessPolicy: 'authenticated' },
          { id: 'acc_sec', title: 'Security & Sessions', path: '/security-settings', accessPolicy: 'authenticated' },
          { id: 'acc_notif_center', title: 'Notification Center', path: '/notifications', accessPolicy: 'authenticated' },
          { id: 'acc_notif', title: 'Notification Preferences', path: '/notifications-settings', accessPolicy: 'authenticated' },
          { id: 'acc_priv', title: 'Privacy Policy', path: '/privacy-policy', accessPolicy: 'authenticated' },
          { id: 'acc_terms', title: 'Terms & Conditions', path: '/terms-and-conditions', accessPolicy: 'authenticated' },
        ],
      },
    ],
  },
];
