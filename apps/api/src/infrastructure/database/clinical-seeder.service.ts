/**
 * @fileoverview Clinical Master Data Seeder
 * @module infrastructure/database/clinical-seeder.service
 * @description
 * Seeds enterprise-grade clinical data into PostgreSQL:
 * - Healthcare facilities and outpatient clinic branches
 * - Licensed medical practitioners (Cardiology, Internal Medicine, Pediatrics, Dermatology)
 * - Weekly recurring practitioner consultation schedules
 * - Patient master demographic records with MRNs
 * - Scheduled, in-progress, and completed patient appointments
 * - Reception queue tokens and clinical encounters
 * - Comprehensive vital signs observations and ICD-10 diagnoses
 * - Essential pharmacy medication catalog, lot batches, and active prescriptions
 * - Diagnostic laboratory test catalogue and verified lab orders
 * - Clinic service tariffs and billing invoices
 *
 * @enterprise-standard MNC Enterprise Healthcare Seeding Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class ClinicalSeederService {
  private readonly logger = new Logger(ClinicalSeederService.name);

  /**
   * Seeds all clinical domain entities within the provided transaction client.
   *
   * @param client - Active PostgreSQL client transaction.
   * @param tenantId - Scoped tenant identifier (defaults to 'system').
   */
  async seedClinicalData(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[ClinicalSeeder] Seeding enterprise clinical data for tenant '${tenantId}'...`);

    // 1. Outpatient Clinic Branches
    await client.query(`
      INSERT INTO cln_branches (id, tenant_id, code, name, address, phone, email, is_active)
      VALUES
        ('branch_main', $1, 'BR-MAIN', 'Elovira Central Medical Center', '100 Healthcare Blvd, Suite 400', '+1 (555) 019-2831', 'clinic.main@elovira.dev', true),
        ('branch_downtown', $1, 'BR-DTWN', 'Elovira Downtown Clinic', '450 Lexington Ave, Fl 12', '+1 (555) 019-4920', 'clinic.downtown@elovira.dev', true)
      ON CONFLICT (tenant_id, code) DO NOTHING;
    `, [tenantId]);

    // 2. Licensed Medical Practitioners
    await client.query(`
      INSERT INTO cln_practitioners (id, tenant_id, user_id, license_number, first_name, last_name, specialty, phone, email, consultation_fee, default_branch_id, is_active)
      VALUES
        ('prac_dr_smith', $1, 'usr_doctor_smith', 'MD-CAR-84920', 'Marcus', 'Smith', 'Cardiology', '+1 (555) 019-2832', 'dr.smith@elovira.dev', 150.0000, 'branch_main', true),
        ('prac_dr_chen', $1, 'usr_doctor_chen', 'MD-INT-99231', 'Sarah', 'Chen', 'Internal Medicine', '+1 (555) 019-2833', 'dr.chen@elovira.dev', 120.0000, 'branch_main', true),
        ('prac_dr_patel', $1, NULL, 'MD-PED-55104', 'Rajesh', 'Patel', 'Pediatrics', '+1 (555) 019-2834', 'dr.patel@elovira.dev', 130.0000, 'branch_downtown', true),
        ('prac_dr_williams', $1, NULL, 'MD-DER-31409', 'Emily', 'Williams', 'Dermatology', '+1 (555) 019-2835', 'dr.williams@elovira.dev', 140.0000, 'branch_main', true),
        ('prac_dr_johnson', $1, NULL, 'MD-ORT-72019', 'Sarah', 'Johnson', 'Orthopedic Surgery', '+1 (555) 019-2836', 'dr.johnson@elovira.dev', 160.0000, 'branch_main', true),
        ('prac_dr_lee', $1, NULL, 'MD-GYN-41920', 'David', 'Lee', 'Obstetrics & Gynecology', '+1 (555) 019-2837', 'dr.lee@elovira.dev', 140.0000, 'branch_main', true),
        ('prac_dr_kim', $1, NULL, 'MD-PSY-83192', 'Anna', 'Kim', 'Psychiatry', '+1 (555) 019-2838', 'dr.kim@elovira.dev', 180.0000, 'branch_main', true)
      ON CONFLICT (tenant_id, license_number) DO NOTHING;
    `, [tenantId]);

    // 3. Practitioner Consultation Schedules (Monday-Friday)
    await client.query(`
      INSERT INTO cln_practitioner_schedules (id, tenant_id, practitioner_id, branch_id, day_of_week, start_time, end_time, slot_duration_minutes, is_available)
      VALUES
        ('sched_smith_mon', $1, 'prac_dr_smith', 'branch_main', 1, '09:00', '17:00', 20, true),
        ('sched_smith_wed', $1, 'prac_dr_smith', 'branch_main', 3, '09:00', '17:00', 20, true),
        ('sched_smith_fri', $1, 'prac_dr_smith', 'branch_main', 5, '09:00', '17:00', 20, true),
        ('sched_chen_mon', $1, 'prac_dr_chen', 'branch_main', 1, '08:30', '16:30', 15, true),
        ('sched_chen_tue', $1, 'prac_dr_chen', 'branch_main', 2, '08:30', '16:30', 15, true),
        ('sched_chen_thu', $1, 'prac_dr_chen', 'branch_main', 4, '08:30', '16:30', 15, true),
        ('sched_patel_tue', $1, 'prac_dr_patel', 'branch_downtown', 2, '09:00', '17:00', 20, true),
        ('sched_patel_thu', $1, 'prac_dr_patel', 'branch_downtown', 4, '09:00', '17:00', 20, true)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 4. Clinical Patients (Master Patient Index)
    await client.query(`
      INSERT INTO cln_patients (id, tenant_id, mrn, first_name, last_name, date_of_birth, gender, blood_group, phone, email, address, city, postal_code, is_active)
      VALUES
        ('pat_eleanor_vance', $1, 'MRN-2026-0001', 'Eleanor', 'Vance', '1985-04-12', 'FEMALE', 'A+', '+1 (555) 234-5678', 'eleanor.vance@example.com', '742 Evergreen Terrace', 'Springfield', '97477', true),
        ('pat_james_wilson', $1, 'MRN-2026-0002', 'James', 'Wilson', '1972-11-23', 'MALE', 'O+', '+1 (555) 345-6789', 'james.wilson@example.com', '124 Conch Street', 'Bikini Bottom', '96970', true),
        ('pat_sophia_martinez', $1, 'MRN-2026-0003', 'Sophia', 'Martinez', '1994-08-19', 'FEMALE', 'B+', '+1 (555) 456-7890', 'sophia.martinez@example.com', '350 Fifth Ave, Apt 4B', 'New York', '10118', true),
        ('pat_david_kim', $1, 'MRN-2026-0004', 'David', 'Kim', '1968-02-05', 'MALE', 'AB+', '+1 (555) 567-8901', 'david.kim@example.com', '88 Queen Street West', 'Toronto', 'M5H2M5', true),
        ('pat_aisha_khan', $1, 'MRN-2026-0005', 'Aisha', 'Khan', '2001-07-30', 'FEMALE', 'O-', '+1 (555) 678-9012', 'aisha.khan@example.com', '15 Baker Street', 'London', 'NW16XE', true),
        ('pat_robert_taylor', $1, 'MRN-2026-0006', 'Robert', 'Taylor', '1955-09-14', 'MALE', 'A-', '+1 (555) 789-0123', 'robert.taylor@example.com', '500 Market St', 'San Francisco', '94105', true),
        ('pat_alberto_ripley', $1, 'MRN-2026-0007', 'Alberto', 'Ripley', '1990-03-15', 'MALE', 'B+', '+1 56556 54565', 'alberto.ripley@example.com', '12 Ocean Drive', 'Miami', '33139', true),
        ('pat_susan_babin', $1, 'MRN-2026-0008', 'Susan', 'Babin', '1995-06-22', 'FEMALE', 'A-', '+1 65658 95654', 'susan.babin@example.com', '45 Highland Ave', 'Boston', '02138', true),
        ('pat_carol_lam', $1, 'MRN-2026-0009', 'Carol', 'Lam', '1982-10-08', 'FEMALE', 'O+', '+1 55654 56647', 'carol.lam@example.com', '789 Sunset Blvd', 'Los Angeles', '90028', true)
      ON CONFLICT (tenant_id, mrn) DO NOTHING;
    `, [tenantId]);

    // 5. Patient Appointments
    await client.query(`
      INSERT INTO cln_appointments (id, tenant_id, appointment_number, patient_id, practitioner_id, branch_id, appointment_type, start_time, end_time, duration_minutes, status, reason)
      VALUES
        ('apt_001', $1, 'APT-2026-0001', 'pat_eleanor_vance', 'prac_dr_smith', 'branch_main', 'FOLLOW_UP', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 40 minutes', 20, 'COMPLETED', 'Cardiovascular checkup and lipid panel review'),
        ('apt_002', $1, 'APT-2026-0002', 'pat_james_wilson', 'prac_dr_chen', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '15 minutes', 15, 'IN_CONSULTATION', 'Type 2 Diabetes ongoing management'),
        ('apt_003', $1, 'APT-2026-0003', 'pat_sophia_martinez', 'prac_dr_williams', 'branch_main', 'CONSULTATION', NOW() + INTERVAL '2 hours', NOW() + INTERVAL '2 hours 30 minutes', 30, 'SCHEDULED', 'Skin examination and rash evaluation'),
        ('apt_004', $1, 'APT-2026-0004', 'pat_david_kim', 'prac_dr_smith', 'branch_main', 'FOLLOW_UP', NOW() + INTERVAL '4 hours', NOW() + INTERVAL '4 hours 20 minutes', 20, 'CONFIRMED', 'Holter monitor follow-up'),
        ('apt_005', $1, 'APT-2026-0005', 'pat_aisha_khan', 'prac_dr_patel', 'branch_downtown', 'CONSULTATION', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 20 minutes', 20, 'SCHEDULED', 'Routine pediatric consultation'),
        ('apt_006', $1, 'APT-2026-0006', 'pat_alberto_ripley', 'prac_dr_smith', 'branch_main', 'TELEHEALTH', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' + INTERVAL '30 minutes', 30, 'COMPLETED', 'Arrhythmia and palpitations post-exercise evaluation'),
        ('apt_007', $1, 'APT-2026-0007', 'pat_susan_babin', 'prac_dr_smith', 'branch_main', 'TELEHEALTH', NOW() - INTERVAL '15 minutes', NOW() + INTERVAL '15 minutes', 30, 'IN_CONSULTATION', 'Hypertension maintenance and dosage titrations'),
        ('apt_008', $1, 'APT-2026-0008', 'pat_carol_lam', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days' + INTERVAL '20 minutes', 20, 'CANCELLED', 'Patient travel schedule conflict; rescheduled'),
        ('apt_009', $1, 'APT-2026-0009', 'pat_robert_taylor', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() + INTERVAL '6 hours', NOW() + INTERVAL '6 hours 30 minutes', 30, 'SCHEDULED', 'Pre-operative cardiac risk clearance assessment'),
        ('apt_010', $1, 'APT-2026-0010', 'pat_alberto_ripley', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 30 minutes', 30, 'PENDING', 'Severe chest discomfort after exercising, shortness of breath'),
        ('apt_011', $1, 'APT-2026-0011', 'pat_susan_babin', 'prac_dr_smith', 'branch_main', 'TELEHEALTH', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 30 minutes', 30, 'PENDING', 'Follow-up consultation for prescribed hypertension medication'),
        ('apt_012', $1, 'APT-2026-0012', 'pat_carol_lam', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() + INTERVAL '4 days', NOW() + INTERVAL '4 days 20 minutes', 20, 'PENDING', 'Elevated cholesterol lab review and dietary guidance')
      ON CONFLICT (tenant_id, appointment_number) DO NOTHING;
    `, [tenantId]);

    // 6. Reception Queue Entries
    await client.query(`
      INSERT INTO cln_queue_entries (id, tenant_id, token_number, appointment_id, patient_id, practitioner_id, branch_id, status, priority, room_number)
      VALUES
        ('queue_001', $1, 'T-101', 'apt_002', 'pat_james_wilson', 'prac_dr_chen', 'branch_main', 'IN_CONSULTATION', 'NORMAL', 'Room 102'),
        ('queue_002', $1, 'T-102', 'apt_003', 'pat_sophia_martinez', 'prac_dr_williams', 'branch_main', 'WAITING', 'NORMAL', 'Waiting Area B')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 7. Clinical Encounters
    await client.query(`
      INSERT INTO cln_encounters (id, tenant_id, encounter_number, patient_id, practitioner_id, appointment_id, branch_id, encounter_type, start_time, end_time, chief_complaint, clinical_plan, status)
      VALUES
        ('enc_001', $1, 'ENC-2026-0001', 'pat_eleanor_vance', 'prac_dr_smith', 'apt_001', 'branch_main', 'FOLLOW_UP', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 40 minutes', 'Routine cardiovascular follow-up; reports mild exertional shortness of breath.', 'Continue Atorvastatin 20mg and Lisinopril 10mg daily. Repeat lipid panel in 6 months.', 'FINALIZED'),
        ('enc_002', $1, 'ENC-2026-0002', 'pat_james_wilson', 'prac_dr_chen', 'apt_002', 'branch_main', 'INITIAL_CONSULT', NOW() - INTERVAL '30 minutes', NULL, 'Blood sugar tracking elevation in mornings; requests dietary guidance.', 'Adjust Metformin to 850mg BID. Order HbA1c test and refer to clinical nutritionist.', 'IN_PROGRESS')
      ON CONFLICT (tenant_id, encounter_number) DO NOTHING;
    `, [tenantId]);

    // 8. Patient Vitals & Observations
    await client.query(`
      INSERT INTO cln_observations (id, tenant_id, encounter_id, patient_id, bp_systolic, bp_diastolic, pulse_rate, temperature_celsius, respiratory_rate, spo2_percent, height_cm, weight_kg, bmi, notes, recorded_at)
      VALUES
        ('obs_001', $1, 'enc_001', 'pat_eleanor_vance', 120, 80, 72, 36.8, 16, 99.00, 165.0, 62.5, 22.96, 'Vitals stable. Normal S1/S2 heart sounds, clear lungs bilaterally.', NOW() - INTERVAL '6 days'),
        ('obs_002', $1, 'enc_002', 'pat_james_wilson', 138, 88, 80, 37.0, 18, 98.00, 178.0, 84.0, 26.51, 'Elevated stage 1 diastolic pressure. Advised sodium restriction.', NOW() - INTERVAL '1 day'),
        ('obs_003', $1, 'enc_001', 'pat_eleanor_vance', 122, 79, 75, 36.6, 16, 98.00, 165.0, 62.6, 23.00, 'Morning check - baseline stable.', NOW() - INTERVAL '5 days'),
        ('obs_004', $1, 'enc_001', 'pat_eleanor_vance', 119, 78, 78, 36.7, 16, 99.00, 165.0, 62.5, 22.96, 'Home monitoring log.', NOW() - INTERVAL '4 days'),
        ('obs_005', $1, 'enc_001', 'pat_eleanor_vance', 125, 82, 74, 36.9, 17, 98.00, 165.0, 62.4, 22.92, 'Post-exercise reading.', NOW() - INTERVAL '3 days'),
        ('obs_006', $1, 'enc_001', 'pat_eleanor_vance', 118, 77, 80, 36.7, 16, 99.00, 165.0, 62.5, 22.96, 'Resting vitals.', NOW() - INTERVAL '2 days'),
        ('obs_007', $1, 'enc_001', 'pat_eleanor_vance', 121, 79, 76, 36.8, 16, 98.00, 165.0, 62.3, 22.88, 'Evening check.', NOW() - INTERVAL '1 day'),
        ('obs_008', $1, 'enc_001', 'pat_eleanor_vance', 120, 80, 78, 36.7, 16, 97.00, 165.0, 78.0, 28.65, 'Daily check - feeling well.', NOW() - INTERVAL '2 hours')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 9. Clinical Diagnoses (ICD-10 Encoded)
    await client.query(`
      INSERT INTO cln_diagnoses (id, tenant_id, encounter_id, patient_id, icd10_code, diagnosis_name, ranking, certainty, notes)
      VALUES
        ('diag_001', $1, 'enc_001', 'pat_eleanor_vance', 'I10', 'Essential (primary) hypertension', 'PRIMARY', 'CONFIRMED', 'Well controlled with Lisinopril'),
        ('diag_002', $1, 'enc_001', 'pat_eleanor_vance', 'E78.5', 'Hyperlipidemia, unspecified', 'SECONDARY', 'CONFIRMED', 'Improving with statin therapy'),
        ('diag_003', $1, 'enc_002', 'pat_james_wilson', 'E11.9', 'Type 2 diabetes mellitus without complications', 'PRIMARY', 'CONFIRMED', 'Target HbA1c < 7.0%')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 10. Pharmacy Medication Catalogue
    await client.query(`
      INSERT INTO cln_pharmacy_items (id, tenant_id, item_code, item_name, generic_name, dosage_form, strength, uom, reorder_level, current_stock, unit_price, is_active)
      VALUES
        ('med_amoxicillin', $1, 'MED-AMOX-500', 'Amoxicillin 500mg', 'Amoxicillin Trihydrate', 'CAPSULE', '500mg', 'CAP', 50.00, 240.00, 0.4500, true),
        ('med_atorvastatin', $1, 'MED-ATOR-20', 'Atorvastatin 20mg', 'Atorvastatin Calcium', 'TABLET', '20mg', 'TAB', 40.00, 180.00, 0.8500, true),
        ('med_metformin', $1, 'MED-METF-850', 'Metformin 850mg', 'Metformin HCl', 'TABLET', '850mg', 'TAB', 60.00, 320.00, 0.3000, true),
        ('med_lisinopril', $1, 'MED-LISI-10', 'Lisinopril 10mg', 'Lisinopril Dihydrate', 'TABLET', '10mg', 'TAB', 30.00, 140.00, 0.5500, true),
        ('med_paracetamol', $1, 'MED-PARA-650', 'Paracetamol 650mg', 'Acetaminophen', 'TABLET', '650mg', 'TAB', 100.00, 500.00, 0.1500, true),
        ('med_azithromycin', $1, 'MED-AZIT-250', 'Azithromycin 250mg', 'Azithromycin Dihydrate', 'TABLET', '250mg', 'TAB', 25.00, 95.00, 1.2000, true),
        ('med_omeprazole', $1, 'MED-OMEP-20', 'Omeprazole 20mg', 'Omeprazole Delayed-Release', 'CAPSULE', '20mg', 'CAP', 50.00, 210.00, 0.6500, true),
        ('med_salbutamol', $1, 'MED-SALB-100', 'Salbutamol Inhaler 100mcg', 'Albuterol Sulfate', 'INHALER', '100mcg/dose', 'CAN', 15.00, 45.00, 8.5000, true)
      ON CONFLICT (tenant_id, item_code) DO NOTHING;
    `, [tenantId]);

    // 11. Pharmacy Item Batches (Lot Expiry Tracking)
    await client.query(`
      INSERT INTO cln_pharmacy_batches (id, tenant_id, pharmacy_item_id, batch_number, expiry_date, quantity, cost_per_unit)
      VALUES
        ('batch_amox_01', $1, 'med_amoxicillin', 'LOT-AMX-2026A', '2028-06-30', 240.00, 0.2200),
        ('batch_ator_01', $1, 'med_atorvastatin', 'LOT-ATR-2026B', '2027-12-31', 180.00, 0.4000),
        ('batch_metf_01', $1, 'med_metformin', 'LOT-MTF-2026C', '2028-03-31', 320.00, 0.1200),
        ('batch_lisi_01', $1, 'med_lisinopril', 'LOT-LIS-2026D', '2027-10-31', 140.00, 0.2500),
        ('batch_para_01', $1, 'med_paracetamol', 'LOT-PAR-2026E', '2028-09-30', 500.00, 0.0600)
      ON CONFLICT (tenant_id, pharmacy_item_id, batch_number) DO NOTHING;
    `, [tenantId]);

    // 12. Prescriptions & Prescription Items
    await client.query(`
      INSERT INTO cln_prescriptions (id, tenant_id, prescription_number, encounter_id, patient_id, practitioner_id, status, notes)
      VALUES
        ('rx_001', $1, 'RX-2026-0001', 'enc_001', 'pat_eleanor_vance', 'prac_dr_smith', 'DISPENSED', 'Maintenance cardioprotective prescription'),
        ('rx_002', $1, 'RX-2026-0002', 'enc_002', 'pat_james_wilson', 'prac_dr_chen', 'ISSUED', 'First-line glucose control'),
        ('rx_003', $1, 'RX-2026-0003', 'enc_001', 'pat_eleanor_vance', 'prac_dr_johnson', 'ISSUED', 'Orthopedic post-procedure antimicrobial coverage'),
        ('rx_004', $1, 'RX-2026-0004', 'enc_001', 'pat_eleanor_vance', 'prac_dr_patel', 'DISPENSED', 'Seasonal allergic rhinitis maintenance'),
        ('rx_005', $1, 'RX-2026-0005', 'enc_001', 'pat_eleanor_vance', 'prac_dr_lee', 'DISPENSED', 'Prenatal wellness nutrition regimen')
      ON CONFLICT (tenant_id, prescription_number) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_prescription_items (id, tenant_id, prescription_id, medication_id, medication_name, dosage, dose_unit, route, frequency, duration_days, quantity, instructions)
      VALUES
        ('rx_item_001', $1, 'rx_001', 'med_atorvastatin', 'Atorvastatin 20mg', '20', 'mg', 'ORAL', 'Once daily at bedtime', 90, 90.00, 'Take at bedtime with water'),
        ('rx_item_002', $1, 'rx_001', 'med_lisinopril', 'Lisinopril 10mg', '10', 'mg', 'ORAL', 'Once daily in the morning', 90, 90.00, 'Monitor blood pressure weekly'),
        ('rx_item_003', $1, 'rx_002', 'med_metformin', 'Metformin 850mg', '850', 'mg', 'ORAL', 'Twice daily with meals', 30, 60.00, 'Take with food to minimize GI discomfort'),
        ('rx_item_004', $1, 'rx_003', 'med_amoxicillin', 'Amoxicillin 500mg', '500', 'mg', 'ORAL', '3 times daily for 7 days', 7, 21.00, 'Finish entire course of antibiotics'),
        ('rx_item_005', $1, 'rx_003', 'med_ibuprofen', 'Ibuprofen 400mg', '400', 'mg', 'ORAL', 'Every 6 hours as needed for pain', 10, 30.00, 'Take with food or milk'),
        ('rx_item_006', $1, 'rx_004', 'med_cetirizine', 'Cetirizine 10mg', '10', 'mg', 'ORAL', 'Once daily in evening', 30, 30.00, 'May cause mild drowsiness'),
        ('rx_item_007', $1, 'rx_005', 'med_prenatal', 'Prenatal Multivitamin', '1', 'tablet', 'ORAL', 'Once daily with breakfast', 90, 90.00, 'Take with adequate hydration')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 13. Diagnostic Laboratory Test Catalogue
    await client.query(`
      INSERT INTO cln_lab_tests (id, tenant_id, test_code, test_name, category, specimen_type, normal_range_min, normal_range_max, normal_range_text, units, price, turnaround_hours, is_active)
      VALUES
        ('lab_cbc', $1, 'LAB-CBC-01', 'Complete Blood Count (CBC)', 'HEMATOLOGY', 'BLOOD', NULL, NULL, 'RBC: 4.5-5.9 M/uL, WBC: 4.5-11.0 K/uL, Platelets: 150-450 K/uL', 'cells/uL', 25.0000, 4, true),
        ('lab_lipid', $1, 'LAB-LIPID-01', 'Comprehensive Lipid Profile', 'BIOCHEMISTRY', 'BLOOD', NULL, NULL, 'Cholesterol: <200 mg/dL, HDL: >40 mg/dL, LDL: <100 mg/dL, Trig: <150 mg/dL', 'mg/dL', 45.0000, 6, true),
        ('lab_hba1c', $1, 'LAB-HBA1C-01', 'Glycated Hemoglobin (HbA1c)', 'BIOCHEMISTRY', 'BLOOD', 4.0000, 5.6000, 'Normal: 4.0 - 5.6 %, Prediabetes: 5.7 - 6.4 %', '%', 35.0000, 4, true),
        ('lab_lft', $1, 'LAB-LFT-01', 'Liver Function Panel (LFT)', 'BIOCHEMISTRY', 'BLOOD', NULL, NULL, 'ALT: 7-56 U/L, AST: 10-40 U/L, Total Bili: 0.1-1.2 mg/dL', 'U/L', 50.0000, 8, true),
        ('lab_kft', $1, 'LAB-KFT-01', 'Kidney Function Panel (BUN/Cr/eGFR)', 'BIOCHEMISTRY', 'BLOOD', NULL, NULL, 'BUN: 7-20 mg/dL, Serum Creatinine: 0.6-1.2 mg/dL', 'mg/dL', 40.0000, 4, true),
        ('lab_ua', $1, 'LAB-UA-01', 'Urinalysis Routine & Microscopy', 'PATHOLOGY', 'URINE', NULL, NULL, 'Protein: Negative, Glucose: Negative, WBC: 0-2 /HPF', 'HPF', 18.0000, 2, true)
      ON CONFLICT (tenant_id, test_code) DO NOTHING;
    `, [tenantId]);

    // 14. Laboratory Orders & Verified Results
    await client.query(`
      INSERT INTO cln_lab_orders (id, tenant_id, order_number, encounter_id, patient_id, test_id, practitioner_id, status, result_value, result_numeric, result_interpretation, verified_by, verified_at)
      VALUES
        ('order_001', $1, 'LAB-ORD-2026-0001', 'enc_001', 'pat_eleanor_vance', 'lab_lipid', 'prac_dr_smith', 'VERIFIED', 'Cholesterol: 182 mg/dL, HDL: 52 mg/dL, LDL: 98 mg/dL, Trig: 135 mg/dL', 98.0000, 'NORMAL', 'Dr. Marcus Smith', NOW() - INTERVAL '1 hour'),
        ('order_002', $1, 'LAB-ORD-2026-0002', 'enc_002', 'pat_james_wilson', 'lab_hba1c', 'prac_dr_chen', 'VERIFIED', 'HbA1c level: 6.4 % (Prediabetes / controlled T2D range)', 6.4000, 'ABNORMAL', 'Dr. Sarah Chen', NOW() - INTERVAL '15 minutes')
      ON CONFLICT (tenant_id, order_number) DO NOTHING;
    `, [tenantId]);

    // 15. Clinic Tariffs (Price Book)
    await client.query(`
      INSERT INTO cln_tariffs (id, tenant_id, code, name, category, price, is_active)
      VALUES
        ('tariff_consult_gen', $1, 'TAR-CON-GEN', 'General Practitioner Consultation', 'CONSULTATION', 120.0000, true),
        ('tariff_consult_spec', $1, 'TAR-CON-SPEC', 'Specialist Physician Consultation', 'CONSULTATION', 150.0000, true),
        ('tariff_lab_cbc', $1, 'TAR-LAB-CBC', 'CBC Lab Test Fee', 'LABORATORY', 25.0000, true),
        ('tariff_lab_lipid', $1, 'TAR-LAB-LIP', 'Lipid Panel Lab Fee', 'LABORATORY', 45.0000, true),
        ('tariff_lab_hba1c', $1, 'TAR-LAB-A1C', 'HbA1c Assay Fee', 'LABORATORY', 35.0000, true)
      ON CONFLICT (tenant_id, code) DO NOTHING;
    `, [tenantId]);

    // 16. Invoices & Billing Items
    await client.query(`
      INSERT INTO cln_invoices (id, tenant_id, invoice_number, patient_id, encounter_id, subtotal, discount_amount, tax_amount, total_amount, paid_amount, balance_amount, status, due_date, created_at)
      VALUES
        ('inv_001', $1, 'INV-2026-0001', 'pat_eleanor_vance', 'enc_001', 195.0000, 0.0000, 0.0000, 195.0000, 195.0000, 0.0000, 'PAID', CURRENT_DATE, NOW() - INTERVAL '20 days'),
        ('inv_002', $1, 'INV-2026-0002', 'pat_james_wilson', 'enc_002', 155.0000, 0.0000, 0.0000, 155.0000, 0.0000, 155.0000, 'UNPAID', CURRENT_DATE + INTERVAL '14 days', NOW() - INTERVAL '10 days'),
        ('inv_003', $1, 'INV-2026-0003', 'pat_sophia_martinez', NULL, 140.0000, 0.0000, 0.0000, 140.0000, 70.0000, 70.0000, 'PARTIALLY_PAID', CURRENT_DATE + INTERVAL '7 days', NOW() - INTERVAL '5 days'),
        ('inv_004', $1, 'INV-2026-0004', 'pat_eleanor_vance', 'enc_001', 210.0000, 0.0000, 0.0000, 210.0000, 210.0000, 0.0000, 'PAID', CURRENT_DATE, NOW() - INTERVAL '45 days'),
        ('inv_005', $1, 'INV-2026-0005', 'pat_eleanor_vance', 'enc_001', 180.0000, 0.0000, 0.0000, 180.0000, 180.0000, 0.0000, 'PAID', CURRENT_DATE, NOW() - INTERVAL '60 days'),
        ('inv_006', $1, 'INV-2026-0006', 'pat_eleanor_vance', NULL, 130.0000, 0.0000, 0.0000, 130.0000, 0.0000, 130.0000, 'UNPAID', CURRENT_DATE + INTERVAL '21 days', NOW() - INTERVAL '2 days')
      ON CONFLICT (tenant_id, invoice_number) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_invoice_items (id, tenant_id, invoice_id, item_type, item_code, description, quantity, unit_price, amount)
      VALUES
        ('inv_item_001', $1, 'inv_001', 'CONSULTATION', 'TAR-CON-SPEC', 'Specialist Consultation - Dr. Marcus Smith', 1.00, 150.0000, 150.0000),
        ('inv_item_002', $1, 'inv_001', 'LABORATORY', 'TAR-LAB-LIP', 'Comprehensive Lipid Profile', 1.00, 45.0000, 45.0000),
        ('inv_item_003', $1, 'inv_002', 'CONSULTATION', 'TAR-CON-GEN', 'General Medical Consultation - Dr. Sarah Chen', 1.00, 120.0000, 120.0000),
        ('inv_item_004', $1, 'inv_002', 'LABORATORY', 'TAR-LAB-A1C', 'Glycated Hemoglobin (HbA1c) Test', 1.00, 35.0000, 35.0000),
        ('inv_item_005', $1, 'inv_003', 'CONSULTATION', 'TAR-CON-SPEC', 'Dermatology Consultation - Dr. Emily Williams', 1.00, 140.0000, 140.0000),
        ('inv_item_006', $1, 'inv_004', 'CONSULTATION', 'TAR-CON-SPEC', 'Resting 12-Lead ECG & Assessment', 1.00, 210.0000, 210.0000),
        ('inv_item_007', $1, 'inv_005', 'LABORATORY', 'TAR-LAB-CMP', 'Comprehensive Metabolic Panel (CMP)', 1.00, 180.0000, 180.0000),
        ('inv_item_008', $1, 'inv_006', 'CONSULTATION', 'TAR-CON-GEN', 'Routine Wellness Checkup', 1.00, 130.0000, 130.0000)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 17. Teleconsultation Sessions
    await client.query(`
      INSERT INTO cln_teleconsultations (id, tenant_id, appointment_id, patient_id, practitioner_id, meeting_room_id, join_url, session_status, started_at)
      VALUES
        ('tele_001', $1, 'apt_001', 'pat_eleanor_vance', 'prac_dr_smith', 'room_cardiology_101', 'https://meet.elovira.dev/room_cardiology_101', 'CONNECTED', NOW() - INTERVAL '15 minutes'),
        ('tele_002', $1, 'apt_002', 'pat_james_wilson', 'prac_dr_chen', 'room_general_202', 'https://meet.elovira.dev/room_general_202', 'SCHEDULED', NULL),
        ('tele_003', $1, 'apt_003', 'pat_sophia_martinez', 'prac_dr_williams', 'room_derm_303', 'https://meet.elovira.dev/room_derm_303', 'SCHEDULED', NULL)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 18. Clinical Documents & Diagnostic Reports
    await client.query(`
      INSERT INTO cln_documents (id, tenant_id, patient_id, encounter_id, document_name, document_category, file_path, file_size_bytes, mime_type, uploaded_by, created_at)
      VALUES
        ('doc_001', $1, 'pat_eleanor_vance', 'enc_001', 'Comprehensive Metabolic Panel (CMP)', 'LAB_SCAN', 'tenants/system/documents/cmp_report_2026.pdf', 245760, 'application/pdf', 'Dr. Marcus Smith', NOW() - INTERVAL '20 days'),
        ('doc_002', $1, 'pat_eleanor_vance', 'enc_001', 'Lipid Profile & Cholesterol Assessment', 'LAB_SCAN', 'tenants/system/documents/lipid_panel_2026.pdf', 184320, 'application/pdf', 'Dr. Marcus Smith', NOW() - INTERVAL '15 days'),
        ('doc_003', $1, 'pat_eleanor_vance', 'enc_001', 'Chest X-Ray (AP & Lateral View)', 'CLINICAL_NOTE', 'tenants/system/documents/chest_xray_2026.pdf', 512000, 'application/pdf', 'Dr. Sarah Chen', NOW() - INTERVAL '12 days'),
        ('doc_004', $1, 'pat_eleanor_vance', 'enc_001', '12-Lead Resting Electrocardiogram (ECG)', 'CLINICAL_NOTE', 'tenants/system/documents/resting_ecg_2026.pdf', 320000, 'application/pdf', 'Dr. Marcus Smith', NOW() - INTERVAL '7 days'),
        ('doc_005', $1, 'pat_eleanor_vance', 'enc_001', 'Complete Blood Count (CBC) with Differential', 'LAB_SCAN', 'tenants/system/documents/cbc_diff_2026.pdf', 195000, 'application/pdf', 'Dr. Emily Williams', NOW() - INTERVAL '3 days')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 19. Patient Consents & Privacy Directives
    await client.query(`
      INSERT INTO cln_patient_consents (id, tenant_id, patient_id, consent_type, granted, ip_address, notes, valid_until, created_at, updated_at)
      VALUES
        ('cst_001', $1, 'pat_eleanor_vance', 'GENERAL_TREATMENT', true, '192.168.1.101', 'General medical treatment and physical examination authorization', NOW() + INTERVAL '1 year', NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days'),
        ('cst_002', $1, 'pat_eleanor_vance', 'TELEHEALTH_CONSULTATION', true, '192.168.1.101', 'Virtual teleconsultation and encrypted audio/video transmission consent', NOW() + INTERVAL '1 year', NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'),
        ('cst_003', $1, 'pat_eleanor_vance', 'DATA_SHARING_RESEARCH', false, '192.168.1.101', 'Patient opted out of secondary de-identified clinical research sharing', NOW() + INTERVAL '1 year', NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 20. Clinical Form Definitions & Intake Submissions
    await client.query(`
      INSERT INTO cln_form_definitions (id, tenant_id, form_code, form_name, specialty, version, schema_json, is_active)
      VALUES
        ('form_intake_gen', $1, 'FORM-INTAKE-01', 'Adult General Health Intake', 'GENERAL', 1, '{"fields": [{"id": "allergies", "label": "Known Drug Allergies", "type": "text"}, {"id": "surgeries", "label": "Past Surgical History", "type": "textarea"}]}'::jsonb, true),
        ('form_cardio_assess', $1, 'FORM-CARDIO-01', 'Cardiovascular Symptom Questionnaire', 'CARDIOLOGY', 1, '{"fields": [{"id": "chest_pain", "label": "Chest pain with exertion?", "type": "boolean"}, {"id": "shortness_breath", "label": "Shortness of breath lying flat?", "type": "boolean"}]}'::jsonb, true)
      ON CONFLICT (tenant_id, form_code, version) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_form_submissions (id, tenant_id, form_definition_id, encounter_id, patient_id, version_snapshot, answers_json, submitted_by)
      VALUES
        ('sub_001', $1, 'form_intake_gen', 'enc_001', 'pat_eleanor_vance', 1, '{"allergies": "Penicillin (rash)", "surgeries": "Appendectomy (2012)"}'::jsonb, 'pat_eleanor_vance'),
        ('sub_002', $1, 'form_cardio_assess', 'enc_001', 'pat_eleanor_vance', 1, '{"chest_pain": false, "shortness_breath": false}'::jsonb, 'pat_eleanor_vance')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 21. Patient Reviews & Doctor Ratings
    await client.query(`
      CREATE TABLE IF NOT EXISTS cln_doctor_reviews (
        id VARCHAR(64) PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL,
        practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE CASCADE,
        patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
        rating NUMERIC(2,1) NOT NULL CHECK (rating >= 1.0 AND rating <= 5.0),
        comment TEXT NOT NULL,
        reply TEXT,
        replied_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_cln_doctor_reviews_prac ON cln_doctor_reviews(tenant_id, practitioner_id);
    `);

    await client.query(`
      INSERT INTO cln_doctor_reviews (id, tenant_id, practitioner_id, patient_id, rating, comment, reply, replied_at, created_at)
      VALUES
        ('rev_001', $1, 'prac_dr_smith', 'pat_alberto_ripley', 5.0, 'Dr. Marcus Smith was incredibly thorough and attentive. He took the time to explain my ECG results in plain English, and the recommended treatment worked within days.', 'Thank you Alberto! Glad to hear you are feeling better. Remember your follow-up in June.', NOW() - INTERVAL '15 days', NOW() - INTERVAL '20 days'),
        ('rev_002', $1, 'prac_dr_smith', 'pat_susan_babin', 5.0, 'The telehealth consultation was seamless. High video quality and the doctor was well prepared with my medical records beforehand. Very professional.', NULL, NULL, NOW() - INTERVAL '14 days'),
        ('rev_003', $1, 'prac_dr_smith', 'pat_carol_lam', 4.0, 'Great cardiologist, wait time was about 15 minutes past appointment time but the care and attention received made up for it.', 'Apologies for the slight delay Carol, we had an urgent case. Thank you for your patience!', NOW() - INTERVAL '7 days', NOW() - INTERVAL '10 days'),
        ('rev_004', $1, 'prac_dr_smith', 'pat_eleanor_vance', 5.0, 'Outstanding clinic experience. Highly recommended Dr. Smith to any patient needing expert heart care.', 'Appreciate your trust Eleanor! Keep maintaining your dietary lifestyle.', NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 days')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[ClinicalSeeder] Successfully seeded enterprise clinical data for tenant '${tenantId}'.`);
  }
}
