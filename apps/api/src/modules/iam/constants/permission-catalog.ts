/**
 * @fileoverview Canonical Permission Taxonomy Registry (`domain.resource.action`)
 * @module modules/iam/constants/permission-catalog
 * @description
 * Single source of truth for Elovira CMS permissions synced to `iam_permissions`.
 * Defines granular business workflow verbs (`read`, `list`, `create`, `update`,
 * `delete`, `export`, `approve`, `assign`, `cancel`, `sign`, `close`, `reopen`,
 * `verify`, `refund`, `configure`, `manage`) plus legacy `domain:resource:action` bridges.
 */

export type PermissionSensitivity = 'STANDARD' | 'CLINICAL_PHI' | 'FINANCIAL' | 'RESTRICTED_IAM';

export interface CanonicalPermissionSpec {
  key: string;
  domain: string;
  module: string;
  resource: string;
  action: string;
  legacyKey?: string;
  sensitivity: PermissionSensitivity;
  supportsScope: boolean;
  description: string;
}

const p = (
  key: string,
  module: string,
  description: string,
  options?: {
    legacyKey?: string;
    sensitivity?: PermissionSensitivity;
    supportsScope?: boolean;
  },
): CanonicalPermissionSpec => {
  const [domain, resource, action] = key.split('.');
  return {
    key,
    domain,
    module,
    resource,
    action,
    legacyKey: options?.legacyKey,
    sensitivity: options?.sensitivity ?? 'STANDARD',
    supportsScope: options?.supportsScope ?? true,
    description,
  };
};

export const CANONICAL_PERMISSION_CATALOG: readonly CanonicalPermissionSpec[] = [
  // Patients & Portal
  p('patients.patient.read', 'Patients Directory', 'View patient demographics and chart summary', { legacyKey: 'clinic:patients:read', sensitivity: 'CLINICAL_PHI' }),
  p('patients.patient.list', 'Patients Directory', 'List and search organization patient directory', { legacyKey: 'clinic:patients:read', sensitivity: 'CLINICAL_PHI' }),
  p('patients.patient.create', 'Patients Directory', 'Register new outpatient records', { legacyKey: 'clinic:patients:write', sensitivity: 'CLINICAL_PHI' }),
  p('patients.patient.update', 'Patients Directory', 'Edit patient demographics and emergency contacts', { legacyKey: 'clinic:patients:write', sensitivity: 'CLINICAL_PHI' }),
  p('patients.patient.delete', 'Patients Directory', 'Archive or soft-delete inactive patient records', { legacyKey: 'clinic:patients:delete', sensitivity: 'CLINICAL_PHI' }),
  p('patients.patient.export', 'Patients Directory', 'Export patient demographic reports', { sensitivity: 'CLINICAL_PHI' }),
  p('patients.portal.read', 'Patient Self-Service', 'View own portal dashboard and summaries', { legacyKey: 'clinic:portal:read', sensitivity: 'CLINICAL_PHI' }),
  p('patients.portal.update', 'Patient Self-Service', 'Update own portal bookings and consents', { legacyKey: 'clinic:portal:write', sensitivity: 'CLINICAL_PHI' }),

  // Appointments & OPD Queue
  p('appointments.appointment.read', 'Appointments', 'View clinic appointment schedules', { legacyKey: 'clinic:appointments:read' }),
  p('appointments.appointment.create', 'Appointments', 'Book new patient appointments', { legacyKey: 'clinic:appointments:write' }),
  p('appointments.appointment.update', 'Appointments', 'Reschedule or check in appointments', { legacyKey: 'clinic:appointments:write' }),
  p('appointments.appointment.cancel', 'Appointments', 'Cancel scheduled consultations', { legacyKey: 'clinic:appointments:write' }),
  p('appointments.appointment.assign', 'Appointments', 'Assign or reassign practitioner slots', { legacyKey: 'clinic:appointments:write' }),
  p('queue.token.read', 'OPD Queue', 'Monitor live branch queue board and tokens', { legacyKey: 'clinic:queue:read' }),
  p('queue.token.create', 'OPD Queue', 'Generate check-in queue tokens', { legacyKey: 'clinic:queue:write' }),
  p('queue.token.manage', 'OPD Queue', 'Call, complete, skip, or cancel OPD tokens', { legacyKey: 'clinic:queue:write' }),
  p('queue.token.configure', 'OPD Queue', 'Configure queue prefixes and counters', { legacyKey: 'clinic:queue:write' }),

  // Clinical Care, EHR, Vitals, Prescriptions & Break-Glass
  p('clinical.dashboard.read', 'Clinic Dashboard', 'View organization clinic operational KPIs', { legacyKey: 'clinic:dashboard:read' }),
  p('clinical.practitioner.read', 'Practitioners', 'View doctors directory and consultation schedules', { legacyKey: 'clinic:practitioners:read' }),
  p('clinical.practitioner.manage', 'Practitioners', 'Create, update, or configure doctor schedules', { legacyKey: 'clinic:practitioners:write' }),
  p('clinical.doctor_portal.read', 'Doctor Portal', 'Access practitioner workstation analytics & inbox', { legacyKey: 'clinic:doctor-portal:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.doctor_portal.write', 'Doctor Portal', 'Triage requests and update practitioner availability', { legacyKey: 'clinic:doctor-portal:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.doctor_portal.view_all', 'Doctor Portal', 'View portals across all clinic practitioners', { sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.read', 'Clinical Encounters', 'View SOAP notes and clinical assessments', { legacyKey: 'clinic:encounters:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.create', 'Clinical Encounters', 'Start clinical consultation encounters', { legacyKey: 'clinic:encounters:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.update', 'Clinical Encounters', 'Edit active encounter documentation', { legacyKey: 'clinic:encounters:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.sign', 'Clinical Encounters', 'Electronically sign and finalize encounters', { legacyKey: 'clinic:encounters:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.close', 'Clinical Encounters', 'Close completed encounters and lock notes', { legacyKey: 'clinic:encounters:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.encounter.reopen', 'Clinical Encounters', 'Reopen finalized encounters for addendum', { legacyKey: 'clinic:encounters:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.ehr.read', 'Electronic Health Records', 'View longitudinal medical history & timeline', { legacyKey: 'clinic:ehr:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.vitals.read', 'Vitals & Triage', 'View patient vital signs and nursing observations', { legacyKey: 'clinic:vitals:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.vitals.write', 'Vitals & Triage', 'Record vital signs and triage observations', { legacyKey: 'clinic:vitals:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.diagnosis.read', 'Diagnoses', 'View ICD-10 diagnosis entries', { legacyKey: 'clinic:diagnoses:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.diagnosis.write', 'Diagnoses', 'Record and update patient diagnoses', { legacyKey: 'clinic:diagnoses:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.prescription.read', 'Prescriptions', 'View medication orders', { legacyKey: 'clinic:prescriptions:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.prescription.create', 'Prescriptions', 'Author and sign clinical prescriptions', { legacyKey: 'clinic:prescriptions:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.document.read', 'Clinical Documents', 'Read and download encrypted attachments', { legacyKey: 'clinic:documents:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.document.write', 'Clinical Documents', 'Upload clinical attachments and reports', { legacyKey: 'clinic:documents:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.form.read', 'Clinical Forms', 'View structured clinical form templates and entries', { legacyKey: 'clinic:forms:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.form.write', 'Clinical Forms', 'Submit or build structured clinical forms', { legacyKey: 'clinic:forms:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.consent.read', 'Consents', 'View signed patient consent records', { legacyKey: 'clinic:consents:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.consent.write', 'Consents', 'Capture or revoke patient consents', { legacyKey: 'clinic:consents:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.telehealth.read', 'Telehealth', 'Join and monitor teleconsultation video rooms', { legacyKey: 'clinic:telehealth:read', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.telehealth.write', 'Telehealth', 'Initiate, signal, and conclude teleconsultations', { legacyKey: 'clinic:telehealth:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.followup.write', 'Follow-Ups & Care Plans', 'Record follow-up reminders and chronic care checks', { legacyKey: 'clinic:followup:write', sensitivity: 'CLINICAL_PHI' }),
  p('clinical.procedure.read', 'Clinical Procedures', 'View standardized clinical procedure codes', { legacyKey: 'clinic:procedures:read' }),
  p('clinical.terminology.read', 'Clinical Terminology', 'Search ICD-10 & SNOMED clinical catalogs', { legacyKey: 'clinic:terminology:read' }),
  p('clinical.break_glass.activate', 'Break-Glass Emergency', 'Activate audited time-limited emergency patient access', { sensitivity: 'CLINICAL_PHI' }),
  p('clinical.break_glass.review', 'Break-Glass Emergency', 'Review and adjudicate emergency break-glass events', { sensitivity: 'RESTRICTED_IAM' }),

  // Diagnostics & Pharmacy
  p('diagnostics.lab.read', 'Laboratory', 'View laboratory catalogs and test orders', { legacyKey: 'clinic:lab:read', sensitivity: 'CLINICAL_PHI' }),
  p('diagnostics.lab.write', 'Laboratory', 'Order lab tests and upload sample results', { legacyKey: 'clinic:lab:write', sensitivity: 'CLINICAL_PHI' }),
  p('diagnostics.lab.verify', 'Laboratory', 'Verify and publish finalized laboratory reports', { legacyKey: 'clinic:lab:verify', sensitivity: 'CLINICAL_PHI' }),
  p('diagnostics.radiology.read', 'Radiology (RIS/PACS)', 'View imaging orders and DICOM studies', { legacyKey: 'clinic:radiology:read', sensitivity: 'CLINICAL_PHI' }),
  p('diagnostics.radiology.write', 'Radiology (RIS/PACS)', 'Upload DICOM files and sign radiology impressions', { legacyKey: 'clinic:radiology:write', sensitivity: 'CLINICAL_PHI' }),
  p('pharmacy.inventory.read', 'Pharmacy & Dispensary', 'View drug catalog, stock levels, batches, and POs', { legacyKey: 'clinic:pharmacy:read' }),
  p('pharmacy.inventory.write', 'Pharmacy & Dispensary', 'Dispense medications, adjust stock, and raise POs', { legacyKey: 'clinic:pharmacy:write' }),

  // Billing, Finance, Accounting & Regional GST
  p('billing.invoice.read', 'Billing & Invoices', 'View patient invoices and receipts', { legacyKey: 'clinic:invoices:read', sensitivity: 'FINANCIAL' }),
  p('billing.invoice.create', 'Billing & Invoices', 'Create invoices and capture front-desk payments', { legacyKey: 'clinic:invoices:write', sensitivity: 'FINANCIAL' }),
  p('billing.invoice.approve', 'Billing & Invoices', 'Approve discounted invoices or write-offs', { sensitivity: 'FINANCIAL' }),
  p('billing.invoice.refund', 'Billing & Invoices', 'Issue refunds and void settled payments', { sensitivity: 'FINANCIAL' }),
  p('billing.package.read', 'Service Packages', 'View clinic health & wellness packages', { legacyKey: 'clinic:packages:read' }),
  p('billing.package.write', 'Service Packages', 'Create packages and redeem member sessions', { legacyKey: 'clinic:packages:write', sensitivity: 'FINANCIAL' }),
  p('billing.tariff.read', 'Services & Tariffs', 'View consultation & procedure pricing tariffs', { legacyKey: 'clinic:tariffs:read' }),
  p('billing.tariff.write', 'Services & Tariffs', 'Configure clinical tariffs and specializations', { legacyKey: 'clinic:tariffs:write', sensitivity: 'FINANCIAL' }),
  p('finance.ledger.read', 'Finance & Claims', 'View clinic revenue, transactions, and TPA claims', { legacyKey: 'clinic:finance:read', sensitivity: 'FINANCIAL' }),
  p('finance.ledger.write', 'Finance & Claims', 'Record income, claims, and clinic expenses', { legacyKey: 'clinic:finance:write', sensitivity: 'FINANCIAL' }),
  p('accounting.gl.read', 'General Ledger', 'View chart of accounts, journals, and trial balance', { legacyKey: 'accounting:read', sensitivity: 'FINANCIAL' }),
  p('accounting.gl.write', 'General Ledger', 'Post journals and close fiscal periods', { legacyKey: 'accounting:write', sensitivity: 'FINANCIAL' }),
  p('organization.tax.read', 'Regional Tax (GST/VAT)', 'View GST/VAT tax configurations', { legacyKey: 'regional:tax:read', sensitivity: 'FINANCIAL' }),
  p('organization.tax.configure', 'Regional Tax (GST/VAT)', 'Configure GST/VAT slabs and e-invoicing', { legacyKey: 'regional:tax:write', sensitivity: 'FINANCIAL' }),
  p('reports.analytics.read', 'Analytics & Reports', 'View and export clinic operational & financial reports', { legacyKey: 'clinic:reports:read', sensitivity: 'FINANCIAL' }),

  // HR, Branches, Workspace, Security, Scheduling, Settings
  p('hr.staff.read', 'HRM & Staffing', 'View staff directory, attendance, leaves, and payroll', { legacyKey: 'clinic:staff:read' }),
  p('hr.staff.write', 'HRM & Staffing', 'Manage staff profiles, leaves, and payroll runs', { legacyKey: 'clinic:staff:write', sensitivity: 'FINANCIAL' }),
  p('organization.branch.read', 'Clinic Locations', 'View clinic branches and geographic masters', { legacyKey: 'clinic:branches:read' }),
  p('organization.branch.configure', 'Clinic Locations', 'Create and update clinic locations and geofences', { legacyKey: 'clinic:branches:write' }),
  p('organization.branding.read', 'White-Label Branding', 'View organization theme and branding assets', { legacyKey: 'branding:read' }),
  p('organization.branding.configure', 'White-Label Branding', 'Update organization logos, theme colors, and prefixes', { legacyKey: 'branding:write' }),
  p('organization.settings.read', 'System Settings', 'View organization settings and workspace status', { legacyKey: 'settings:read' }),
  p('organization.settings.configure', 'System Settings', 'Modify organization configuration and integrations', { legacyKey: 'settings:write' }),
  p('organization.localization.read', 'Localization', 'View languages, dictionaries, and currency rates', { legacyKey: 'localization:read' }),
  p('organization.localization.configure', 'Localization', 'Manage locales, translations, and active currencies', { legacyKey: 'localization:write' }),
  p('organization.metadata.read', 'Customization Studio', 'Inspect dynamic custom fields and workflows', { legacyKey: 'metadata:read' }),
  p('organization.metadata.manage', 'Customization Studio', 'Create and edit custom field schemas', { legacyKey: 'metadata:manage' }),
  p('organization.backup.read', 'Backups', 'Inspect system backup history and status', { legacyKey: 'backup:read', sensitivity: 'RESTRICTED_IAM' }),
  p('organization.backup.create', 'Backups', 'Generate and restore encrypted database backups', { legacyKey: 'backup:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip_rule.read', 'Security Ops', 'View IP access rules and anomaly alerts', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip_rule.write', 'Security Ops', 'Manage banned IPs and resolve security alerts', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.dashboard.read', 'Security Center', 'View security operations dashboard metrics and threat summaries', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.users.read', 'Security Center', 'Inspect user identities, roles, branch context, and security posture', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.activity.read', 'Security Center', 'View login history, IP history, and authentication activity timelines', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip.read', 'IP Access Control', 'View IP blocklists, CIDR rules, and block history', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip.block', 'IP Access Control', 'Block single IP addresses and CIDR ranges', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip.unblock', 'IP Access Control', 'Unblock active IP restrictions and cancel scheduled blocks', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.ip.manage', 'IP Access Control', 'Create, update, approve, and remove IP allowlist/denylist rules', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.network.read', 'Trusted Networks', 'View registered trusted clinic and office CIDR networks', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.network.manage', 'Trusted Networks', 'Register, update, approve, and retire trusted clinic networks', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.policy.read', 'Access Policies', 'View global allowlist mode and conditional network access policies', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.policy.manage', 'Access Policies', 'Configure global allowlist enforcement and conditional access policies', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.devices.read', 'Device Management', 'View registered browsers, devices, and trust posture', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.devices.manage', 'Device Management', 'Mark user devices as trusted/untrusted or revoke device trust', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.events.read', 'Suspicious Activity', 'Monitor security detection events and anomalous login activity', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('security.investigation.manage', 'Suspicious Activity', 'Investigate alerts, resolve incidents, and configure detection thresholds', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.accounts.suspend', 'Account Security', 'Temporarily suspend, lock, or require password reset on accounts', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.accounts.restore', 'Account Security', 'Restore suspended accounts and clear login failure lockouts', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.sessions.revoke', 'Session Control', 'Inspect and terminate active user sessions across devices', { legacyKey: 'security:write', sensitivity: 'RESTRICTED_IAM' }),
  p('security.audit.read', 'Security Audit Logs', 'Inspect and export persisted security and network audit logs', { legacyKey: 'security:read', sensitivity: 'RESTRICTED_IAM' }),
  p('scheduling.job.read', 'Scheduled Jobs', 'Inspect background cron jobs and execution history', { legacyKey: 'scheduling:read' }),
  p('scheduling.job.write', 'Scheduled Jobs', 'Create, trigger, or pause background cron jobs', { legacyKey: 'scheduling:write' }),
  p('scheduling.background_job.read', 'Background Queue', 'Inspect distributed background job queue and DLQ state', { legacyKey: 'jobs:read', sensitivity: 'RESTRICTED_IAM' }),
  p('scheduling.background_job.write', 'Background Queue', 'Enqueue and retry background document and report jobs', { legacyKey: 'jobs:write', sensitivity: 'RESTRICTED_IAM' }),
  p('files.asset.read', 'File Storage', 'Read stored binary asset metadata and content', { legacyKey: 'files:read', sensitivity: 'CLINICAL_PHI' }),
  p('files.asset.upload', 'File Storage', 'Upload encrypted assets to tenant storage', { legacyKey: 'files:upload', sensitivity: 'CLINICAL_PHI' }),
  p('reports.definition.read', 'Analytical Reports', 'View custom report definitions and prepared jobs', { legacyKey: 'reporting:read', sensitivity: 'FINANCIAL' }),
  p('reports.definition.write', 'Analytical Reports', 'Create custom analytical report definitions', { legacyKey: 'reporting:write', sensitivity: 'FINANCIAL' }),

  // Document, Print & Export Engine
  p('documents.document.read', 'Documents & Printing', 'List document registry entries and inspect rendered previews', { legacyKey: 'documents:read' }),
  p('documents.document.generate', 'Documents & Printing', 'Generate formatted clinical and operational documents', { legacyKey: 'documents:generate' }),
  p('documents.document.write', 'Documents & Printing', 'Create draft documents and render outputs', { legacyKey: 'documents:write' }),
  p('documents.document.print', 'Documents & Printing', 'Open print preview and invoke configured print jobs', { legacyKey: 'documents:print' }),
  p('documents.document.download', 'Documents & Printing', 'Download generated PDFs and binary document packages', { legacyKey: 'documents:download' }),
  p('documents.document.export', 'Documents & Printing', 'Export Excel (XLSX), CSV, and bulk PDF datasets', { legacyKey: 'documents:export', sensitivity: 'FINANCIAL' }),
  p('documents.document.submit', 'Documents & Printing', 'Submit submittable ledger documents', { legacyKey: 'documents:submit', sensitivity: 'FINANCIAL' }),
  p('documents.document.cancel', 'Documents & Printing', 'Cancel submitted ledger documents', { legacyKey: 'documents:cancel', sensitivity: 'FINANCIAL' }),
  p('documents.document.amend', 'Documents & Printing', 'Amend cancelled ledger documents with lineage', { legacyKey: 'documents:amend', sensitivity: 'FINANCIAL' }),
  p('documents.template.read', 'Document Templates', 'Inspect printable templates, paper presets, and branding', { legacyKey: 'documents:templates:read' }),
  p('documents.template.create', 'Document Templates', 'Create or clone document print templates', { legacyKey: 'documents:templates:create' }),
  p('documents.template.update', 'Document Templates', 'Edit document layouts, CSS, and default selections', { legacyKey: 'documents:templates:update' }),
  p('documents.template.delete', 'Document Templates', 'Archive or remove custom document templates', { legacyKey: 'documents:templates:delete' }),
  p('documents.settings.read', 'Document Settings', 'View print, paper size, PDF, and export defaults', { legacyKey: 'documents:settings:read' }),
  p('documents.settings.update', 'Document Settings', 'Modify print, paper size, branding, and export configuration', { legacyKey: 'documents:settings:update' }),
  p('documents.audit.read', 'Document Audit', 'Inspect print, PDF, and data export history logs', { legacyKey: 'documents:audit:read', sensitivity: 'RESTRICTED_IAM' }),
  p('primitives.spatial.read', 'Geofencing & Spatial', 'View branch geofence perimeters and events', { legacyKey: 'primitives:read' }),
  p('primitives.spatial.write', 'Geofencing & Spatial', 'Configure geofences and spatial rules', { legacyKey: 'primitives:write' }),
  p('notifications.template.read', 'Notifications', 'View notification templates and delivery logs', { legacyKey: 'notifications:read' }),
  p('notifications.template.manage', 'Notifications', 'Create and edit SMS/WhatsApp/Email templates', { legacyKey: 'notifications:manage' }),
  p('notifications.dispatch.send', 'Notifications', 'Dispatch manual notifications or test SMS/Email', { legacyKey: 'notifications:write' }),
  p('clinic.notifications.write', 'Notifications', 'Send clinic appointment reminders and patient outreach alerts', { legacyKey: 'clinic:notifications:write' }),
  p('notifications.inbox.read', 'Notifications', 'View personal notification inbox and unread counts', { legacyKey: 'notifications:inbox:read', supportsScope: false }),
  p('notifications.inbox.manage', 'Notifications', 'Mark personal notifications read, unread, archived, or dismissed', { legacyKey: 'notifications:inbox:manage', supportsScope: false }),
  p('notifications.preferences.manage', 'Notifications', 'Configure personal notification categories, channels, and Quiet Hours', { legacyKey: 'notifications:preferences:write', supportsScope: false }),
  p('notifications.rules.read', 'Notifications', 'Inspect tenant notification event rules and delivery monitoring logs', { legacyKey: 'notifications:rules:read' }),
  p('notifications.rules.manage', 'Notifications', 'Configure tenant notification rules, cooldowns, and retention policies', { legacyKey: 'notifications:rules:manage', sensitivity: 'RESTRICTED_IAM' }),
  p('notifications.delivery.retry', 'Notifications', 'Retry failed outbound email/SMS/WhatsApp notification deliveries', { legacyKey: 'notifications:delivery:retry', sensitivity: 'RESTRICTED_IAM' }),
  p('workspace.productivity.write', 'Workspace & Support', 'Create emails, notes, kanban tasks, and announcements', { legacyKey: 'clinic:workspace:write' }),

  // Master Data Management (MDM Center)
  p('masters.registry.read', 'Master Data Center', 'Browse the centralized Masters navigation drawer and catalog index', { legacyKey: 'reference-data:read' }),
  p('masters.registry.manage', 'Master Data Center', 'Manage custom reference tables, lookups, and MDM schema definitions', { legacyKey: 'reference-data:write' }),
  p('masters.geographic.read', 'Master Data Center', 'View Countries, States, Cities, and Pincodes reference masters'),
  p('masters.geographic.write', 'Master Data Center', 'Create and maintain Geographic hierarchy reference records'),
  p('masters.healthcare.read', 'Master Data Center', 'View Medical Specialties, Qualifications, Designations, and Departments'),
  p('masters.healthcare.write', 'Master Data Center', 'Create and maintain Healthcare workforce and credential masters'),
  p('masters.clinical.read', 'Master Data Center', 'View ICD-10 Diagnoses, Symptoms, Allergens, Blood Groups, and Procedures Catalog'),
  p('masters.clinical.write', 'Master Data Center', 'Create and maintain Clinical reference catalogs'),
  p('masters.medical_catalog.read', 'Master Data Center', 'View Medicines, Drug Categories, Dosage Forms, Routes, UOMs, and Suppliers'),
  p('masters.medical_catalog.write', 'Master Data Center', 'Create and maintain Medical and Formulary reference catalogs'),
  p('masters.laboratory.read', 'Master Data Center', 'View Lab Tests Catalog, Test Categories, Specimen Types, Reference Ranges, and Modalities'),
  p('masters.laboratory.write', 'Master Data Center', 'Configure Diagnostic Laboratory catalog items and reference ranges'),
  p('masters.financial.read', 'Master Data Center', 'View Payment Methods, Expense Categories, Tax Categories, Insurance Providers, and Currencies'),
  p('masters.financial.write', 'Master Data Center', 'Configure Financial reference masters', { sensitivity: 'FINANCIAL' }),
  p('masters.services.read', 'Master Data Center', 'View Clinical Services, Service Categories, Packages, Consultation Types, and Cancellation Reasons'),
  p('masters.services.write', 'Master Data Center', 'Configure Service and Scheduling catalog masters', { sensitivity: 'FINANCIAL' }),
  p('masters.record.archive', 'Master Data Center', 'Activate, deactivate, or archive master data records'),
  p('masters.data.import', 'Master Data Center', 'Import master data datasets via validated CSV templates'),
  p('masters.data.export', 'Master Data Center', 'Export master data catalogs to CSV'),

  // IAM, Governance, Simulator & Platform
  p('iam.user.read', 'IAM Users', 'View organization users, memberships, and role assignments', { legacyKey: 'users:read', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.user.write', 'IAM Users', 'Provision, edit, deactivate, or delete organization users', { legacyKey: 'users:write', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.role.read', 'IAM Roles', 'View role definitions, inheritance trees, and permission grants', { legacyKey: 'iam:roles:read', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.role.create', 'IAM Roles', 'Create and clone dynamic organization roles', { legacyKey: 'iam:roles:create', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.role.write', 'IAM Roles', 'Edit custom role permissions, inheritance, and status', { legacyKey: 'iam:roles:write', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.role.assign', 'IAM Roles', 'Assign context-scoped roles to organization users', { legacyKey: 'iam:users:assign-role', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.permission.read', 'IAM Governance', 'Inspect permission catalog, overrides, and field policies', { legacyKey: 'iam:read', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.permission.manage', 'IAM Governance', 'Manage overrides, delegations, ABAC, ReBAC, and field policies', { legacyKey: 'iam:manage', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.simulator.execute', 'IAM Access Simulator', 'Simulate access control evaluation for any user/context', { sensitivity: 'RESTRICTED_IAM' }),
  p('iam.api_key.read', 'Machine API Keys', 'View masked B2B integration API keys', { legacyKey: 'iam:api-keys:read', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.api_key.write', 'Machine API Keys', 'Create and revoke scoped API keys', { legacyKey: 'iam:api-keys:write', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.audit.read', 'Audit & Compliance', 'View cryptographic audit logs and IAM decision history', { legacyKey: 'audit:read', sensitivity: 'RESTRICTED_IAM' }),
  p('iam.self.read', 'Self-Service Profile', 'View own account, active sessions, and effective permissions', { legacyKey: 'iam:self:read', supportsScope: false }),
  p('iam.self.write', 'Self-Service Profile', 'Update personal profile preferences and revoke own sessions', { legacyKey: 'iam:self:write', supportsScope: false }),
  p('platform.tenant.read', 'Platform Tenancy', 'List and inspect multi-tenant partitions (SuperAdmin)', { legacyKey: 'tenancy:read', sensitivity: 'RESTRICTED_IAM', supportsScope: false }),
  p('platform.tenant.create', 'Platform Tenancy', 'Provision new clinic tenants (SuperAdmin)', { legacyKey: 'tenancy:create', sensitivity: 'RESTRICTED_IAM', supportsScope: false }),
  p('platform.tenant.impersonate', 'Platform Tenancy', 'Initiate audited support impersonation (SuperAdmin)', { legacyKey: 'iam:impersonate', sensitivity: 'RESTRICTED_IAM', supportsScope: false }),
];

/** Canonical-to-legacy and legacy-to-canonical resolution maps for zero-downtime bridge. */
export const CANONICAL_TO_LEGACY_MAP: ReadonlyMap<string, string> = new Map(
  CANONICAL_PERMISSION_CATALOG.filter((c) => Boolean(c.legacyKey)).map((c) => [c.key, c.legacyKey!]),
);

export const LEGACY_TO_CANONICAL_SET_MAP: ReadonlyMap<string, readonly string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const spec of CANONICAL_PERMISSION_CATALOG) {
    if (!spec.legacyKey) continue;
    const existing = map.get(spec.legacyKey) || [];
    existing.push(spec.key);
    map.set(spec.legacyKey, existing);
  }
  return map;
})();
