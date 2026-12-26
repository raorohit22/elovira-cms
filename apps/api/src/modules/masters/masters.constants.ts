/**
 * @fileoverview Master Data Management (MDM) Constants & Category Definitions
 * @module modules/masters/masters.constants
 */

import type { MasterCategoryKey } from '@elovira/contracts';

export interface MasterCategoryMetadata {
  readonly category: MasterCategoryKey;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly sortOrder: number;
}

export const MASTER_CATEGORIES: readonly MasterCategoryMetadata[] = [
  {
    category: 'geographic',
    label: 'Geographic Masters',
    description: 'Standardized countries, states, cities, districts, and postal pincodes.',
    icon: 'Globe2',
    sortOrder: 1,
  },
  {
    category: 'healthcare',
    label: 'Healthcare Masters',
    description: 'Clinical departments, medical specializations, qualifications, designations, and provider directory.',
    icon: 'Stethoscope',
    sortOrder: 2,
  },
  {
    category: 'clinical',
    label: 'Clinical Masters',
    description: 'ICD-10/LOINC terminology, symptoms, allergens, clinical procedures, and blood groups.',
    icon: 'HeartPulse',
    sortOrder: 3,
  },
  {
    category: 'medical-catalog',
    label: 'Medical Catalogs',
    description: 'Formulary medicines, therapeutic classes, dosage forms, routes, UOMs, and verified suppliers.',
    icon: 'Pill',
    sortOrder: 4,
  },
  {
    category: 'laboratory',
    label: 'Laboratory Masters',
    description: 'Diagnostic test catalogs, categories, specimen types, stratified reference ranges, and imaging modalities.',
    icon: 'FlaskConical',
    sortOrder: 5,
  },
  {
    category: 'financial',
    label: 'Financial Masters',
    description: 'Payment methods, expense categories, insurance TPAs, tax rules, and active currencies.',
    icon: 'Landmark',
    sortOrder: 6,
  },
  {
    category: 'services',
    label: 'Service Masters',
    description: 'Outpatient tariff services, service categories, checkup packages, consultation types, and cancellation reasons.',
    icon: 'BriefcaseMedical',
    sortOrder: 7,
  },
];

export const REFERENCE_MASTER_KEYS: Readonly<Record<string, string>> = {
  qualifications: 'QUALIFICATIONS',
  'blood-groups': 'BLOOD_GROUPS',
  symptoms: 'SYMPTOMS',
  allergens: 'ALLERGENS',
  'dosage-forms': 'DOSAGE_FORMS',
  'drug-categories': 'DRUG_CATEGORIES',
  routes: 'ADMINISTRATION_ROUTES',
  stores: 'PHARMACY_STORES',
  'supplier-categories': 'SUPPLIER_CATEGORIES',
  'test-categories': 'LAB_TEST_CATEGORIES',
  'specimen-types': 'SPECIMEN_TYPES',
  modalities: 'IMAGING_MODALITIES',
  'service-categories': 'SERVICE_CATEGORIES',
  'consultation-types': 'CONSULTATION_TYPES',
};
