/**
 * @fileoverview Types, Category Taxonomy & Shared Nav Lookup Helpers for Enterprise Modules
 * @module config/module-registry-types
 */

import {
  Database,
  Microscope,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { NavItem, NavSection } from '@/types/navigation';
import { NAVIGATION_REGISTRY } from './navigation';

export type ModuleCategoryId =
  | 'clinical'
  | 'diagnostics'
  | 'finance'
  | 'workforce'
  | 'governance'
  | 'platform';

export type ModuleId =
  | 'registrations'
  | 'opd'
  | 'scheduling'
  | 'health-checkup'
  | 'patient-docs'
  | 'laboratory'
  | 'radiology'
  | 'pharmacy'
  | 'inventory'
  | 'purchase'
  | 'billing'
  | 'accounts'
  | 'assets'
  | 'employee'
  | 'hr-payroll'
  | 'duty-roster'
  | 'mis-reports'
  | 'logs'
  | 'masters'
  | 'setup';

export interface ModuleCategoryMeta {
  readonly id: ModuleCategoryId;
  readonly label: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly order: number;
}

export interface ModuleColorScheme {
  readonly tileBg: string;
  readonly iconText: string;
  readonly badgeBg: string;
}

export interface AppModuleDefinition {
  readonly id: ModuleId;
  readonly title: string;
  readonly shortDescription: string;
  readonly category: ModuleCategoryId;
  readonly icon: LucideIcon;
  readonly colors: ModuleColorScheme;
  readonly defaultRoute: string;
  readonly routePrefixes: readonly string[];
  readonly requiredPermissions: readonly string[];
  readonly permissionMode?: 'all' | 'any';
  readonly sections: readonly NavSection[];
}

export const MODULE_CATEGORIES: readonly ModuleCategoryMeta[] = [
  { id: 'clinical', label: 'Clinical & Patient Care', description: 'Registration, consultations, scheduling & docs', icon: Stethoscope, order: 1 },
  { id: 'diagnostics', label: 'Diagnostics & Pharmacy', description: 'Laboratory, imaging, dispensing & supply chain', icon: Microscope, order: 2 },
  { id: 'finance', label: 'Finance & Assets', description: 'Billing, claims, ledgers & equipment', icon: Wallet, order: 3 },
  { id: 'workforce', label: 'Workforce & HR', description: 'Staff directory, payroll & shift rosters', icon: Users, order: 4 },
  { id: 'governance', label: 'Analytics & Governance', description: 'MIS reports, security posture & audit logs', icon: ShieldCheck, order: 5 },
  { id: 'platform', label: 'Masters & Setup', description: 'Reference catalogs, IAM & clinic settings', icon: Database, order: 6 },
];

function indexNavItems(items: readonly NavItem[], map: Map<string, NavItem>): void {
  for (const item of items) {
    map.set(item.id, item);
    if (item.children) {
      indexNavItems(item.children, map);
    }
  }
}

const NAV_ITEM_INDEX = new Map<string, NavItem>();
for (const section of NAVIGATION_REGISTRY) {
  indexNavItems(section.items, NAV_ITEM_INDEX);
}

/** Looks up a canonical NavItem from NAVIGATION_REGISTRY by ID; fails fast if drifted. */
export function pickNav(id: string): NavItem {
  const found = NAV_ITEM_INDEX.get(id);
  if (!found) {
    throw new Error(`Module registry references unknown navigation item "${id}"`);
  }
  return found;
}

export const OVERVIEW_DASHBOARD_ITEM = pickNav('dash_overview');

/** Builds the standard top Overview section pointing at the unified workspace dashboard. */
export function overviewSection(moduleId: ModuleId): NavSection {
  return {
    id: `${moduleId}_overview`,
    sectionTitle: 'Overview',
    items: [OVERVIEW_DASHBOARD_ITEM],
  };
}
