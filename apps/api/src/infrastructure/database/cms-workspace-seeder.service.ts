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
    this.logger.log(`[CmsWorkspaceSeeder] Seeding Geo, Support & Workspace datasets for '${tenantId}'...`);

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
