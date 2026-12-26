/**
 * @fileoverview Centralized Declarative Configs for Reference-Table Backed Masters
 * @module features/masters/config/reference-master-configs
 */

import { createElement } from 'react';
import { GenericReferenceMasterPage, type GenericReferenceMasterPageProps } from '../components/GenericReferenceMasterPage';

export const REFERENCE_MASTER_CONFIGS = {
  qualifications: {
    masterKey: 'qualifications',
    tableCode: 'QUALIFICATIONS',
    title: 'Medical Qualifications',
    singularName: 'Qualification',
    categoryLabel: 'Healthcare Masters',
    description: 'Accredited medical degrees, clinical fellowships, and board credentials used on doctor profiles.',
  },
  symptoms: {
    masterKey: 'symptoms',
    tableCode: 'SYMPTOMS',
    title: 'Symptoms & Chief Complaints',
    singularName: 'Symptom',
    categoryLabel: 'Clinical Masters',
    description: 'Standardized triage chief complaints and clinical presenting symptoms.',
  },
  allergens: {
    masterKey: 'allergens',
    tableCode: 'ALLERGENS',
    title: 'Allergens & Sensitivities',
    singularName: 'Allergen',
    categoryLabel: 'Clinical Masters',
    description: 'Drug, food, and environmental allergens referenced in EHR allergy safety alerts.',
  },
  'blood-groups': {
    masterKey: 'blood-groups',
    tableCode: 'BLOOD_GROUPS',
    title: 'Blood Groups',
    singularName: 'Blood Group',
    categoryLabel: 'Clinical Masters',
    description: 'ABO/Rh blood group classifications used across patient registration, staff profiles, and blood bank.',
  },
  'drug-categories': {
    masterKey: 'drug-categories',
    tableCode: 'DRUG_CATEGORIES',
    title: 'Drug Categories',
    singularName: 'Drug Category',
    categoryLabel: 'Medical Catalogs',
    description: 'Therapeutic classes organizing pharmacy formulary drugs and dispense workflows.',
  },
  'dosage-forms': {
    masterKey: 'dosage-forms',
    tableCode: 'DOSAGE_FORMS',
    title: 'Dosage Forms',
    singularName: 'Dosage Form',
    categoryLabel: 'Medical Catalogs',
    description: 'Standard pharmaceutical delivery forms (Tablet, Capsule, Syrup, Injection, Cream).',
  },
  routes: {
    masterKey: 'routes',
    tableCode: 'ADMINISTRATION_ROUTES',
    title: 'Routes of Administration',
    singularName: 'Route',
    categoryLabel: 'Medical Catalogs',
    description: 'Clinical administration routes used during prescription authoring (Oral, IV, IM, Topical).',
  },
  'pharmacy-stores': {
    masterKey: 'pharmacy-stores',
    tableCode: 'PHARMACY_STORES',
    title: 'Pharmacy Stores & Counters',
    singularName: 'Pharmacy Store',
    categoryLabel: 'Medical Catalogs',
    description: 'Dispensary locations and inventory transfer stock stores across clinic facilities.',
  },
  'supplier-categories': {
    masterKey: 'supplier-categories',
    tableCode: 'SUPPLIER_CATEGORIES',
    title: 'Supplier Categories',
    singularName: 'Supplier Category',
    categoryLabel: 'Medical Catalogs',
    description: 'Vendor classifications organizing pharmaceuticals, diagnostics, and medical consumables.',
  },
  'test-categories': {
    masterKey: 'test-categories',
    tableCode: 'LAB_TEST_CATEGORIES',
    title: 'Lab Test Categories',
    singularName: 'Test Category',
    categoryLabel: 'Laboratory Masters',
    description: 'Diagnostic laboratory departments and panel groupings (Hematology, Biochemistry, Microbiology).',
  },
  'specimen-types': {
    masterKey: 'specimen-types',
    tableCode: 'SPECIMEN_TYPES',
    title: 'Specimen Types',
    singularName: 'Specimen Type',
    categoryLabel: 'Laboratory Masters',
    description: 'Sample types required for lab test collection (Serum, Whole Blood, Urine, Swab).',
  },
  'imaging-modalities': {
    masterKey: 'imaging-modalities',
    tableCode: 'IMAGING_MODALITIES',
    title: 'Imaging Modalities',
    singularName: 'Modality',
    categoryLabel: 'Laboratory Masters',
    description: 'Radiology and PACS modalities (X-Ray, CT, MRI, Ultrasound, Echo) used for imaging orders.',
  },
  'service-categories': {
    masterKey: 'service-categories',
    tableCode: 'SERVICE_CATEGORIES',
    title: 'Service Categories',
    singularName: 'Service Category',
    categoryLabel: 'Service Masters',
    description: 'Top-level classification of clinic consultations, procedures, and diagnostic services.',
  },
  'consultation-types': {
    masterKey: 'consultation-types',
    tableCode: 'CONSULTATION_TYPES',
    title: 'Consultation & Visit Types',
    singularName: 'Consultation Type',
    categoryLabel: 'Service Masters',
    description: 'Appointment encounter types configured for scheduling and queue routing.',
  },
} as const satisfies Record<string, GenericReferenceMasterPageProps>;

export type ReferenceMasterConfigKey = keyof typeof REFERENCE_MASTER_CONFIGS;

/** Shared route wrapper avoiding duplicated JSX across configured reference-table master routes. */
export function ConfiguredReferenceMasterRoute({ configKey }: { configKey: ReferenceMasterConfigKey }) {
  const cfg = REFERENCE_MASTER_CONFIGS[configKey];
  return createElement(GenericReferenceMasterPage, cfg);
}
