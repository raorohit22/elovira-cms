/**
 * @fileoverview Master Data Management (MDM) Baseline Seeder Service
 * @module infrastructure/database/masters-seeder
 * @description
 * Idempotently provisions curated platform-shared reference taxonomies
 * (Blood Groups, Dosage Forms, Routes, Specimen Types, Lab Test Categories,
 * Allergens, Symptoms, Qualifications, Consultation Types, Service Categories,
 * Imaging Modalities, UOMs, ICD-10 terminology) and clinic baseline masters
 * (Insurance Providers, Payment Methods, Expense Categories, Procedures Catalog,
 * Lab Reference Ranges, Cancellation Reasons) without overwriting tenant customizations.
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

interface RefTableSeed {
  code: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  isGlobalShared: boolean;
  items: ReadonlyArray<{ code: string; label: string; sortOrder: number; description?: string }>;
}

const REFERENCE_TAXONOMIES: readonly RefTableSeed[] = [
  {
    code: 'BLOOD_GROUPS',
    name: 'Blood Groups',
    category: 'clinical',
    description: 'Standard ABO/Rh blood group classifications used across patient, donor, and staff records.',
    icon: 'Droplets',
    isGlobalShared: true,
    items: [
      { code: 'O_POS', label: 'O+', sortOrder: 1 },
      { code: 'O_NEG', label: 'O-', sortOrder: 2 },
      { code: 'A_POS', label: 'A+', sortOrder: 3 },
      { code: 'A_NEG', label: 'A-', sortOrder: 4 },
      { code: 'B_POS', label: 'B+', sortOrder: 5 },
      { code: 'B_NEG', label: 'B-', sortOrder: 6 },
      { code: 'AB_POS', label: 'AB+', sortOrder: 7 },
      { code: 'AB_NEG', label: 'AB-', sortOrder: 8 },
    ],
  },
  {
    code: 'QUALIFICATIONS',
    name: 'Medical Qualifications',
    category: 'healthcare',
    description: 'Standardized clinician degrees and board credentials displayed on practitioner profiles and prescriptions.',
    icon: 'GraduationCap',
    isGlobalShared: true,
    items: [
      { code: 'MBBS', label: 'MBBS', sortOrder: 1, description: 'Bachelor of Medicine, Bachelor of Surgery' },
      { code: 'MD', label: 'MD', sortOrder: 2, description: 'Doctor of Medicine' },
      { code: 'MS', label: 'MS', sortOrder: 3, description: 'Master of Surgery' },
      { code: 'DNB', label: 'DNB', sortOrder: 4, description: 'Diplomate of National Board' },
      { code: 'DM', label: 'DM', sortOrder: 5, description: 'Doctorate of Medicine (Super-Specialty)' },
      { code: 'BDS', label: 'BDS', sortOrder: 6, description: 'Bachelor of Dental Surgery' },
      { code: 'RN', label: 'RN / B.Sc Nursing', sortOrder: 7, description: 'Registered Nurse' },
      { code: 'RPH', label: 'B.Pharm / RPh', sortOrder: 8, description: 'Registered Pharmacist' },
    ],
  },
  {
    code: 'SYMPTOMS',
    name: 'Symptoms & Chief Complaints',
    category: 'clinical',
    description: 'Reusable clinical symptom nomenclature for encounter triage and camp screenings.',
    icon: 'Thermometer',
    isGlobalShared: true,
    items: [
      { code: 'FEVER', label: 'Fever / Pyrexia', sortOrder: 1 },
      { code: 'COUGH', label: 'Persistent Cough', sortOrder: 2 },
      { code: 'DYSPNEA', label: 'Shortness of Breath', sortOrder: 3 },
      { code: 'CHEST_PAIN', label: 'Chest Pain / Tightness', sortOrder: 4 },
      { code: 'HEADACHE', label: 'Headache / Migraine', sortOrder: 5 },
      { code: 'FATIGUE', label: 'Generalized Fatigue', sortOrder: 6 },
      { code: 'ABDOMINAL_PAIN', label: 'Abdominal Pain', sortOrder: 7 },
      { code: 'RASH', label: 'Cutaneous Rash / Pruritus', sortOrder: 8 },
    ],
  },
  {
    code: 'ALLERGENS',
    name: 'Allergens Catalogue',
    category: 'clinical',
    description: 'Standard drug, food, and environmental allergens referenced in EHR safety warnings.',
    icon: 'AlertOctagon',
    isGlobalShared: true,
    items: [
      { code: 'PENICILLIN', label: 'Penicillin / Beta-Lactams', sortOrder: 1, description: 'Drug allergen' },
      { code: 'SULFA', label: 'Sulfonamides', sortOrder: 2, description: 'Drug allergen' },
      { code: 'NSAIDS', label: 'NSAIDs / Ibuprofen', sortOrder: 3, description: 'Drug allergen' },
      { code: 'ASPIRIN', label: 'Aspirin', sortOrder: 4, description: 'Drug allergen' },
      { code: 'LATEX', label: 'Natural Rubber Latex', sortOrder: 5, description: 'Environmental / Contact' },
      { code: 'PEANUT', label: 'Peanuts & Tree Nuts', sortOrder: 6, description: 'Food allergen' },
      { code: 'CONTRAST', label: 'Iodinated Contrast Media', sortOrder: 7, description: 'Diagnostic agent' },
    ],
  },
  {
    code: 'DOSAGE_FORMS',
    name: 'Dosage Forms',
    category: 'medical-catalog',
    description: 'Physical pharmaceutical dosage forms assigned to formulary medicines.',
    icon: 'Pill',
    isGlobalShared: true,
    items: [
      { code: 'TABLET', label: 'Tablet', sortOrder: 1 },
      { code: 'CAPSULE', label: 'Capsule', sortOrder: 2 },
      { code: 'SYRUP', label: 'Syrup', sortOrder: 3 },
      { code: 'INJECTABLE', label: 'Injectable', sortOrder: 4 },
      { code: 'OINTMENT', label: 'Ointment', sortOrder: 5 },
      { code: 'DROPS', label: 'Drops', sortOrder: 6 },
      { code: 'INHALER', label: 'Inhaler', sortOrder: 7 },
      { code: 'SUSPENSION', label: 'Suspension', sortOrder: 8 },
    ],
  },
  {
    code: 'DRUG_CATEGORIES',
    name: 'Drug Therapeutic Categories',
    category: 'medical-catalog',
    description: 'Pharmacological drug classes organizing pharmacy formulary inventory.',
    icon: 'FolderHeart',
    isGlobalShared: true,
    items: [
      { code: 'ANTIBIOTIC', label: 'Antibiotic / Antimicrobial', sortOrder: 1 },
      { code: 'ANALGESIC', label: 'Analgesic / Antipyretic', sortOrder: 2 },
      { code: 'CARDIOVASCULAR', label: 'Cardiovascular & Antihypertensive', sortOrder: 3 },
      { code: 'ANTIDIABETIC', label: 'Antidiabetic & Metabolic', sortOrder: 4 },
      { code: 'RESPIRATORY', label: 'Respiratory & Bronchodilator', sortOrder: 5 },
      { code: 'ANTIHISTAMINE', label: 'Antihistamine / Antiallergic', sortOrder: 6 },
      { code: 'SUPPLEMENT', label: 'Vitamins & Supplements', sortOrder: 7 },
    ],
  },
  {
    code: 'ADMINISTRATION_ROUTES',
    name: 'Routes of Administration',
    category: 'medical-catalog',
    description: 'Standardized clinical routes selectable during e-prescription authoring.',
    icon: 'Syringe',
    isGlobalShared: true,
    items: [
      { code: 'ORAL', label: 'Oral (PO)', sortOrder: 1 },
      { code: 'IV', label: 'Intravenous (IV)', sortOrder: 2 },
      { code: 'IM', label: 'Intramuscular (IM)', sortOrder: 3 },
      { code: 'SC', label: 'Subcutaneous (SC)', sortOrder: 4 },
      { code: 'TOPICAL', label: 'Topical', sortOrder: 5 },
      { code: 'INHALATION', label: 'Inhalation', sortOrder: 6 },
      { code: 'OPHTHALMIC', label: 'Ophthalmic', sortOrder: 7 },
      { code: 'OTIC', label: 'Otic', sortOrder: 8 },
      { code: 'SUBLINGUAL', label: 'Sublingual', sortOrder: 9 },
    ],
  },
  {
    code: 'PHARMACY_STORES',
    name: 'Pharmacy Stores & Dispensaries',
    category: 'medical-catalog',
    description: 'Internal dispensary and stock holding sub-locations for pharmacy transfers and adjustments.',
    icon: 'Warehouse',
    isGlobalShared: false,
    items: [
      { code: 'MAIN_PHARMACY', label: 'Main Pharmacy', sortOrder: 1 },
      { code: 'WARD_STORE', label: 'Ward Store', sortOrder: 2 },
      { code: 'OT_STORE', label: 'OT Store', sortOrder: 3 },
      { code: 'ICU_STORE', label: 'ICU Store', sortOrder: 4 },
    ],
  },
  {
    code: 'SUPPLIER_CATEGORIES',
    name: 'Supplier Categories',
    category: 'medical-catalog',
    description: 'Procurement vendor classifications for pharmacy and medical equipment suppliers.',
    icon: 'Truck',
    isGlobalShared: true,
    items: [
      { code: 'PHARMA_DISTRIBUTOR', label: 'Pharmaceutical Distributor', sortOrder: 1 },
      { code: 'MANUFACTURER', label: 'Manufacturer', sortOrder: 2 },
      { code: 'GENERIC_SUPPLIER', label: 'Generic Medicine Supplier', sortOrder: 3 },
      { code: 'CONSUMABLES_DEVICES', label: 'Consumables & Devices', sortOrder: 4 },
      { code: 'INJECTABLES_VACCINES', label: 'Injectables & Vaccines', sortOrder: 5 },
    ],
  },
  {
    code: 'LAB_TEST_CATEGORIES',
    name: 'Laboratory Test Categories',
    category: 'laboratory',
    description: 'Diagnostic laboratory disciplines categorizing clinical lab panels and reports.',
    icon: 'FlaskConical',
    isGlobalShared: true,
    items: [
      { code: 'HEMATOLOGY', label: 'Hematology', sortOrder: 1 },
      { code: 'BIOCHEMISTRY', label: 'Biochemistry', sortOrder: 2 },
      { code: 'MICROBIOLOGY', label: 'Microbiology', sortOrder: 3 },
      { code: 'PATHOLOGY', label: 'Pathology', sortOrder: 4 },
      { code: 'IMMUNOLOGY', label: 'Immunology & Serology', sortOrder: 5 },
      { code: 'ENDOCRINOLOGY', label: 'Endocrinology', sortOrder: 6 },
    ],
  },
  {
    code: 'SPECIMEN_TYPES',
    name: 'Specimen Types',
    category: 'laboratory',
    description: 'Standard diagnostic sample types required for lab test collection workflows.',
    icon: 'TestTube',
    isGlobalShared: true,
    items: [
      { code: 'BLOOD', label: 'Whole Blood', sortOrder: 1 },
      { code: 'SERUM', label: 'Serum', sortOrder: 2 },
      { code: 'PLASMA', label: 'Plasma', sortOrder: 3 },
      { code: 'URINE', label: 'Urine', sortOrder: 4 },
      { code: 'SWAB', label: 'Throat / Nasal Swab', sortOrder: 5 },
      { code: 'STOOL', label: 'Stool Sample', sortOrder: 6 },
      { code: 'SPUTUM', label: 'Sputum', sortOrder: 7 },
    ],
  },
  {
    code: 'IMAGING_MODALITIES',
    name: 'Imaging Modalities',
    category: 'laboratory',
    description: 'Standard diagnostic radiology & RIS/PACS imaging modalities.',
    icon: 'ScanLine',
    isGlobalShared: true,
    items: [
      { code: 'XRAY', label: 'X-Ray', sortOrder: 1 },
      { code: 'MRI', label: 'MRI', sortOrder: 2 },
      { code: 'CT', label: 'CT Scan', sortOrder: 3 },
      { code: 'ULTRASOUND', label: 'Ultrasound', sortOrder: 4 },
      { code: 'MAMMOGRAPHY', label: 'Mammography', sortOrder: 5 },
    ],
  },
  {
    code: 'SERVICE_CATEGORIES',
    name: 'Service Categories',
    category: 'services',
    description: 'Standard clinical billing & tariff service groups decoupled from HR departments.',
    icon: 'Tags',
    isGlobalShared: true,
    items: [
      { code: 'CONSULTATION', label: 'Consultation', sortOrder: 1 },
      { code: 'LABORATORY', label: 'Laboratory Diagnostics', sortOrder: 2 },
      { code: 'PROCEDURE', label: 'In-Clinic Procedure', sortOrder: 3 },
      { code: 'PHARMACY', label: 'Pharmacy & Formulary', sortOrder: 4 },
      { code: 'PACKAGE', label: 'Health Package', sortOrder: 5 },
      { code: 'RADIOLOGY', label: 'Diagnostic Imaging', sortOrder: 6 },
    ],
  },
  {
    code: 'CONSULTATION_TYPES',
    name: 'Consultation & Visit Types',
    category: 'services',
    description: 'Standardized appointment and care delivery encounter types across clinic front-desk and scheduling.',
    icon: 'CalendarCheck',
    isGlobalShared: true,
    items: [
      { code: 'CONSULTATION', label: 'In-Person Consultation', sortOrder: 1 },
      { code: 'FOLLOW_UP', label: 'Follow-Up Visit', sortOrder: 2 },
      { code: 'TELEHEALTH', label: 'Video / Telehealth Consultation', sortOrder: 3 },
      { code: 'EMERGENCY', label: 'Urgent / Emergency Triage', sortOrder: 4 },
    ],
  },
];

/**
 * Builds an idempotent primary key scoped to the target tenant so multi-tenant
 * seeding never collides on global PRIMARY KEY constraints while keeping `'system'`
 * deterministic IDs unchanged.
 */
function scopedSeedId(baseId: string, tenantId: string): string {
  if (tenantId === 'system') {
    return baseId;
  }
  const normalizedTenant = tenantId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 24);
  const candidate = `${baseId}_${normalizedTenant}`;
  return candidate.length <= 64 ? candidate : candidate.slice(0, 64);
}

@Injectable()
export class MastersSeederService {
  private readonly logger = new Logger(MastersSeederService.name);

  async seedMasters(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[MastersSeeder] Seeding MDM baseline taxonomies and domain catalogs for '${tenantId}'...`);

    // 1. Mark platform-shared geographic countries & states/cities as globally readable from 'system'
    if (tenantId === 'system') {
      await client.query(`UPDATE cln_countries SET is_global_shared = true WHERE tenant_id = 'system'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'USA', phone_code = '+1' WHERE tenant_id = 'system' AND code = 'US'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'CAN', phone_code = '+1' WHERE tenant_id = 'system' AND code = 'CA'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'GBR', phone_code = '+44' WHERE tenant_id = 'system' AND code = 'UK'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'DEU', phone_code = '+49' WHERE tenant_id = 'system' AND code = 'DE'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'IND', phone_code = '+91' WHERE tenant_id = 'system' AND code = 'IN'`);
      await client.query(`UPDATE cln_countries SET iso_alpha3 = 'AUS', phone_code = '+61' WHERE tenant_id = 'system' AND code = 'AU'`);
      await client.query(`UPDATE cln_states SET is_global_shared = true WHERE tenant_id = 'system'`);
      await client.query(`UPDATE cln_cities SET is_global_shared = true WHERE tenant_id = 'system'`);
    }

    // 2. Seed structured Reference Tables & Lookup Items
    for (const tax of REFERENCE_TAXONOMIES) {
      const tableTenant = tax.isGlobalShared ? 'system' : tenantId;
      await client.query(
        `INSERT INTO reference_tables (id, tenant_id, code, name, description, category, icon, is_hierarchical, is_system, is_global_shared)
         VALUES ($1, $2, $3, $4, $5, $6, $7, false, true, $8)
         ON CONFLICT (tenant_id, code) DO UPDATE
         SET name = EXCLUDED.name, description = EXCLUDED.description, category = EXCLUDED.category,
             icon = EXCLUDED.icon, is_global_shared = EXCLUDED.is_global_shared, updated_at = NOW()`,
        [
          scopedSeedId(`reftbl_${tax.code.toLowerCase()}`, tableTenant),
          tableTenant,
          tax.code,
          tax.name,
          tax.description,
          tax.category,
          tax.icon,
          tax.isGlobalShared,
        ],
      );

      for (const item of tax.items) {
        // Target-less ON CONFLICT ignores either PK(id) or UNIQUE(tenant_id, table_code, code) safely.
        await client.query(
          `INSERT INTO reference_items (id, tenant_id, table_code, code, label, description, sort_order, is_active, status, is_global_shared)
           VALUES ($1, $2, $3, $4, $5, $6, $7, true, 'Active', $8)
           ON CONFLICT DO NOTHING`,
          [
            scopedSeedId(`ref_${tax.code.toLowerCase()}_${item.code.toLowerCase()}`, tableTenant),
            tableTenant,
            tax.code,
            item.code,
            item.label,
            item.description || null,
            item.sortOrder,
            tax.isGlobalShared,
          ],
        );
      }
    }

    // 3. Seed Baseline Units of Measurement (cat_uoms)
    await client.query(
      `INSERT INTO cat_uoms (id, tenant_id, uom_code, uom_name, is_integer, status, is_active, is_global_shared, description)
       VALUES
         ('uom_pcs', 'system', 'PCS', 'Pieces / Tablets', true, 'Active', true, true, 'Discrete unit count'),
         ('uom_mg', 'system', 'MG', 'Milligrams (mg)', false, 'Active', true, true, 'Metric medication mass unit'),
         ('uom_ml', 'system', 'ML', 'Milliliters (mL)', false, 'Active', true, true, 'Liquid volume unit'),
         ('uom_mgdl', 'system', 'MG_DL', 'mg/dL', false, 'Active', true, true, 'Clinical chemistry serum concentration'),
         ('uom_pct', 'system', 'PERCENT', '%', false, 'Active', true, true, 'Percentage lab unit (e.g. HbA1c)'),
         ('uom_ul', 'system', 'CELLS_UL', 'cells/uL', true, 'Active', true, true, 'Hematology cell count unit'),
         ('uom_vial', 'system', 'VIAL', 'Vial / Ampoule', true, 'Active', true, true, 'Injectable container unit')
       ON CONFLICT DO NOTHING`,
    );

    // 4. Seed Clinical Terminology Concepts (ICD-10 / LOINC)
    await client.query(
      `INSERT INTO cln_terminology_concepts (id, tenant_id, concept_code, code_system, display_name, concept_class, description, is_active, is_global_shared, status)
       VALUES
         ('term_i10', 'system', 'I10', 'ICD-10', 'Essential (primary) hypertension', 'DIAGNOSIS', 'Chronic elevated arterial blood pressure without known secondary cause.', true, true, 'Active'),
         ('term_e11_9', 'system', 'E11.9', 'ICD-10', 'Type 2 diabetes mellitus without complications', 'DIAGNOSIS', 'Adult-onset non-insulin-dependent metabolic glycemic disorder.', true, true, 'Active'),
         ('term_j06_9', 'system', 'J06.9', 'ICD-10', 'Acute upper respiratory infection, unspecified', 'DIAGNOSIS', 'Viral or bacterial upper airway inflammation.', true, true, 'Active'),
         ('term_j45_909', 'system', 'J45.909', 'ICD-10', 'Unspecified asthma, uncomplicated', 'DIAGNOSIS', 'Chronic reactive airway bronchospasm.', true, true, 'Active'),
         ('term_k21_9', 'system', 'K21.9', 'ICD-10', 'Gastro-esophageal reflux disease without esophagitis', 'DIAGNOSIS', 'Recurrent acid reflux symptomatology.', true, true, 'Active'),
         ('term_m54_5', 'system', 'M54.5', 'ICD-10', 'Low back pain', 'DIAGNOSIS', 'Lumbar musculoskeletal pain.', true, true, 'Active'),
         ('term_loinc_4548_4', 'system', '4548-4', 'LOINC', 'Hemoglobin A1c/Hemoglobin.total in Blood', 'LAB_PANEL', 'Glycated hemoglobin diagnostic assay.', true, true, 'Active')
       ON CONFLICT DO NOTHING`,
    );

    // 5. Seed Clinic Procedures Catalog
    await client.query(
      `INSERT INTO cln_procedures_catalog (id, tenant_id, code, name, category, snomed_cpt_code, specialty_name, default_duration_minutes, base_price, description, status, is_active)
       VALUES
         ($2, $1, 'PROC-ECG-12', '12-Lead Electrocardiogram (ECG)', 'CARDIOLOGY', '93000', 'Cardiology', 20, 60.0000, 'Resting 12-lead surface ECG acquisition and tracing.', 'Active', true),
         ($3, $1, 'PROC-NEB-01', 'Bronchodilator Nebulization Therapy', 'RESPIRATORY', '94640', 'Internal Medicine', 25, 35.0000, 'Pressurized aerosol inhalation therapy for acute bronchospasm.', 'Active', true),
         ($4, $1, 'PROC-SUT-01', 'Minor Laceration Wound Closure', 'MINOR_SURGERY', '12001', 'Orthopedics', 45, 180.0000, 'Sterile irrigation, debridement, and simple interrupted suturing.', 'Active', true),
         ($5, $1, 'PROC-ENT-01', 'Cerumen Impaction Irrigation', 'ENT', '69209', 'Internal Medicine', 20, 45.0000, 'Warm saline auditory canal irrigation.', 'Active', true)
       ON CONFLICT DO NOTHING`,
      [
        tenantId,
        scopedSeedId('proccat_ecg', tenantId),
        scopedSeedId('proccat_neb', tenantId),
        scopedSeedId('proccat_suture', tenantId),
        scopedSeedId('proccat_ear_lavage', tenantId),
      ],
    );

    // 6. Seed Default Insurance Providers / TPAs
    await client.query(
      `INSERT INTO cln_insurance_providers (id, tenant_id, code, name, payer_type, phone, email, claim_turnaround_days, coverage_notes, status, is_active)
       VALUES
         ($2, $1, 'BLUESHIELD', 'BlueShield Health', 'PRIVATE_INSURER', '+1-800-555-0191', 'claims@blueshield.example', 14, 'Outpatient specialist & diagnostic panel pre-auth required over $500.', 'Active', true),
         ($3, $1, 'MEDICARE_PLUS', 'MediCare Plus', 'GOVERNMENT_TPA', '+1-800-555-0192', 'provider-desk@medicareplus.example', 21, 'Standard geriatric primary & chronic diabetes care network.', 'Active', true),
         ($4, $1, 'SECURELIFE', 'SecureLife Insurance', 'CORPORATE_TPA', '+1-800-555-0193', 'tpa@securelife.example', 10, 'Corporate group outpatient and cashless pharmacy benefit.', 'Active', true)
       ON CONFLICT DO NOTHING`,
      [
        tenantId,
        scopedSeedId('ins_blueshield', tenantId),
        scopedSeedId('ins_medicare_plus', tenantId),
        scopedSeedId('ins_securelife', tenantId),
      ],
    );

    // 7. Ensure Financial & Service Normalized Tables Have Baselines Without Colliding With Backfilled Settings IDs
    await client.query(
      `INSERT INTO cln_payment_methods (id, tenant_id, code, name, method_type, requires_reference, is_system, status, is_active)
       VALUES
         ($2, $1, 'CREDIT_DEBIT_CARD', 'Credit / Debit Card', 'CARD', true, true, 'Active', true),
         ($3, $1, 'UPI_INSTANT_BANK', 'UPI / Instant Bank', 'DIGITAL', true, true, 'Active', true),
         ($4, $1, 'CASH_COUNTER', 'Cash Counter', 'CASH', false, true, 'Active', true),
         ($5, $1, 'BANK_TRANSFER', 'Bank Transfer', 'BANK', true, false, 'Active', true),
         ($6, $1, 'TPA_INSURANCE_SETTLEMENT', 'TPA Insurance Settlement', 'INSURANCE', true, true, 'Active', true)
       ON CONFLICT DO NOTHING`,
      [
        tenantId,
        scopedSeedId('pm_card', tenantId),
        scopedSeedId('pm_upi', tenantId),
        scopedSeedId('pm_cash', tenantId),
        scopedSeedId('pm_bank_xfer', tenantId),
        scopedSeedId('pm_ins', tenantId),
      ],
    );

    await client.query(
      `INSERT INTO cln_expense_categories (id, tenant_id, code, name, description, status, is_active)
       VALUES
         ($2, $1, 'CONSUMABLES', 'Medical Consumables', 'Syringes, gloves, sterile dressings, and clinical disposables.', 'Active', true),
         ($3, $1, 'LABORATORY', 'Laboratory Reagents', 'Diagnostic analyzer cartridges and staining kits.', 'Active', true),
         ($4, $1, 'FACILITIES', 'Facility & Equipment Maintenance', 'Biomedical calibration, HVAC, and clinic utilities.', 'Active', true),
         ($5, $1, 'PHARMACY', 'Pharmacy Cold-Chain Storage', 'Vaccine refrigeration monitoring and storage upkeep.', 'Active', true),
         ($6, $1, 'OFFICE', 'Administrative & Office Supplies', 'Printing consumables and reception stationery.', 'Active', true)
       ON CONFLICT DO NOTHING`,
      [
        tenantId,
        scopedSeedId('cat_consumables', tenantId),
        scopedSeedId('cat_laboratory', tenantId),
        scopedSeedId('cat_facilities', tenantId),
        scopedSeedId('cat_pharmacy', tenantId),
        scopedSeedId('cat_office', tenantId),
      ],
    );

    await client.query(
      `INSERT INTO cln_cancellation_reasons (id, tenant_id, code, reason, applies_to, is_required, status, is_active)
       VALUES
         ($2, $1, 'PATIENT_SCHEDULE_CONFLICT', 'Patient schedule conflict', 'APPOINTMENT', true, 'Active', true),
         ($3, $1, 'PHYSICIAN_EMERGENCY', 'Physician called to emergency consultation', 'APPOINTMENT', true, 'Active', true),
         ($4, $1, 'DUPLICATE_BOOKING', 'Duplicate appointment booking', 'APPOINTMENT', false, 'Active', true)
       ON CONFLICT DO NOTHING`,
      [
        tenantId,
        scopedSeedId('cr_01', tenantId),
        scopedSeedId('cr_02', tenantId),
        scopedSeedId('cr_03', tenantId),
      ],
    );

    // 8. Seed Normalized Lab Reference Ranges & Pincodes for Seeded Lab Tests/Cities
    await client.query(
      `INSERT INTO cln_lab_reference_ranges (id, tenant_id, lab_test_id, age_group, sex, min_age_years, max_age_years, min_value, max_value, critical_low, critical_high, unit, reference_text, status, is_active)
       SELECT $2::varchar, tenant_id, id, 'ADULT', 'ANY', 18, 120, 4.0000, 5.6000, NULL, 9.0000, '%', 'Normal <5.7%; Prediabetes 5.7-6.4%; Diabetes >=6.5%', 'Active', true
       FROM cln_lab_tests WHERE tenant_id = $1 AND test_code = 'LAB-HBA1C-01'
       ON CONFLICT DO NOTHING`,
      [tenantId, scopedSeedId('lrr_hba1c_adult', tenantId)],
    );

    await client.query(
      `INSERT INTO cln_lab_reference_ranges (id, tenant_id, lab_test_id, age_group, sex, min_age_years, max_age_years, min_value, max_value, critical_low, critical_high, unit, reference_text, status, is_active)
       SELECT $2::varchar, tenant_id, id, 'ADULT', 'ANY', 18, 120, 0.0000, 200.0000, NULL, 300.0000, 'mg/dL', 'Total Cholesterol desirable <200 mg/dL', 'Active', true
       FROM cln_lab_tests WHERE tenant_id = $1 AND test_code = 'LAB-LIPID-01'
       ON CONFLICT DO NOTHING`,
      [tenantId, scopedSeedId('lrr_lipid_adult', tenantId)],
    );

    await client.query(
      `INSERT INTO cln_pincodes (id, tenant_id, code, area_name, district_name, city_id, city_name, state_name, country_code, status, is_active)
       SELECT $2::varchar, tenant_id, '10001', 'Chelsea / Midtown Medical Corridor', 'Manhattan', id, name, state_name, country_code, 'Active', true
       FROM cln_cities WHERE tenant_id = $1 AND LOWER(name) = 'new york city'
       ON CONFLICT DO NOTHING`,
      [tenantId, scopedSeedId('pin_nyc_10001', tenantId)],
    );
  }
}
