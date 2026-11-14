/**
 * @fileoverview Diagnostics, Radiology & Pharmacy Procurement Master Data Seeder
 * @module infrastructure/database/diagnostics-pharmacy-seeder.service
 * @description
 * Seeds clinical diagnostics, radiology studies, and pharmacy supply chain entities:
 * - Laboratory diagnostic orders and pathology findings
 * - Radiology & Imaging orders (X-Ray, MRI, CT, Ultrasound) with DICOM metadata
 * - Healthcare suppliers and accredited pharmaceutical vendors
 * - Procurement purchase orders with line-item detail and approval tiers
 * - Inter-facility internal stock transfer orders
 * - Medication inventory batches with realistic expiry intervals
 *
 * @enterprise-standard Clean Architecture / Database Seeder Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class DiagnosticsPharmacySeederService {
  private readonly logger = new Logger(DiagnosticsPharmacySeederService.name);

  /**
   * Seeds all diagnostics, imaging, pharmacy suppliers, and inventory transfers.
   *
   * @param client - Active PostgreSQL client transaction.
   * @param tenantId - Scoped tenant identifier (defaults to 'system').
   */
  async seedDiagnosticsAndPharmacy(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[DiagnosticsPharmacySeeder] Seeding data for tenant '${tenantId}'...`);

    // 0. Ensure Encounters for Diagnostic Orders
    await client.query(`
      INSERT INTO cln_encounters (
        id, tenant_id, encounter_number, patient_id, practitioner_id, branch_id,
        encounter_type, chief_complaint, status
      )
      VALUES
        ('enc_003', $1, 'ENC-2026-0003', 'pat_sophia_martinez', 'prac_dr_smith', 'branch_main', 'INITIAL_CONSULT', 'Outpatient routine checkup', 'FINALIZED'),
        ('enc_004', $1, 'ENC-2026-0004', 'pat_david_kim', 'prac_dr_chen', 'branch_main', 'FOLLOW_UP', 'Pre-operative assessment', 'FINALIZED'),
        ('enc_005', $1, 'ENC-2026-0005', 'pat_aisha_khan', 'prac_dr_patel', 'branch_main', 'INITIAL_CONSULT', 'Hypertension follow-up', 'FINALIZED'),
        ('enc_006', $1, 'ENC-2026-0006', 'pat_robert_taylor', 'prac_dr_williams', 'branch_main', 'INITIAL_CONSULT', 'Urinalysis screening', 'FINALIZED')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 1. Supplementary Laboratory Orders with valid statuses (ORDERED, SPECIMEN_COLLECTED, PROCESSING, VERIFIED)
    await client.query(`
      INSERT INTO cln_lab_orders (
        id, tenant_id, order_number, encounter_id, patient_id, test_id, practitioner_id,
        status, specimen_collected_at, result_value, result_numeric,
        result_interpretation, result_notes, verified_by, verified_at
      )
      VALUES
        ('order_003', $1, 'LAB-ORD-2026-0003', 'enc_003', 'pat_sophia_martinez', 'lab_cbc', 'prac_dr_smith',
         'ORDERED', NULL, NULL, NULL, NULL, 'Routine outpatient checkup panel', NULL, NULL),
        ('order_004', $1, 'LAB-ORD-2026-0004', 'enc_004', 'pat_david_kim', 'lab_lft', 'prac_dr_chen',
         'SPECIMEN_COLLECTED', CURRENT_TIMESTAMP - INTERVAL '2 hours', NULL, NULL, NULL, 'Pre-operative assessment', NULL, NULL),
        ('order_005', $1, 'LAB-ORD-2026-0005', 'enc_005', 'pat_aisha_khan', 'lab_kft', 'prac_dr_patel',
         'PROCESSING', CURRENT_TIMESTAMP - INTERVAL '4 hours', NULL, NULL, NULL, 'Hypertension management monitoring', NULL, NULL),
        ('order_006', $1, 'LAB-ORD-2026-0006', 'enc_006', 'pat_robert_taylor', 'lab_ua', 'prac_dr_williams',
         'VERIFIED', CURRENT_TIMESTAMP - INTERVAL '1 day',
         'Color: Pale yellow, Clarity: Clear, Specific Gravity: 1.015, pH: 6.0, Protein: Negative, Glucose: Negative, WBC: 0-2/HPF',
         NULL, 'NORMAL', 'Routine urinalysis within physiological limits', 'Dr. Sarah Chen', CURRENT_TIMESTAMP - INTERVAL '18 hours')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 2. Pharmacy Batches with varied expiry dates (expired, imminent, upcoming, distant)
    await client.query(`
      INSERT INTO cln_pharmacy_batches (id, tenant_id, pharmacy_item_id, batch_number, expiry_date, quantity, cost_per_unit)
      VALUES
        ('batch_azit_01', $1, 'med_azithromycin', 'LOT-AZT-2026A', CURRENT_DATE - INTERVAL '12 days', 45.00, 0.9000),
        ('batch_omep_01', $1, 'med_omeprazole',   'LOT-OMP-2026B', CURRENT_DATE + INTERVAL '4 days',  75.00, 0.4500),
        ('batch_salb_01', $1, 'med_salbutamol',   'LOT-SLB-2026C', CURRENT_DATE + INTERVAL '20 days', 30.00, 6.2000),
        ('batch_amox_02', $1, 'med_amoxicillin',  'LOT-AMX-2026F', CURRENT_DATE + INTERVAL '180 days', 500.00, 0.2000)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 3. Radiology & Diagnostic Imaging Orders (his_radiology_orders)
    await client.query(`
      INSERT INTO his_radiology_orders (
        id, tenant_id, branch_id, order_number, accession_number,
        patient_id, patient_name, patient_mrn, ordering_physician_id, ordering_physician_name,
        modality, procedure_code, procedure_name, body_part_examined, clinical_history,
        scheduled_time, urgency, status, dicom_study_json, report_json, addenda_json
      )
      VALUES
        ('rad_001', $1, 'branch_main', 'RAD-2026-0001', 'ACC-2026-001',
         'pat_eleanor_vance', 'Eleanor Vance', 'MRN-2026-0001', 'prac_dr_smith', 'Dr. Marcus Smith',
         'X-Ray', 'RAD-CXR-PA', 'Chest Radiograph PA View', 'Chest', 'Dry cough for 3 weeks; rule out pneumonia.',
         CURRENT_TIMESTAMP - INTERVAL '3 days', 'ROUTINE', 'Reported',
         '{"studyUid":"1.2.840.113619.2.55.3.101","seriesCount":1,"instances":2}'::jsonb,
         '{"findings":"Clear lungs without focal consolidation, pleural effusion, or pneumothorax. Cardiomediastinal silhouette is within normal limits.","impression":"Normal chest radiograph.","radiologist":"Dr. Evelyn Reed, MD","status":"FINAL"}'::jsonb,
         '[]'::jsonb),

        ('rad_002', $1, 'branch_main', 'RAD-2026-0002', 'ACC-2026-002',
         'pat_james_wilson', 'James Wilson', 'MRN-2026-0002', 'prac_dr_chen', 'Dr. Sarah Chen',
         'MRI', 'RAD-MRI-BRAIN', 'Brain MRI with Contrast', 'Brain', 'Recurrent unilateral headache with aura.',
         CURRENT_TIMESTAMP - INTERVAL '1 day', 'URGENT', 'Pending Review',
         '{"studyUid":"1.2.840.113619.2.55.3.102","seriesCount":4,"instances":160}'::jsonb,
         NULL, '[]'::jsonb),

        ('rad_003', $1, 'branch_main', 'RAD-2026-0003', 'ACC-2026-003',
         'pat_sophia_martinez', 'Sophia Martinez', 'MRN-2026-0003', 'prac_dr_smith', 'Dr. Marcus Smith',
         'CT Scan', 'RAD-CT-ABD', 'Abdomen & Pelvis CT with IV Contrast', 'Abdomen', 'Right lower quadrant tenderness; evaluate for appendicitis.',
         CURRENT_TIMESTAMP + INTERVAL '1 day', 'STAT', 'Scheduled',
         '{"studyUid":"1.2.840.113619.2.55.3.103","seriesCount":3,"instances":220}'::jsonb,
         NULL, '[]'::jsonb),

        ('rad_004', $1, 'branch_main', 'RAD-2026-0004', 'ACC-2026-004',
         'pat_david_kim', 'David Kim', 'MRN-2026-0004', 'prac_dr_chen', 'Dr. Sarah Chen',
         'Ultrasound', 'RAD-US-THYROID', 'Thyroid High-Resolution Ultrasound', 'Neck', 'Palpable thyroid nodule on right lobe.',
         CURRENT_TIMESTAMP - INTERVAL '5 days', 'ROUTINE', 'Reported',
         '{"studyUid":"1.2.840.113619.2.55.3.104","seriesCount":2,"instances":34}'::jsonb,
         '{"findings":"Right lobe shows an oval, well-circumscribed isoechoic nodule measuring 1.2 x 0.9 cm. No microcalcifications. TIRADS 3.","impression":"Low-risk thyroid nodule. Recommend 12-month sonographic follow-up.","radiologist":"Dr. Evelyn Reed, MD","status":"FINAL"}'::jsonb,
         '[]'::jsonb),

        ('rad_005', $1, 'branch_downtown', 'RAD-2026-0005', 'ACC-2026-005',
         'pat_aisha_khan', 'Aisha Khan', 'MRN-2026-0005', 'prac_dr_smith', 'Dr. Marcus Smith',
         'MRI', 'RAD-MRI-LUMBAR', 'Lumbar Spine Multi-planar MRI', 'Spine', 'Chronic low back pain radiating down left L5 distribution.',
         CURRENT_TIMESTAMP - INTERVAL '2 days', 'ROUTINE', 'Reported',
         '{"studyUid":"1.2.840.113619.2.55.3.105","seriesCount":4,"instances":140}'::jsonb,
         '{"findings":"Mild disc desiccation at L4-L5 with 3mm posterior central disc protrusion contacting left traversing L5 root without canal stenosis.","impression":"L4-L5 disc protrusion corresponding to left radicular symptoms.","radiologist":"Dr. Evelyn Reed, MD","status":"FINAL"}'::jsonb,
         '[]'::jsonb),

        ('rad_006', $1, 'branch_downtown', 'RAD-2026-0006', 'ACC-2026-006',
         'pat_robert_taylor', 'Robert Taylor', 'MRN-2026-0006', 'prac_dr_chen', 'Dr. Sarah Chen',
         'X-Ray', 'RAD-XR-KNEE', 'Right Knee Weightbearing AP & Lateral', 'Knee', 'Joint stiffness and right medial joint line pain on walking.',
         CURRENT_TIMESTAMP + INTERVAL '2 days', 'ROUTINE', 'Scheduled',
         '{"studyUid":"1.2.840.113619.2.55.3.106","seriesCount":1,"instances":2}'::jsonb,
         NULL, '[]'::jsonb)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 4. Healthcare Suppliers & Vendors (his_healthcare_suppliers)
    await client.query(`
      INSERT INTO his_healthcare_suppliers (
        id, tenant_id, vendor_code, company_name, category, contact_person,
        email, phone, gstin, drug_license_number, payment_terms, tier, rating_score, blacklist_status, is_active
      )
      VALUES
        ('sup_apex', $1, 'VND-APEX-01', 'Apex Pharmaceuticals Ltd', 'PHARMACEUTICALS', 'Vikram Malhotra',
         'orders@apexpharma.com', '+1 (555) 234-5678', 'GSTIN-APEX-2026', 'DL-2026-PH-001', 'NET_30', 'TIER_A_PREFERRED', 4.90, 'ACTIVE', true),
        ('sup_medicore', $1, 'VND-MEDICORE-02', 'MediCore Diagnostics Inc', 'LAB_REAGENTS', 'Sophia Martinez',
         'sales@medicoredx.com', '+1 (555) 345-6789', 'GSTIN-MEDICORE-2026', 'DL-2026-DX-002', 'NET_15', 'TIER_A_PREFERRED', 4.80, 'ACTIVE', true),
        ('sup_globalbio', $1, 'VND-GLOBAL-03', 'Global BioTech Supplies Ltd', 'MEDICAL_DEVICES', 'David Zhang',
         'procurement@globalbiotech.com', '+1 (555) 456-7890', 'GSTIN-GLOBAL-2026', 'DL-2026-MD-003', 'NET_45', 'TIER_B_APPROVED', 4.60, 'ACTIVE', true),
        ('sup_pfizer_dist', $1, 'VND-PFIZER-04', 'Pfizer Healthcare Distribution', 'SPECIALTY_MEDICINES', 'Claire Dupont',
         'hospitalorders@pfizerdist.com', '+1 (555) 567-8901', 'GSTIN-PFIZER-2026', 'DL-2026-PH-004', 'NET_30', 'TIER_A_PREFERRED', 4.95, 'ACTIVE', true),
        ('sup_abbott', $1, 'VND-ABBOTT-05', 'Abbott Laboratories Ltd', 'DIAGNOSTIC_EQUIPMENT', 'Rajesh Kulkarni',
         'supply@abbottdiagnostics.com', '+1 (555) 678-9012', 'GSTIN-ABBOTT-2026', 'DL-2026-DX-005', 'NET_30', 'TIER_A_PREFERRED', 4.85, 'ACTIVE', true)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 5. Purchase Orders (his_purchase_orders)
    await client.query(`
      INSERT INTO his_purchase_orders (
        id, tenant_id, po_number, supplier_id, delivery_location, delivery_deadline,
        requires_cold_chain, payment_terms, gross_amount, tax_amount, net_amount,
        required_approval_tier, status, lines
      )
      VALUES
        ('po_2026_001', $1, 'PO-2026-0001', 'sup_apex', 'Central Pharmacy Warehouse - Block B', CURRENT_DATE + INTERVAL '7 days',
         false, 'NET_30', 4200.00, 504.00, 4704.00, 'TIER_1_HOD', 'PENDING_APPROVAL',
         '[{"itemCode":"MED-AMOX-500","itemName":"Amoxicillin 500mg","qty":500,"unitPrice":0.45,"amount":225.00},{"itemCode":"MED-PARA-650","itemName":"Paracetamol 650mg","qty":1000,"unitPrice":0.15,"amount":150.00}]'::jsonb),

        ('po_2026_002', $1, 'PO-2026-0002', 'sup_medicore', 'Pathology Central Cold Storage', CURRENT_DATE + INTERVAL '3 days',
         true, 'NET_15', 7800.00, 936.00, 8736.00, 'TIER_2_CFO', 'IN_TRANSIT',
         '[{"itemCode":"REAG-CBC-DIFF","itemName":"CBC 5-Part Differential Lyse Reagents","qty":20,"unitPrice":180.00,"amount":3600.00},{"itemCode":"REAG-LIPID-KIT","itemName":"Enzymatic Lipid Profile Assay Kits","qty":30,"unitPrice":140.00,"amount":4200.00}]'::jsonb),

        ('po_2026_003', $1, 'PO-2026-0003', 'sup_pfizer_dist', 'Main Dispensary Holding Room', CURRENT_DATE - INTERVAL '2 days',
         false, 'NET_30', 12500.00, 1500.00, 14000.00, 'TIER_3_CEO', 'DELIVERED',
         '[{"itemCode":"MED-ATOR-20","itemName":"Atorvastatin 20mg","qty":800,"unitPrice":0.85,"amount":680.00},{"itemCode":"MED-METF-850","itemName":"Metformin 850mg","qty":1200,"unitPrice":0.30,"amount":360.00}]'::jsonb),

        ('po_2026_004', $1, 'PO-2026-0004', 'sup_abbott', 'Central Clinical Pharmacy', CURRENT_DATE + INTERVAL '5 days',
         true, 'NET_30', 3100.00, 372.00, 3472.00, 'TIER_1_HOD', 'APPROVED',
         '[{"itemCode":"MED-SALB-100","itemName":"Salbutamol Inhaler 100mcg","qty":200,"unitPrice":8.50,"amount":1700.00},{"itemCode":"MED-OMEP-20","itemName":"Omeprazole 20mg","qty":600,"unitPrice":0.65,"amount":390.00}]'::jsonb)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 6. Stock Transfers (his_stock_transfers)
    await client.query(`
      INSERT INTO his_stock_transfers (
        id, tenant_id, transfer_number, source_store_id, target_store_id,
        item_code, batch_number, requested_qty, transferred_qty, status, requested_by
      )
      VALUES
        ('st_2026_001', $1, 'STR-2026-0001', 'Main Pharmacy', 'Emergency Store',
         'MED-AMOX-500', 'LOT-AMX-2026A', 100, 100, 'Completed', 'EMP-001'),
        ('st_2026_002', $1, 'STR-2026-0002', 'Main Pharmacy', 'OT Store',
         'MED-PARA-650', 'LOT-PAR-2026E', 250, 250, 'In Transit', 'EMP-002'),
        ('st_2026_003', $1, 'STR-2026-0003', 'Main Pharmacy', 'ICU Store',
         'MED-SALB-100', 'LOT-SLB-2026C', 30, NULL, 'Pending', 'EMP-003'),
        ('st_2026_004', $1, 'STR-2026-0004', 'Main Pharmacy', 'Ward Store',
         'MED-ATOR-20', 'LOT-ATR-2026B', 50, 50, 'Completed', 'EMP-001')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[DiagnosticsPharmacySeeder] Successfully seeded diagnostics, radiology, and pharmacy datasets.`);
  }
}
