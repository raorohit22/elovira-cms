/**
 * @fileoverview CMS Content, Geographic, Support & Workspace Productivity Seeder
 * @module infrastructure/database/cms-workspace-seeder.service
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class CmsWorkspaceSeederService {
  private readonly logger = new Logger(CmsWorkspaceSeederService.name);

  async seedCmsAndWorkspace(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[CmsWorkspaceSeeder] Seeding CMS, Geo, Support & Workspace datasets for '${tenantId}'...`);

    await client.query(`
      INSERT INTO cln_specializations (id, tenant_id, name, description, status)
      VALUES
        ('spec_cardiology', $1, 'Cardiology', 'Cardiovascular health, coronary screening, echocardiography, and arrhythmia care.', 'Active'),
        ('spec_internal_med', $1, 'Internal Medicine', 'Comprehensive adult preventive care, chronic disease management, and diagnostics.', 'Active'),
        ('spec_dermatology', $1, 'Dermatology', 'Cutaneous diagnosis, allergy scratch testing, and clinical dermatology.', 'Active'),
        ('spec_pediatrics', $1, 'Pediatrics', 'Infant, child, and adolescent preventive wellness and immunizations.', 'Active'),
        ('spec_orthopedics', $1, 'Orthopedics', 'Musculoskeletal injury evaluation, fracture management, and joint care.', 'Active'),
        ('spec_neurology', $1, 'Neurology', 'Cerebrovascular disorders, migraine management, and neuromuscular consultations.', 'Active'),
        ('spec_radiology', $1, 'Radiology', 'Diagnostic medical imaging, X-Ray, MRI, CT, and ultrasound interpretation.', 'Active'),
        ('spec_pathology', $1, 'Pathology', 'Laboratory diagnostics, hematology, microbiology, and biopsy analysis.', 'Active')
      ON CONFLICT (tenant_id, name) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_countries (id, tenant_id, code, name, flag_code, status)
      VALUES
        ('cnt_us', $1, 'US', 'USA', 'us', 'Active'),
        ('cnt_ca', $1, 'CA', 'Canada', 'ca', 'Active'),
        ('cnt_uk', $1, 'UK', 'UK', 'uk', 'Active'),
        ('cnt_de', $1, 'DE', 'Germany', 'de', 'Active'),
        ('cnt_in', $1, 'IN', 'India', 'in', 'Active'),
        ('cnt_au', $1, 'AU', 'Australia', 'au', 'Active')
      ON CONFLICT (tenant_id, code) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_states (id, tenant_id, country_code, name, status)
      VALUES
        ('stt_ny', $1, 'US', 'New York', 'Active'),
        ('stt_ca', $1, 'US', 'California', 'Active'),
        ('stt_on', $1, 'CA', 'Ontario', 'Active'),
        ('stt_en', $1, 'UK', 'England', 'Active'),
        ('stt_mh', $1, 'IN', 'Maharashtra', 'Active'),
        ('stt_dl', $1, 'IN', 'Delhi NCR', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_cities (id, tenant_id, country_code, state_name, name, status)
      VALUES
        ('cty_nyc', $1, 'US', 'New York', 'New York City', 'Active'),
        ('cty_sf', $1, 'US', 'California', 'San Francisco', 'Active'),
        ('cty_tor', $1, 'CA', 'Ontario', 'Toronto', 'Active'),
        ('cty_lon', $1, 'UK', 'England', 'London', 'Active'),
        ('cty_mum', $1, 'IN', 'Maharashtra', 'Mumbai', 'Active'),
        ('cty_del', $1, 'IN', 'Delhi NCR', 'New Delhi', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_blog_categories (id, tenant_id, name, slug, description, status)
      VALUES
        ('bcat_01', $1, 'Preventive Care', 'preventive-care', 'Early screening and wellness habits', 'Active'),
        ('bcat_02', $1, 'Cardiology', 'cardiology', 'Heart health, cholesterol and blood pressure guidance', 'Active'),
        ('bcat_03', $1, 'Nutrition', 'nutrition', 'Evidence-based clinical dietary guides', 'Active'),
        ('bcat_04', $1, 'Chronic Care', 'chronic-care', 'Diabetes and hypertension long-term care', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_blogs (id, tenant_id, title, slug, category, excerpt, content, tags, author_name, author_role, status)
      VALUES
        ('blog_01', $1, 'Health First: Preventive Cardiology Checklists', 'health-first-preventive-cardiology', 'Cardiology', 'Regular lipid profiling, blood pressure tracking, and annual ECG assessments catch risk early.', 'Preventive cardiovascular medicine combines lifestyle nutrition, structured aerobic exercise, sleep hygiene, and timely diagnostic screenings so patients maintain arterial longevity.', '{"Preventive Care","Cardiology"}', 'Dr. Marcus Smith', 'Chief Cardiologist', 'Published'),
        ('blog_02', $1, 'Glycemic Control & Balanced Nutrition for Type-2 Diabetes', 'glycemic-control-balanced-nutrition', 'Nutrition', 'Evidence-based meal sequencing and HbA1c monitoring improve daily energy and vascular protection.', 'Pairing high-fiber non-starchy vegetables with lean proteins moderates post-prandial glucose excursions alongside physician-guided Metformin therapy and quarterly HbA1c tracking.', '{"Nutrition","Diabetes Care"}', 'Dr. Sarah Chen', 'Consultant Internist', 'Published'),
        ('blog_03', $1, 'Telehealth Preparation: Making Every Virtual Visit Count', 'telehealth-preparation-guide', 'Preventive Care', 'Check home blood pressure, pulse oximetry, and current medications before joining your video room.', 'Preparing recent home vitals measurements and an updated medication list ensures your clinician can optimize your care plan efficiently during a remote consultation.', '{"Telehealth","Wellness"}', 'Dr. Emily Williams', 'Senior Consultant', 'Published')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_blog_comments (id, tenant_id, blog_id, author_name, author_email, comment, status)
      VALUES
        ('bcmt_01', $1, 'blog_01', 'Eleanor Vance', 'patient@elovira.dev', 'Very clear guide — helped me prepare questions before my annual lipid check.', 'Published'),
        ('bcmt_02', $1, 'blog_02', 'James Wilson', 'james.wilson@elovira.dev', 'Tracking post-meal glucose alongside my clinic visits has made a huge difference.', 'Published')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_faqs (id, tenant_id, question, answer, category, sort_order, status)
      VALUES
        ('faq_01', $1, 'What services does Elovira Clinic offer?', 'We provide outpatient consultations, preventive health packages, clinical pathology, RIS/PACS imaging, pharmacy dispensing, and HIPAA-compliant teleconsultations.', 'General', 1, 'Active'),
        ('faq_02', $1, 'Do you support walk-in OPD queue tokens?', 'Yes, walk-in patients can check in at our front desk or self-service Lobby Kiosk to receive an instant queue token.', 'General', 2, 'Active'),
        ('faq_03', $1, 'How do I join a scheduled telehealth consultation?', 'Open Appointments in your Patient Portal and click Join Video Room when your clinician opens the consultation.', 'Telehealth', 3, 'Active'),
        ('faq_04', $1, 'Are diagnostic laboratory reports available online?', 'Verified lab results and radiology reports automatically appear in your Patient Health Reports vault with PDF download.', 'Diagnostics', 4, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_pages (id, tenant_id, title, slug, meta_description, location, language, content, status)
      VALUES
        ('page_01', $1, 'Home', 'home', 'Elovira Enterprise Clinical Management System Home', 'Top Menu', 'English', 'Welcome to Elovira Clinical Management System — integrated EHR, pharmacy, diagnostics, and telehealth.', 'Active'),
        ('page_02', $1, 'Specializations', 'specializations', 'Clinical departments and specialist physicians', 'Top Menu', 'English', 'Browse specialist physicians across Cardiology, Internal Medicine, Dermatology, and Pediatrics.', 'Active'),
        ('page_03', $1, 'Privacy & HIPAA Notice', 'privacy-policy', 'Clinic privacy policy and consent directives', 'Footer', 'English', 'All electronic health records are protected with row-level tenant isolation and envelope encryption.', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_testimonials (id, tenant_id, customer_name, country_code, country_name, email, comment, rating, status)
      VALUES
        ('test_01', $1, 'Eleanor Vance', 'US', 'USA', 'patient@elovira.dev', 'Outstanding cardiology care and instant access to lab reports right inside the Patient Portal.', 5, 'Active'),
        ('test_02', $1, 'James Wilson', 'CA', 'Canada', 'james.wilson@elovira.dev', 'Zero wait time with the self-service kiosk check-in and smooth pharmacy pickup.', 5, 'Active'),
        ('test_03', $1, 'Sophia Martinez', 'UK', 'UK', 'sophia.m@elovira.dev', 'Dr. Williams and the nursing staff were attentive, clear, and deeply professional.', 5, 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_gallery_items (id, tenant_id, title, category, image_url)
      VALUES
        ('gal_01', $1, 'Outpatient Consultation Suite', 'Facilities', '/src/assets/img/gallery/gallery-01.jpg'),
        ('gal_02', $1, 'Digital Radiology & MRI Wing', 'Diagnostics', '/src/assets/img/gallery/gallery-03.jpg'),
        ('gal_03', $1, 'Central Automated Pharmacy', 'Pharmacy', '/src/assets/img/gallery/gallery-04.jpg'),
        ('gal_04', $1, 'Clinical Pathology Lab', 'Diagnostics', '/src/assets/img/gallery/gallery-06.jpg')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cms_pricing_plans (id, tenant_id, name, tagline, monthly_price, yearly_price, original_monthly_price, discount_badge, is_popular, button_variant, button_text, features_json, sort_order)
      VALUES
        ('plan_basic', $1, 'Basic Clinic', 'Ideal for single-doctor outpatient practices', 0, 0, NULL, NULL, false, 'outline', 'Current Plan', '[{"title":"Patient registration & OPD queue","isIncluded":true},{"title":"Electronic medical records (EHR)","isIncluded":true},{"title":"Pharmacy & lab module","isIncluded":false}]'::jsonb, 1),
        ('plan_pro', $1, 'Clinical Pro', 'Complete multi-specialty clinic operations', 79, 790, 95, 'Save 15%', true, 'primary', 'Choose Plan', '[{"title":"Unlimited appointments & telehealth","isIncluded":true},{"title":"Pharmacy, lab & RIS/PACS imaging","isIncluded":true},{"title":"Role-based staff portals","isIncluded":true}]'::jsonb, 2),
        ('plan_ent', $1, 'Enterprise Multi-Site', 'Multi-branch compliance, RLS & white-label studio', 149, 1490, 179, 'Save 17%', false, 'outline', 'Contact Sales', '[{"title":"Multi-branch geofencing & analytics","isIncluded":true},{"title":"KMS encryption & audit hash chain","isIncluded":true},{"title":"Custom fields & white labelling","isIncluded":true}]'::jsonb, 3)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO sup_announcements (id, tenant_id, title, content, announcement_type, status)
      VALUES
        ('ann_01', $1, 'Flu & Booster Immunization Drive', 'Annual seasonal immunization clinic operating Mon-Sat at Main Clinic Reception Desk A.', 'Service Update', 'Active'),
        ('ann_02', $1, 'EHR & PACS Encryption Key Rotation Complete', 'Zero-downtime envelope encryption key verification completed successfully across all tenants.', 'System Update', 'Active'),
        ('ann_03', $1, 'Updated Lab Phlebotomy Hours', 'Morning blood draw counters now open at 07:00 AM daily for fasting lipid & HbA1c panels.', 'Internal Notice', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO sup_contact_messages (id, tenant_id, name, phone, email, message, status)
      VALUES
        ('cmsg_01', $1, 'Robert Taylor', '+1 555 210 9981', 'robert.taylor@elovira.dev', 'Need a copy of my pre-operative cardiac clearance letter before Thursday.', 'Open'),
        ('cmsg_02', $1, 'Alberto Ripley', '+1 555 344 1122', 'alberto.ripley@elovira.dev', 'How do I add my updated BlueShield insurance policy number to my portal?', 'Resolved')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO sup_newsletters (id, tenant_id, email, status)
      VALUES
        ('nl_01', $1, 'patient@elovira.dev', 'Subscribed'),
        ('nl_02', $1, 'james.wilson@elovira.dev', 'Subscribed'),
        ('nl_03', $1, 'sophia.m@elovira.dev', 'Subscribed')
      ON CONFLICT (tenant_id, email) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO sup_tickets (id, tenant_id, ticket_number, customer_id, subject, description, priority, status, response_by, resolution_by, created_by_name, assignee_name, category, phone, email)
      VALUES
        ('tkt_01', $1, '#TKT001', 'usr_nurse_sarah', 'Ward SpO2 Sensor Calibration Request', 'Pulse oximetry sensor in Room 102 requires scheduled biomedical calibration.', 'Medium', 'Inprogress', NOW() + INTERVAL '2 hours', NOW() + INTERVAL '12 hours', 'Sarah Jenkins, RN', 'Biomedical Engineering', 'Equipment', '+1 555 100 2010', 'nurse.sarah@elovira.dev'),
        ('tkt_02', $1, '#TKT002', 'usr_patient_eleanor', 'Insurance Co-Pay Statement Question', 'Requesting itemized receipt breakdown for Claim #CLM-9001.', 'Low', 'Resolved', NOW() + INTERVAL '4 hours', NOW() + INTERVAL '24 hours', 'Eleanor Vance', 'Billing Desk', 'Billing Queries', '+1 555 811 2233', 'patient@elovira.dev')
      ON CONFLICT (tenant_id, ticket_number) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_messages (id, tenant_id, thread_id, portal_scope, sender_id, sender_name, sender_role, recipient_id, recipient_name, recipient_role, body, is_read)
      VALUES
        ('msg_01', $1, 'usr_doctor_smith', 'general', 'usr_doctor_smith', 'Dr. Marcus Smith', 'Cardiologist', 'usr_nurse_sarah', 'Sarah Jenkins', 'Nurse', 'Please capture repeat orthostatic vitals for Eleanor Vance before discharge.', false),
        ('msg_02', $1, 'usr_doctor_smith', 'nurse', 'usr_nurse_sarah', 'Sarah Jenkins', 'Nurse', 'usr_doctor_smith', 'Dr. Marcus Smith', 'Cardiologist', 'Captured resting BP 120/80 mmHg and SpO2 99%. Chart updated.', true),
        ('msg_03', $1, 'usr_pharmacist_elena', 'pharmacist', 'usr_doctor_chen', 'Dr. Sarah Chen', 'Internist', 'usr_pharmacist_elena', 'Elena Rostova', 'Pharmacist', 'Rx-2026-0002 (Metformin 850mg) issued for James Wilson — patient waiting at counter.', false),
        ('msg_04', $1, 'usr_receptionist_john', 'receptionist', 'usr_receptionist_john', 'John Davis', 'Receptionist', 'usr_doctor_smith', 'Dr. Marcus Smith', 'Cardiologist', 'Robert Taylor checked in early for Room 101 cardiac clearance.', false)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_emails (id, tenant_id, folder, sender_name, from_email, to_email, cc_email, subject, preview, body, unread, starred, has_attachments, initials)
      VALUES
        ('eml_01', $1, 'inbox', 'Dr. Marcus Smith', 'dr.smith@elovira.dev', 'admin@elovira.dev', 'dr.chen@elovira.dev', 'Monthly Cardiology Outcome Audit', 'Quarterly lipid panel and hypertension target adherence reached 94%...', 'Quarterly lipid panel and hypertension target adherence reached 94% across our outpatient cardiology panel.', true, true, true, 'MS'),
        ('eml_02', $1, 'inbox', 'Elena Rostova', 'pharmacist@elovira.dev', 'admin@elovira.dev', '', 'PO-2026-0001 Pending Approval', 'Apex Pharmaceuticals restock order for Amoxicillin 500mg requires HOD approval...', 'Apex Pharmaceuticals restock order PO-2026-0001 ($4,704) is queued for HOD sign-off.', true, false, false, 'ER')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_notes (id, tenant_id, title, description, priority, tag, assignee_name, starred, status, category)
      VALUES
        ('note_01', $1, 'Cardiology Protocol Review', 'Review updated AHA blood pressure triage thresholds with nursing team on Friday.', 'High', 'Clinical', 'Dr. Marcus Smith', true, 'Active', 'all'),
        ('note_02', $1, 'Cold-Chain Refrigerator Audit', 'Verify dual temperature sensor calibration log in Central Dispensary before 5 PM.', 'Medium', 'Pharmacy', 'Elena Rostova', false, 'Active', 'all')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO tasks (id, tenant_id, task_kind, title, description, status, board_status, priority, budget, tags, assignees_json, tasks_completed, tasks_total, progress, is_starred, is_completed)
      VALUES
        ('tsk_kbn_01', $1, 'KANBAN', 'Q4 PACS DICOM Storage Migration', 'Migrate remaining chest radiograph series into encrypted repository.', 'in_progress', 'Inprogress', 'High', '$8,500', '{"Radiology","Infrastructure"}', '[{"name":"Arjun Mehta"}]'::jsonb, 4, 6, 67, true, false),
        ('tsk_kbn_02', $1, 'KANBAN', 'Lobby Self Check-In Kiosk Update', 'Deploy QR check-in display improvements to Branch Main.', 'pending', 'New', 'Medium', '$2,200', '{"OPD","Queue"}', '[{"name":"John Davis"}]'::jsonb, 2, 5, 40, false, false),
        ('tsk_todo_01', $1, 'TODO', 'Approve PO-2026-0001 Pharmaceutical Restock', 'Review Apex Pharmaceuticals quote and authorize purchase order.', 'pending', 'New', 'High', '$4,704', '{"Pharmacy","Procurement"}', '[{"id":"usr_pharmacist_elena","name":"Elena Rostova"}]'::jsonb, 1, 2, 50, true, false),
        ('tsk_todo_02', $1, 'TODO', 'Verify Pre-Op Lab Panel for Robert Taylor', 'Ensure lipid and renal function values are signed off prior to cardiac clearance.', 'pending', 'Inprogress', 'Medium', '$0', '{"Clinical","Lab"}', '[{"id":"usr_doctor_smith","name":"Dr. Marcus Smith"}]'::jsonb, 2, 3, 66, false, false)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_calendar_events (id, tenant_id, title, description, start_date, all_day, category, color)
      VALUES
        ('evt_01', $1, 'Multidisciplinary Case Rounds', 'Cardiology and Internal Medicine morning clinical case review', TO_CHAR(CURRENT_DATE, 'YYYY-MM-DD'), true, 'clinical', '#3b82f6'),
        ('evt_02', $1, 'Pharmacy Inventory Audit', 'Monthly expiry & controlled substance stock reconciliation', TO_CHAR(CURRENT_DATE + INTERVAL '3 days', 'YYYY-MM-DD'), true, 'pharmacy', '#10b981'),
        ('evt_03', $1, 'Community Cardiology Screening Camp', 'Preventive BP & HbA1c outreach screening', TO_CHAR(CURRENT_DATE + INTERVAL '7 days', 'YYYY-MM-DD'), true, 'camp', '#f59e0b')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO contacts (id, tenant_id, first_name, last_name, email, phone, designation, role_name, status)
      VALUES
        ('cnt_01', $1, 'Marcus', 'Smith', 'dr.smith@elovira.dev', '+1 555 201 8801', 'Senior Cardiologist', 'Doctor', 'Active'),
        ('cnt_02', $1, 'Sarah', 'Jenkins', 'nurse.sarah@elovira.dev', '+1 555 201 8802', 'Head Nurse', 'Nurse', 'Active'),
        ('cnt_03', $1, 'Elena', 'Rostova', 'pharmacist@elovira.dev', '+1 555 201 8803', 'Lead Pharmacist', 'Pharmacist', 'Active'),
        ('cnt_04', $1, 'Eleanor', 'Vance', 'patient@elovira.dev', '+1 555 811 2233', 'Primary Care Patient', 'Patient', 'Active')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_nursing_notes (id, tenant_id, patient_id, patient_name, bed_label, note_type, author_id, author_name, content, shift, status)
      VALUES
        ('nnote_01', $1, 'pat_eleanor_vance', 'Eleanor Vance', 'Eleanor Vance · Room 101', 'Assessment', 'usr_nurse_sarah', 'Sarah Jenkins (RN)', 'Alert & oriented x3. Resting BP 120/80 mmHg, SpO2 99% on room air. Tolerating statin therapy without complaint.', 'Morning', 'Finalized'),
        ('nnote_02', $1, 'pat_james_wilson', 'James Wilson', 'James Wilson · Room 102', 'Medication & Vitals', 'usr_nurse_sarah', 'Sarah Jenkins (RN)', 'Stage 1 hypertensive reading 138/88 mmHg noted; fasting glucose discussed pending HbA1c review.', 'Morning', 'Finalized')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_critical_alerts (id, tenant_id, branch_id, title, message, severity, category, target_roles, patient_id, patient_name, mrn, location, is_acknowledged)
      VALUES
        ('alert_01', $1, 'branch_main', 'Elevated Blood Pressure Reading', 'James Wilson recorded BP 138/88 mmHg with morning glucose elevation.', 'WARNING', 'VITALS', '["Nurse","Doctor"]'::jsonb, 'pat_james_wilson', 'James Wilson', 'MRN-2026-0002', 'Room 102', false),
        ('alert_02', $1, 'branch_main', 'Medication Batch Expiring Soon', 'Omeprazole 20mg (LOT-OMP-2026B) reaches expiry within 4 days.', 'WARNING', 'PHARMACY', '["Pharmacist"]'::jsonb, NULL, NULL, NULL, 'Central Dispensary', false)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[CmsWorkspaceSeeder] Seeded all CMS, Geo, Support & Workspace datasets for '${tenantId}'.`);
  }
}
