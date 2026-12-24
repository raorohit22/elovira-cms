/**
 * @fileoverview Historical Analytics, Service Packages & Specialty Clinical Seeder
 * @module infrastructure/database/specialty-clinical-seeder.service
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class SpecialtyClinicalSeederService {
  private readonly logger = new Logger(SpecialtyClinicalSeederService.name);

  async seedSpecialtyClinicalData(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[SpecialtyClinicalSeeder] Seeding multi-month analytics, packages & specialty clinical data...`);

    await client.query(`
      INSERT INTO cln_appointments (id, tenant_id, appointment_number, patient_id, practitioner_id, branch_id, appointment_type, start_time, end_time, duration_minutes, status, reason, created_at)
      VALUES
        ('apt_hist_01', $1, 'APT-2026-0101', 'pat_eleanor_vance', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '320 days', NOW() - INTERVAL '320 days' + INTERVAL '30 minutes', 30, 'COMPLETED', 'Annual cardiac baseline', NOW() - INTERVAL '320 days'),
        ('apt_hist_02', $1, 'APT-2026-0102', 'pat_james_wilson', 'prac_dr_chen', 'branch_main', 'FOLLOW_UP', NOW() - INTERVAL '280 days', NOW() - INTERVAL '280 days' + INTERVAL '20 minutes', 20, 'COMPLETED', 'HbA1c quarterly review', NOW() - INTERVAL '280 days'),
        ('apt_hist_03', $1, 'APT-2026-0103', 'pat_sophia_martinez', 'prac_dr_williams', 'branch_main', 'TELEHEALTH', NOW() - INTERVAL '240 days', NOW() - INTERVAL '240 days' + INTERVAL '25 minutes', 25, 'COMPLETED', 'Dermatology follow-up', NOW() - INTERVAL '240 days'),
        ('apt_hist_04', $1, 'APT-2026-0104', 'pat_david_kim', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '195 days', NOW() - INTERVAL '195 days' + INTERVAL '30 minutes', 30, 'COMPLETED', 'Stress echocardiogram review', NOW() - INTERVAL '195 days'),
        ('apt_hist_05', $1, 'APT-2026-0105', 'pat_aisha_khan', 'prac_dr_patel', 'branch_downtown', 'CONSULTATION', NOW() - INTERVAL '150 days', NOW() - INTERVAL '150 days' + INTERVAL '20 minutes', 20, 'COMPLETED', 'Immunization booster checkup', NOW() - INTERVAL '150 days'),
        ('apt_hist_06', $1, 'APT-2026-0106', 'pat_robert_taylor', 'prac_dr_smith', 'branch_main', 'FOLLOW_UP', NOW() - INTERVAL '110 days', NOW() - INTERVAL '110 days' + INTERVAL '30 minutes', 30, 'COMPLETED', 'Antihypertensive titration', NOW() - INTERVAL '110 days'),
        ('apt_hist_07', $1, 'APT-2026-0107', 'pat_alberto_ripley', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '70 days', NOW() - INTERVAL '70 days' + INTERVAL '30 minutes', 30, 'COMPLETED', 'Exercise ECG clearance', NOW() - INTERVAL '70 days'),
        ('apt_hist_08', $1, 'APT-2026-0108', 'pat_susan_babin', 'prac_dr_chen', 'branch_main', 'TELEHEALTH', NOW() - INTERVAL '40 days', NOW() - INTERVAL '40 days' + INTERVAL '20 minutes', 20, 'COMPLETED', 'Thyroid lab follow-up', NOW() - INTERVAL '40 days'),
        ('apt_hist_09', $1, 'APT-2026-0109', 'pat_carol_lam', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '22 days', NOW() - INTERVAL '22 days' + INTERVAL '30 minutes', 30, 'SCHEDULED', 'Lipid panel evaluation awaiting confirmation', NOW() - INTERVAL '22 days'),
        ('apt_hist_10', $1, 'APT-2026-0110', 'pat_david_kim', 'prac_dr_smith', 'branch_main', 'TELEHEALTH', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days' + INTERVAL '20 minutes', 20, 'SCHEDULED', 'Medication refill consultation request', NOW() - INTERVAL '10 days'),
        ('apt_hist_11', $1, 'APT-2025-0901', 'pat_eleanor_vance', 'prac_dr_smith', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '430 days', NOW() - INTERVAL '430 days' + INTERVAL '30 minutes', 30, 'COMPLETED', '2025 preventive cardiology check', NOW() - INTERVAL '430 days'),
        ('apt_hist_12', $1, 'APT-2025-0902', 'pat_james_wilson', 'prac_dr_chen', 'branch_main', 'CONSULTATION', NOW() - INTERVAL '510 days', NOW() - INTERVAL '510 days' + INTERVAL '30 minutes', 30, 'COMPLETED', '2025 metabolic screening', NOW() - INTERVAL '510 days')
      ON CONFLICT (tenant_id, appointment_number) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_observations (id, tenant_id, encounter_id, patient_id, bp_systolic, bp_diastolic, pulse_rate, temperature_celsius, respiratory_rate, spo2_percent, height_cm, weight_kg, bmi, notes, recorded_at)
      VALUES
        ('obs_crit_01', $1, 'enc_002', 'pat_alberto_ripley', 158, 96, 114, 37.8, 22, 91.00, 175.0, 88.0, 28.73, 'Critical Alert: Stage 2 hypertensive urgency with mild exertional desaturation.', NOW() - INTERVAL '40 minutes'),
        ('obs_crit_02', $1, 'enc_002', 'pat_susan_babin', 132, 84, 86, 37.1, 18, 97.00, 162.0, 64.0, 24.39, 'Routine morning triage vitals captured.', NOW() - INTERVAL '25 minutes'),
        ('obs_crit_03', $1, 'enc_001', 'pat_robert_taylor', 124, 78, 70, 36.6, 15, 98.00, 180.0, 80.0, 24.69, 'Stable pre-op cardiac vitals.', NOW() - INTERVAL '10 minutes')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO cln_tariffs (id, tenant_id, code, name, category, description, price, is_package, is_active)
      VALUES
        ('tariff_ecg_12', $1, 'TAR-CARD-ECG', '12-Lead Digital Electrocardiogram', 'Cardiology', 'Resting 12-lead ECG acquisition and cardiologist review', 65.0000, false, true),
        ('tariff_echo_tt', $1, 'TAR-CARD-ECHO', 'Transthoracic Echocardiogram', 'Cardiology', 'Complete Doppler cardiac ultrasound imaging study', 240.0000, false, true),
        ('tariff_derm_scr', $1, 'TAR-DERM-PRICK', 'Dermatology Allergy Prick Panel', 'Dermatology', 'Comprehensive cutaneous allergen reactivity testing', 110.0000, false, true),
        ('tariff_ped_well', $1, 'TAR-PED-WELL', 'Pediatric Wellness & Immunization', 'Pediatrics', 'Growth milestone exam and age-scheduled vaccinations', 95.0000, false, true)
      ON CONFLICT (tenant_id, code) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_service_packages (
        id, tenant_id, branch_id, code, name, description, category, specialty,
        validity_days, base_price, package_price, discount_percentage, tax_rate, final_price, inclusions_json, status
      )
      VALUES
        ('pkg_cardio_exec', $1, 'branch_main', 'PKG-CARD-01', 'Executive Cardiac Wellness Package', 'Cardiologist consult, resting 12-lead ECG, fasting lipid panel, and HbA1c.', 'PREVENTIVE', 'Cardiology', 90, 420.00, 350.00, 16.67, 5.00, 367.50, '[{"itemName":"Specialist Cardiology Consultation","quantity":1},{"itemName":"12-Lead ECG","quantity":1},{"itemName":"Comprehensive Lipid Profile","quantity":1}]'::jsonb, 'ACTIVE'),
        ('pkg_diab_qtr', $1, 'branch_main', 'PKG-DIAB-01', 'Quarterly Diabetes Care Bundle', '2 Internal Medicine follow-ups, HbA1c assay, renal panel, and dietician consult.', 'CHRONIC_CARE', 'Internal Medicine', 90, 310.00, 260.00, 16.13, 5.00, 273.00, '[{"itemName":"Internist Follow-Up Visits","quantity":2},{"itemName":"HbA1c & KFT Panel","quantity":1}]'::jsonb, 'ACTIVE')
      ON CONFLICT (tenant_id, code) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_clinical_assessments (
        id, tenant_id, branch_id, assessment_code, patient_id, patient_name, patient_mrn,
        practitioner_id, practitioner_name, specialty, assessment_type, acuity_level, mews_score,
        chief_complaint, treatment_plan, vitals_json, provisional_diagnoses_json, disposition, status, is_locked, signed_at, signed_by
      )
      VALUES
        ('ass_001', $1, 'branch_main', 'ASM-2026-0001', 'pat_eleanor_vance', 'Eleanor Vance', 'MRN-2026-0001', 'prac_dr_smith', 'Dr. Marcus Smith', 'Cardiology', 'FOLLOW_UP_EVAL', 'NON_URGENT_5', 1, 'Exertional dyspnea improved on current statin and ACE inhibitor regimen.', 'Maintain Lisinopril 10mg & Atorvastatin 20mg; schedule repeat lipid panel in 6 months.', '{"bp":"120/80","pulse":72,"spo2":99}'::jsonb, '[{"code":"I10","name":"Essential Hypertension"}]'::jsonb, 'FOLLOW_UP', 'COMPLETED', true, NOW() - INTERVAL '1 hour', 'Dr. Marcus Smith'),
        ('ass_002', $1, 'branch_main', 'ASM-2026-0002', 'pat_alberto_ripley', 'Alberto Ripley', 'MRN-2026-0007', 'prac_dr_smith', 'Dr. Marcus Smith', 'Cardiology', 'URGENT_TRIAGE', 'EMERGENCY_2', 5, 'Chest tightness and tachycardia following vigorous treadmill exertion.', 'Stat 12-lead ECG, cardiac troponin I, continuous telemetry observation.', '{"bp":"158/96","pulse":114,"spo2":91}'::jsonb, '[{"code":"I47.2","name":"Ventricular arrhythmia workup"}]'::jsonb, 'OBSERVATION', 'COMPLETED', true, NOW() - INTERVAL '30 minutes', 'Dr. Marcus Smith')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_clinical_insights (
        id, tenant_id, branch_id, patient_id, patient_name, patient_mrn,
        insight_type, severity, title, description, evidence_data_json, recommended_action, status
      )
      VALUES
        ('ins_mews_ass_002', $1, 'branch_main', 'pat_alberto_ripley', 'Alberto Ripley', 'MRN-2026-0007', 'EARLY_WARNING_MEWS', 'HIGH', 'Elevated MEWS Score (5) Alert', 'Alberto Ripley presents with tachycardia (114 bpm), BP 158/96 mmHg, and SpO2 91%.', '{"mewsScore":5,"spo2":91,"pulse":114}'::jsonb, 'Immediate physician evaluation, continuous SpO2 monitoring, and cardiac panel.', 'ACTIVE'),
        ('ins_hba1c_002', $1, 'branch_main', 'pat_james_wilson', 'James Wilson', 'MRN-2026-0002', 'GLYCAEMIC_TREND', 'WARNING', 'Glycated Hemoglobin (6.4%) Trending Toward Target Threshold', 'Morning fasting blood sugar remains mildly elevated despite monotherapy.', '{"hba1c":6.4}'::jsonb, 'Reinforce post-meal carbohydrate spacing and review Metformin BID titration.', 'ACTIVE')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_diabetes_patient_profiles (
        id, tenant_id, branch_id, patient_id, patient_mrn, patient_name, date_of_birth, gender,
        diabetes_type, diagnosis_date, target_hba1c_percentage, current_regimen, attending_diabetologist_id, attending_diabetologist_name, status
      )
      VALUES
        ('diab_001', $1, 'branch_main', 'pat_james_wilson', 'MRN-2026-0002', 'James Wilson', '1972-11-23', 'MALE', 'TYPE_2', '2021-05-14', 7.00, 'Metformin 850mg BID + Dietary Counseling', 'prac_dr_chen', 'Dr. Sarah Chen', 'ACTIVE')
      ON CONFLICT (patient_id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_diabetes_glycemic_logs (
        id, tenant_id, patient_id, profile_id, measured_at, reading_type, glucose_value_mg_dl, flag, clinical_action_recommended, notes
      )
      VALUES
        ('glyc_001', $1, 'pat_james_wilson', 'diab_001', NOW() - INTERVAL '2 days', 'FASTING', 132.00, 'ELEVATED', 'Continue Metformin 850mg BID with evening complex carbs.', 'Pre-breakfast glucometer reading'),
        ('glyc_002', $1, 'pat_james_wilson', 'diab_001', NOW() - INTERVAL '1 day', 'POST_PRANDIAL', 164.00, 'NORMAL', 'Within 2-hour post-meal target window (<180 mg/dL).', '2h after balanced lunch')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO his_medical_camps (
        id, tenant_id, branch_id, camp_code, name, camp_type, venue_address, target_village_or_ward,
        latitude, longitude, start_date, end_date, lead_physician_id, lead_physician_name,
        target_beneficiaries, actual_beneficiaries_screened, budget_allocated, sponsoring_ngo_or_partner, status
      )
      VALUES
        ('camp_001', $1, 'branch_main', 'CMP-CARD-01', 'Community Hypertension & Diabetes Outreach Camp', 'CARDIAC_SCREENING', 'Community Health Pavilion, East Wing', 'Ward 12 Midtown', 40.7185, -73.9980, NOW() + INTERVAL '7 days', NOW() + INTERVAL '8 days', 'prac_dr_smith', 'Dr. Marcus Smith', 150, 48, 3500.00, 'City Heart Wellness Foundation', 'ACTIVE')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[SpecialtyClinicalSeeder] Completed specialty clinical & historical dataset seeding.`);
  }
}
