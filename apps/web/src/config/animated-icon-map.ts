/**
 * @fileoverview Centralized Semantic Mapper from Modules, NavItems, Dashboards & Masters
 * to `@elovira/ui/icons` Proprietary Animated Icon Keys
 * @module config/animated-icon-map
 */

import type { DashboardViewId } from '@elovira/contracts';
import type { EloviraIconKey } from '@elovira/ui/icons';
import type { ModuleId } from './module-registry-types';
import type { NavItem } from '@/types/navigation';
import { NAV_ID_ICON_MAP } from './animated-icon-nav-map';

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
