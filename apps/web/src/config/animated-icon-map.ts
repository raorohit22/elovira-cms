/**
 * @fileoverview Centralized Semantic Mapper from Modules, NavItems, Dashboards & Masters
 * to `@elovira/ui/icons` Proprietary Animated Icon Keys
 * @module config/animated-icon-map
 */

import type { DashboardViewId } from '@elovira/contracts';
import type { EloviraIconKey } from '@elovira/ui/icons';
import type { ModuleId } from './module-registry-types';
import type { NavItem } from '@/types/navigation';

/** Direct 1:1 mapping for all 20 registered application modules. */
export const MODULE_ANIMATED_ICON_MAP: Readonly<Record<ModuleId, EloviraIconKey>> = {
  registrations: 'patients',
  opd: 'doctors',
  scheduling: 'appointments',
  'health-checkup': 'health_checkup',
  'patient-docs': 'medical_records',
  laboratory: 'lab',
  radiology: 'radiology',
  pharmacy: 'pharmacy',
  inventory: 'inventory',
  purchase: 'purchase',
  billing: 'billing',
  accounts: 'accounts',
  assets: 'assets',
  employee: 'employees',
  'hr-payroll': 'payroll',
  'duty-roster': 'duty_roster',
  'mis-reports': 'reports',
  logs: 'security',
  masters: 'masters',
  setup: 'setup',
};

/** Direct mapping for all 10 unified dashboard views. */
export const DASHBOARD_VIEW_ICON_MAP: Readonly<Record<DashboardViewId, EloviraIconKey>> = {
  overview: 'dashboard',
  clinical: 'encounters',
  'front-desk': 'queue',
  workforce: 'employees',
  financial: 'billing',
  pharmacy: 'pharmacy',
  diagnostics: 'lab',
  patients: 'patients',
  admin: 'setup',
  reports: 'reports',
};

/** Distinct mapping for all 37 Masters catalog entries (zero repeated sibling icons per category). */
export const MASTER_ENTRY_ICON_MAP: Readonly<Record<string, EloviraIconKey>> = {
  // Geographic Masters (4)
  countries: 'globe',
  states: 'regions',
  cities: 'cities',
  pincodes: 'branches',
  // Healthcare Masters (5)
  specialties: 'specialties',
  departments: 'employees',
  designations: 'roles',
  qualifications: 'qualifications',
  'doctors-directory': 'doctors',
  // Clinical Masters (5)
  diagnoses: 'encounters',
  symptoms: 'vitals',
  allergens: 'allergens',
  procedures: 'procedures',
  'blood-groups': 'blood_groups',
  // Medical Catalog (8)
  medicines: 'pharmacy',
  'drug-categories': 'medical_records',
  'dosage-forms': 'prescriptions',
  routes: 'routes',
  uoms: 'uoms',
  'pharmacy-stores': 'inventory',
  suppliers: 'purchase',
  'supplier-categories': 'tags',
  // Laboratory Masters (5)
  'lab-tests': 'lab',
  'test-categories': 'tags',
  'specimen-types': 'specimens',
  'reference-ranges': 'reports',
  'imaging-modalities': 'radiology',
  // Financial Masters (5)
  'payment-methods': 'payments',
  'expense-categories': 'expenses',
  'insurance-providers': 'insurance_claims',
  'tax-categories': 'taxes',
  currencies: 'accounts',
  // Service Masters (5)
  services: 'services',
  'service-categories': 'tags',
  'service-packages': 'health_checkup',
  'consultation-types': 'appointments',
  'cancellation-reasons': 'queue',
};

/** Explicit mapping of static sidebar & horizontal navigation IDs to animated icon keys. */
const NAV_ID_ICON_MAP: Readonly<Record<string, EloviraIconKey>> = {
  dash_overview: 'dashboard',
  masters_hub_dashboard: 'dashboard',
  // Doctor & Nursing Practice
  doc_appts: 'appointments',
  doc_requests: 'appointments',
  doc_schedule: 'duty_roster',
  doc_rx: 'prescriptions',
  doc_leaves: 'payroll',
  doc_reviews: 'support',
  nurse_queue: 'queue',
  nurse_patients: 'patients',
  nurse_vitals: 'vitals',
  nurse_notes: 'encounters',
  nurse_alerts: 'vitals',
  // Core Clinical & Diagnostics
  clinic_patients: 'patients',
  clinic_practitioners: 'doctors',
  clinic_appointments: 'appointments',
  clinic_queue: 'queue',
  clin_assess: 'encounters',
  clin_cds: 'encounters',
  clin_diabetes: 'vitals',
  clin_camps: 'health_checkup',
  clinic_packages: 'health_checkup',
  lab_group: 'lab',
  radiology_ris: 'radiology',
  pharmacy_group: 'pharmacy',
  pharm_meds: 'pharmacy',
  pharm_orders: 'pharmacy',
  pharm_stock: 'inventory',
  pharm_expiry: 'inventory',
  pharm_xfer: 'inventory',
  pharm_sup: 'purchase',
  pharm_po: 'purchase',
  telehealth: 'telehealth',
  // Operations, Finance & HRM
  ops_locations: 'branches',
  ops_services: 'services',
  ops_assets: 'assets',
  fin_invoices: 'billing',
  fin_income: 'accounts',
  fin_payments: 'payments',
  fin_txns: 'accounts',
  fin_claims: 'insurance_claims',
  fin_expenses: 'expenses',
  hrm_group: 'employees',
  hrm_staff: 'employees',
  hrm_att: 'payroll',
  hrm_leaves: 'payroll',
  hrm_ltypes: 'payroll',
  hrm_hol: 'payroll',
  hrm_pay: 'payroll',
  docs_sched: 'duty_roster',
  cset_appt: 'appointments',
  cset_hrs: 'duty_roster',
  reports_group: 'reports',
  rep_appt: 'appointments',
  rep_patient: 'patients',
  rep_inc: 'accounts',
  rep_exp: 'expenses',
  rep_pl: 'reports',
  // Support, IAM & Platform Config
  support_group: 'support',
  sup_ann: 'notifications',
  sup_msg: 'support',
  sup_tkt: 'encounters',
  sup_news: 'medical_records',
  iam_users: 'users',
  iam_roles: 'roles',
  iam_simulator: 'security',
  iam_security_group: 'security',
  iam_delete_req: 'users',
  website_settings: 'setup',
  clinic_settings: 'setup',
  app_settings: 'setup',
  documents_printing: 'medical_records',
  system_settings: 'setup',
  aset_inv: 'billing',
  aset_itpl: 'billing',
  aset_sig: 'billing',
  fset_bank: 'payments',
  self_profile: 'users',
  self_account: 'appearance',
  acc_pref: 'users',
  acc_appearance: 'appearance',
  acc_sec: 'security',
  acc_notif_center: 'notifications',
  acc_notif: 'notifications',
  acc_priv: 'roles',
  acc_terms: 'medical_records',
  // Dynamic Masters category parents
  mst_grp_geographic: 'branches',
  mst_grp_healthcare: 'doctors',
  mst_grp_clinical: 'encounters',
  'mst_grp_medical-catalog': 'pharmacy',
  mst_grp_medical_catalog: 'pharmacy',
  mst_grp_laboratory: 'lab',
  mst_grp_financial: 'accounts',
  mst_grp_services: 'services',
};

/** Resolves the proprietary animated icon key for any module definition. */
export function resolveModuleAnimatedIconKey(moduleId: ModuleId): EloviraIconKey {
  return MODULE_ANIMATED_ICON_MAP[moduleId] ?? 'masters';
}

/** Resolves the proprietary animated icon key for a dashboard view tab. */
export function resolveDashboardViewAnimatedIconKey(viewId: DashboardViewId): EloviraIconKey {
  return DASHBOARD_VIEW_ICON_MAP[viewId] ?? 'dashboard';
}

/** Resolves the distinct proprietary animated icon key for a Master catalog key (`countries`, `pincodes`, etc.). */
export function resolveMasterEntryAnimatedIconKey(masterKey: string): EloviraIconKey | undefined {
  return MASTER_ENTRY_ICON_MAP[masterKey];
}

/** Resolves an optional proprietary animated icon key for any navigation sidebar/menu item. */
export function resolveNavAnimatedIconKey(
  item: Pick<NavItem, 'id' | 'path'>,
): EloviraIconKey | undefined {
  const direct = NAV_ID_ICON_MAP[item.id];
  if (direct) return direct;

  if (item.id.startsWith('mst_item_')) {
    const masterKey = item.id.slice('mst_item_'.length);
    return resolveMasterEntryAnimatedIconKey(masterKey) ?? 'masters';
  }
  if (item.id.endsWith('_overview')) {
    return 'dashboard';
  }
  if (item.path?.startsWith('/kiosk')) {
    return 'kiosk';
  }
  return undefined;
}
