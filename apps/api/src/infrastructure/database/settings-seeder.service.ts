/**
 * @fileoverview Enterprise Settings, Templates, Sessions, Notifications, Cronjobs & Backups Seeder
 * @module infrastructure/database/settings-seeder.service
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

const TENANT_SETTINGS: Array<[string, unknown, string]> = [
  ['finance.expense_categories', [
    { id: 'cat_consumables', name: 'Medical Consumables', code: 'CONSUMABLES', status: 'Active' },
    { id: 'cat_laboratory', name: 'Laboratory Reagents', code: 'LABORATORY', status: 'Active' },
    { id: 'cat_facilities', name: 'Facility & Equipment Maintenance', code: 'FACILITIES', status: 'Active' },
    { id: 'cat_pharmacy', name: 'Pharmacy Cold-Chain Storage', code: 'PHARMACY', status: 'Active' },
    { id: 'cat_office', name: 'Administrative & Office Supplies', code: 'OFFICE', status: 'Active' },
  ], 'Operational expense categories'],
  ['finance.payment_methods', [
    { id: 'pm_card', name: 'Credit / Debit Card', createdOn: '01 Dec 2026', status: 'Active' },
    { id: 'pm_upi', name: 'UPI / Instant Bank', createdOn: '01 Dec 2026', status: 'Active' },
    { id: 'pm_cash', name: 'Cash Counter', createdOn: '01 Dec 2026', status: 'Active' },
    { id: 'pm_ins', name: 'TPA Insurance Settlement', createdOn: '01 Dec 2026', status: 'Active' },
  ], 'Accepted clinic tender methods'],
  ['finance.bank_accounts', [
    { id: 'ba_01', accountHolderName: 'Elovira Healthcare LLC', bankName: 'JPMorgan Chase Bank', branch: 'Manhattan Medical Plaza', accountNumber: '****4482', abaNumber: '021000021', status: 'Active' },
    { id: 'ba_02', accountHolderName: 'Elovira Diagnostics Trust', bankName: 'Citibank Corporate Treasury', branch: 'Downtown Financial Hub', accountNumber: '****9910', abaNumber: '021000089', status: 'Active' },
  ], 'Settlement bank accounts'],
  ['app.invoice_settings', {
    invoiceImage: '',
    invoicePrefix: 'INV-',
    invoiceRoundoff: 'None',
    roundoffEnabled: true,
    showCompanyDetails: true,
    invoiceTerms: 'Invoices are payable within 14 calendar days of consultation. Please reference your Patient MRN on wire transfers.',
  }, 'Invoice numbering and footer configuration'],
  ['app.invoice_templates', [
    { id: 'itpl_01', title: 'Classic Clinical Blue', thumbnail: '', fullImage: '', isStarred: true },
    { id: 'itpl_02', title: 'Modern Minimal Receipt', thumbnail: '', fullImage: '', isStarred: false },
    { id: 'itpl_03', title: 'Insurance Claim Detailed', thumbnail: '', fullImage: '', isStarred: false },
    { id: 'itpl_04', title: 'Compact Outpatient Slip', thumbnail: '', fullImage: '', isStarred: false },
  ], 'Invoice layout templates'],
  ['app.signatures', [
    { id: 'sig_01', name: 'Dr. Marcus Smith (CMO)', image: '', isDefault: true, status: 'Active' },
    { id: 'sig_02', name: 'Elena Rostova (RPh)', image: '', isDefault: false, status: 'Active' },
  ], 'Authorized clinical signatures'],
  ['clinic.appointment_settings', {
    autoNotifyUpcoming: true,
    weekendRemindersOnFriday: true,
    autoCancelOnNoOrCancel: false,
    automaticReminders: [
      { id: 'ar_01', type: 'Email', template: 'Appointment Confirmation', daysBefore: '01' },
      { id: 'ar_02', type: 'SMS', template: 'Appointment Reminder', daysBefore: '01' },
    ],
    smsReminderTemplate: 'Appointment Reminder',
    emailReminderTemplate: 'Appointment Reminder',
    sendReminderOnNewBooking: true,
    bookingReminderType: 'Email',
    bookingReminderTemplate: 'Appointment Confirmation',
  }, 'Appointment booking and reminder policies'],
  ['clinic.working_hours', {
    productiveTime: '08:00',
    workingDays: [
      { day: 'Monday', isEnabled: true, startTime: '08:00 AM', endTime: '06:00 PM' },
      { day: 'Tuesday', isEnabled: true, startTime: '08:00 AM', endTime: '06:00 PM' },
      { day: 'Wednesday', isEnabled: true, startTime: '08:00 AM', endTime: '06:00 PM' },
      { day: 'Thursday', isEnabled: true, startTime: '08:00 AM', endTime: '06:00 PM' },
      { day: 'Friday', isEnabled: true, startTime: '08:00 AM', endTime: '05:00 PM' },
      { day: 'Saturday', isEnabled: true, startTime: '09:00 AM', endTime: '02:00 PM' },
      { day: 'Sunday', isEnabled: false, startTime: '09:00 AM', endTime: '01:00 PM' },
    ],
    breakHours: [
      { id: 'bh_01', title: 'Morning Clinical Huddle', startTime: '10:30 AM', endTime: '10:45 AM' },
    ],
    lunchDuration: '45 Mins',
    lunchTime: '01:00 PM',
  }, 'Clinic standard operating hours'],
  ['clinic.cancellation_reasons', [
    { id: 'cr_01', reason: 'Patient schedule conflict', createdOn: '01 Dec 2026', isRequired: true, status: 'Active' },
    { id: 'cr_02', reason: 'Physician called to emergency consultation', createdOn: '01 Dec 2026', isRequired: true, status: 'Active' },
    { id: 'cr_03', reason: 'Duplicate appointment booking', createdOn: '01 Dec 2026', isRequired: false, status: 'Active' },
  ], 'Standard appointment cancellation reasons'],
  ['account.integrations', [
    { id: 'int_smtp', name: 'Mailpit / SMTP Relay', description: 'Transactional email delivery for patient reminders and receipts.', icon: 'mail-icon', isEnabled: true, connectedAccount: 'smtp://mailpit:1025', clientId: 'elovira-smtp-relay', webhookUrl: 'https://api.elovira.dev/webhooks/email' },
    { id: 'int_dicom', name: 'Orthanc DICOM PACS Server', description: 'Encrypted medical imaging storage and DICOM Part 10 ingestion.', icon: 'calender-icon', isEnabled: true, connectedAccount: 'orthanc@pacs.elovira.dev', clientId: 'elovira-pacs-orthanc', webhookUrl: 'https://api.elovira.dev/pacs/webhook' },
    { id: 'int_whatsapp', name: 'WhatsApp Cloud Business API', description: 'Automated queue token and appointment alerts.', icon: 'mail-icon', isEnabled: true, connectedAccount: 'alerts@whatsapp.elovira.dev', clientId: 'elovira-wa-cloud', webhookUrl: 'https://api.elovira.dev/webhooks/whatsapp' },
    { id: 'int_stripe', name: 'Stripe Clinical Payments', description: 'PCI-DSS tokenized card settlements and refunds.', icon: 'calender-icon', isEnabled: true, connectedAccount: 'treasury@elovira.dev', clientId: 'elovira-stripe-pos', webhookUrl: 'https://api.elovira.dev/webhooks/stripe' },
  ], 'External clinical system integrations'],
  ['account.notifications', [
    { id: 'an_01', title: 'New Appointment Bookings', description: 'Notify immediately when a patient schedules or requests a consultation.', icon: 'calendar-time', email: true, sms: true, inApp: true },
    { id: 'an_02', title: 'Critical Lab & Vitals Alerts', description: 'Immediate clinical escalation for abnormal lab results and vitals thresholds.', icon: 'activity-heartbeat', email: true, sms: true, inApp: true },
    { id: 'an_03', title: 'Pharmacy Low Stock Warnings', description: 'Alert dispensary staff when formulary medications approach reorder point.', icon: 'alert-octagon', email: true, sms: false, inApp: true },
    { id: 'an_04', title: 'Invoice Payment Receipts', description: 'Confirmation when patient payments or insurance settlements clear.', icon: 'file-dollar', email: true, sms: false, inApp: true },
  ], 'Default notification channel matrix'],
  ['system.gdpr_cookies', {
    cookiesPosition: 'Bottom',
    agreeButtonText: 'Accept Essential',
    declineButtonText: 'Manage Preferences',
    showDeclineButton: true,
    linksForCookiesPage: '/privacy-policy',
    cookiesContentText: 'Elovira Clinical Management uses strictly necessary session cookies and encrypted audit tokens to safeguard HIPAA & GDPR clinical privacy.',
  }, 'Cookie and HIPAA consent banner configuration'],
  ['system.sitemap', [
    { id: 'sm_01', url: 'https://clinic.elovira.dev', filename: 'sitemap-index.xml', lastGenerated: '01 Dec 2026', pagesCount: 28 },
    { id: 'sm_02', url: 'https://clinic.elovira.dev/departments', filename: 'sitemap-departments.xml', lastGenerated: '05 Dec 2026', pagesCount: 14 },
  ], 'Public SEO sitemap registry'],
  ['system.cronjob_config', {
    cronLink: 'https://api.elovira.dev/scheduling/tasks',
    executionInterval: '30 Minutes, 1 Day',
    lastRun: '02:00 UTC (Verified)',
    nextRun: '02:00 UTC (+1 Day)',
    status: 'Active',
  }, 'Scheduler automation endpoint and interval configuration'],
  ['system.update_info', {
    currentVersion: '4.2.0',
    latestVersion: '4.2.0',
    lastChecked: '09 Dec 2026',
    isUpToDate: true,
    purchaseKey: 'ELOVIRA-ENT-2026-RLS-KMS',
    userName: 'Elovira Clinical Organization',
    changelog: [
      {
        version: 'Version 4.2.0',
        date: '01 Dec 2026',
        notes: [
          'Enforced PostgreSQL Row-Level Security (RLS) across all clinical and financial tables.',
          'Enabled Orthanc RIS/PACS DICOM indexing and AES-256-GCM envelope encryption.',
          'Unified clinic management APIs with WebRTC telehealth and omnichannel gateway alerts.',
        ],
      },
      {
        version: 'Version 4.1.0',
        date: '15 Nov 2026',
        notes: [
          'Added multi-branch geo-fenced clinical attendance and asset inventory workflows.',
          'Introduced encrypted database snapshot verification and restore drills.',
        ],
      },
    ],
  }, 'Platform version and patch status'],
  ['website.social_auth', [
    { id: 'sa_google', name: 'Google Workspace OAuth', description: 'Federated clinician and patient sign-in with Google Workspace OAuth 2.0.', icon: 'google', clientId: 'elovira-oauth-google', clientSecret: '', callbackUrl: 'https://clinic.elovira.dev/auth/google/callback', isEnabled: true },
    { id: 'sa_azure', name: 'Microsoft Entra ID (SSO)', description: 'Enterprise SAML / OIDC single sign-on via Microsoft Entra ID.', icon: 'sso', clientId: 'elovira-sso-entra', clientSecret: '', callbackUrl: 'https://clinic.elovira.dev/auth/sso/callback', isEnabled: true },
  ], 'SSO and external identity providers'],
  ['website.maintenance', {
    image: '',
    description: 'Elovira Clinical Platform is performing scheduled database maintenance and will resume shortly.',
    isEnabled: false,
  }, 'Maintenance mode state'],
  ['website.preferences', [
    { id: 'pref_dark', title: 'Allow Light/Dark Theme Switch', isEnabled: true },
    { id: 'pref_kiosk', title: 'Enable Lobby Self Check-In Kiosk', isEnabled: true },
    { id: 'pref_telehealth', title: 'Enable WebRTC Video Consultations', isEnabled: true },
    { id: 'pref_appointments', title: 'Online Patient Appointment Self-Booking', isEnabled: true },
    { id: 'pref_pharmacy', title: 'Outpatient Pharmacy Dispensing Workflow', isEnabled: true },
    { id: 'pref_lab', title: 'Clinical Diagnostic Laboratory Portal', isEnabled: true },
  ], 'Portal feature preferences'],
  ['website.prefixes', {
    doctor: 'DOC -',
    patient: 'MRN -',
    appointment: 'APT -',
    staff: 'STF -',
    invoice: 'INV -',
    bill: 'BIL -',
    prescription: 'RX -',
    payment: 'PMT -',
  }, 'Clinical record numbering prefixes'],
  ['website.queue_token_prefix', {
    tokenPrefix: 'T-',
    showTokenPrefixOnDisplay: true,
    announceTokenViaVoice: true,
    announcementLanguage: 'English',
  }, 'OPD queue token formatting'],
  ['website.seo', {
    metaTitle: 'Elovira — Enterprise Clinical Management System',
    metaDescription: 'Enterprise multi-tenant outpatient clinic management, EHR, pharmacy, diagnostics laboratory, and clinical billing platform.',
    keywords: 'clinical management system, EHR, outpatient clinic, telemedicine, pharmacy, laboratory',
    ogTitle: 'Elovira Clinical Platform',
    ogDescription: 'Unified multi-branch clinic operations, patient portal, and medical workflows.',
    ogImage: '',
  }, 'SEO metadata settings'],
];

@Injectable()
export class SettingsSeederService {
  private readonly logger = new Logger(SettingsSeederService.name);

  async seedSettingsAndSystem(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[SettingsSeeder] Seeding system settings, templates, sessions, notifications & backups...`);

    for (const [key, value, desc] of TENANT_SETTINGS) {
      await client.query(
        `INSERT INTO system_settings (id, tenant_id, key, value, is_encrypted, description, updated_at)
         VALUES (gen_random_uuid(), $1, $2, $3::jsonb, false, $4, NOW())
         ON CONFLICT (tenant_id, key) DO UPDATE SET value = EXCLUDED.value, description = EXCLUDED.description`,
        [tenantId, key, JSON.stringify(value), desc],
      );
    }

    await client.query(`
      INSERT INTO notification_templates (id, name, channel, subject_template, body_template, variables, is_active, tenant_id)
      VALUES
        ('ntpl_appt_email', 'Appointment Confirmation', 'email', 'Appointment Confirmed — {{date}}', 'Dear {{patientName}}, your visit with {{doctorName}} is confirmed for {{date}} at {{branch}}.', '{"patientName","doctorName","date","branch"}', true, $1),
        ('ntpl_rem_email', 'Appointment Reminder', 'email', 'Upcoming Consultation Reminder — {{date}}', 'Hello {{patientName}}, reminder of your scheduled consultation with {{doctorName}} on {{date}}.', '{"patientName","doctorName","date"}', true, $1),
        ('ntpl_lab_email', 'Lab Results Ready', 'email', 'Your Diagnostic Lab Results Are Ready', 'Hello {{patientName}}, verified lab report for {{testName}} is now available in your portal.', '{"patientName","testName"}', true, $1),
        ('ntpl_rx_sms', 'Prescription Ready SMS', 'sms', NULL, 'Elovira Pharmacy: Rx {{rxNumber}} is ready for pickup at Counter A.', '{"rxNumber"}', true, $1),
        ('ntpl_queue_sms', 'Queue Token Called SMS', 'sms', NULL, 'Token {{tokenNumber}}: Please proceed to {{roomNumber}} for your consultation.', '{"tokenNumber","roomNumber"}', true, $1),
        ('ntpl_rem_sms', 'Appointment Reminder SMS', 'sms', NULL, 'Elovira Clinic: Reminder for {{patientName}} on {{date}} with {{doctorName}}.', '{"patientName","date","doctorName"}', true, $1)
      ON CONFLICT (id) DO UPDATE
      SET name = EXCLUDED.name,
          channel = EXCLUDED.channel,
          subject_template = EXCLUDED.subject_template,
          body_template = EXCLUDED.body_template,
          variables = EXCLUDED.variables,
          is_active = EXCLUDED.is_active;
    `, [tenantId]);

    await client.query(`
      INSERT INTO scheduled_tasks (id, name, cron_expression, target_service, action, payload, timezone, is_active, tenant_id)
      VALUES
        ('cron_daily_backup', 'Nightly Encrypted Database Snapshot', '0 2 * * *', 'BackupService', 'createSnapshot', '{"type":"full"}'::jsonb, 'UTC', true, $1),
        ('cron_appt_reminders', '24h Appointment SMS/Email Reminders', '*/30 * * * *', 'NotificationsService', 'dispatchReminders', '{"windowHours":24}'::jsonb, 'UTC', true, $1),
        ('cron_pharmacy_expiry', 'Medication Batch Expiry Audit', '0 6 * * *', 'PharmacyService', 'scanExpiryAlerts', '{"daysThreshold":30}'::jsonb, 'UTC', true, $1),
        ('cron_audit_seal', 'Cryptographic Hash Chain Integrity Check', '0 * * * *', 'HashChainService', 'verifyChain', '{}'::jsonb, 'UTC', true, $1)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO backup_snapshots (id, name, type, status, size_bytes, checksum_sha256, destination_url, tenant_id, verified_at)
      VALUES
        ('bkp_2026_01', 'elovira-nightly-2026-12-08.sql.enc', 'full', 'verified', 48234496, 'a4f8b92c11d4e7018c72e11b90aa45f2c091882a3d4e5f6a7b8c9d0e1f2a3b4c', 'backups/system/2026-12-08.sql.enc', $1, NOW() - INTERVAL '1 day'),
        ('bkp_2026_02', 'elovira-incremental-2026-12-09.sql.enc', 'incremental', 'completed', 8192000, 'b7e1c23d44a5f6129d83f22c01bb56e3d102993b4e5f6a7b8c9d0e1f2a3b4c5d', 'backups/system/2026-12-09.sql.enc', $1, NULL)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO user_devices (id, tenant_id, user_id, device_fingerprint, device_name, ip_address, city, country, trusted, last_active_at)
      VALUES
        ('dev_admin_01', $1, 'usr_superadmin_system', 'fp_chrome_win_admin', 'Chrome 131 · Windows 11 Workstation', '192.168.10.12', 'New York', 'USA', true, NOW()),
        ('dev_doc_01', $1, 'usr_doctor_smith', 'fp_safari_mac_smith', 'Safari 18 · MacBook Pro Clinic Wing', '192.168.10.24', 'New York', 'USA', true, NOW() - INTERVAL '15 minutes'),
        ('dev_nurse_01', $1, 'usr_nurse_sarah', 'fp_ipad_ward_a', 'iPadOS · Nurse Station Tablet A2', '192.168.10.41', 'New York', 'USA', true, NOW() - INTERVAL '5 minutes'),
        ('dev_pharm_01', $1, 'usr_pharmacist_elena', 'fp_edge_dispensary', 'Edge · Central Dispensary Terminal', '192.168.10.55', 'New York', 'USA', true, NOW() - INTERVAL '8 minutes'),
        ('dev_pat_01', $1, 'usr_patient_eleanor', 'fp_ios_patient', 'Mobile Safari · iPhone 16', '72.14.198.45', 'New York', 'USA', true, NOW() - INTERVAL '1 hour')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO user_notifications (id, recipient_id, channel, title, body, is_read, tenant_id, data)
      VALUES
        ('un_adm_01', 'usr_superadmin_system', 'in_app', 'Dr. Marcus Smith', 'Updated the cardiology surgery schedule for Room 101.', false, $1, '{"category":"schedule"}'::jsonb),
        ('un_adm_02', 'usr_superadmin_system', 'in_app', 'Central Pharmacy', 'Omeprazole 20mg batch LOT-OMP-2026B expires in 4 days.', false, $1, '{"category":"pharmacy"}'::jsonb),
        ('un_adm_03', 'usr_superadmin_system', 'in_app', 'Eleanor Vance', 'Booked follow-up cardiology teleconsultation.', true, $1, '{"category":"appointment"}'::jsonb),
        ('un_doc_01', 'usr_doctor_smith', 'in_app', 'Lab Results Ready', 'Lipid panel verified for Eleanor Vance (LDL 98 mg/dL).', false, $1, '{"category":"lab"}'::jsonb),
        ('un_doc_02', 'usr_doctor_smith', 'in_app', 'New Appointment Request', 'Robert Taylor requested pre-operative cardiac clearance.', false, $1, '{"category":"appointment"}'::jsonb),
        ('un_nur_01', 'usr_nurse_sarah', 'in_app', 'Critical Vitals Alert', 'James Wilson recorded BP 138/88 mmHg — monitor follow-up.', false, $1, '{"category":"vitals"}'::jsonb),
        ('un_pha_01', 'usr_pharmacist_elena', 'in_app', 'New Prescription Issued', 'Dr. Sarah Chen issued Rx-2026-0002 (Metformin 850mg) for dispensing.', false, $1, '{"category":"prescription"}'::jsonb),
        ('un_rec_01', 'usr_receptionist_john', 'in_app', 'Lobby Check-In Queue', 'Token T-102 (Sophia Martinez) checked in for Dermatology.', false, $1, '{"category":"queue"}'::jsonb),
        ('un_pat_01', 'usr_patient_eleanor', 'in_app', 'Dr. Marcus Smith', 'Your Lipid Panel results and 12-Lead ECG report are ready to download.', false, $1, '{"category":"report"}'::jsonb)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO reg_tax_rules (id, tenant_id, rule_name, country_code, tax_type, rate, is_inter_state, is_reverse_charge, hsn_sac_code)
      VALUES
        ('tax_gst_0', $1, 'Clinical Consultations Exempt', 'IN', 'GST', 0.0000, false, false, '999311'),
        ('tax_gst_5', $1, 'Essential Medicines GST 5%', 'IN', 'GST', 0.0500, false, false, '300490'),
        ('tax_gst_12', $1, 'Diagnostic Lab Panels GST 12%', 'IN', 'GST', 0.1200, false, false, '999316'),
        ('tax_vat_us', $1, 'Medical Equipment Retail Tax', 'US', 'SALES_TAX', 0.0887, false, false, '901890')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO custom_field_definitions (id, entity_type, field_name, label, field_type, is_required, options, tenant_id, status)
      VALUES
        ('cf_pat_ins', 'PATIENT', 'insurance_tier', 'Insurance Network Tier', 'SELECT', false, '["Gold PPO","Silver HMO","Medicare","Self-Pay"]'::jsonb, $1, 'Active'),
        ('cf_pat_pref', 'PATIENT', 'preferred_pharmacy', 'Preferred External Pharmacy', 'TEXT', false, '[]'::jsonb, $1, 'Active'),
        ('cf_apt_lang', 'APPOINTMENT', 'interpreter_language', 'Interpreter Language Required', 'SELECT', false, '["None","Spanish","Arabic","French"]'::jsonb, $1, 'Active')
      ON CONFLICT (tenant_id, entity_type, field_name) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[SettingsSeeder] Seeded system settings, templates, sessions, notifications & backups.`);
  }
}
