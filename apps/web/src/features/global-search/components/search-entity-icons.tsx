/**
 * @fileoverview Entity Type Icon Component Registry for Global Search (`@elovira/ui/icons`)
 * @module features/global-search/components/search-entity-icons
 */

import { AnimatedIcon, type EloviraIconKey } from '@elovira/ui/icons';
import type { GlobalSearchEntityType } from '../types/global-search.types';

const ENTITY_ICON_KEY_MAP: Readonly<Partial<Record<GlobalSearchEntityType, EloviraIconKey>>> = {
  patient: 'patients',
  appointment: 'appointments',
  queue_token: 'queue',
  encounter: 'encounters',
  vital: 'vitals',
  allergy: 'allergens',
  diagnosis: 'clinical_notes',
  assessment: 'encounters',
  referral: 'routes',
  prescription: 'prescriptions',
  medicine: 'pharmacy',
  lab_order: 'lab',
  lab_test: 'specimens',
  radiology_order: 'radiology',
  practitioner: 'doctors',
  staff: 'employees',
  team: 'employees',
  department: 'cities',
  branch: 'branches',
  medical_camp: 'medical_camps',
  tariff: 'tags',
  invoice: 'billing',
  payment: 'payments',
  transaction: 'transfers',
  refund: 'history',
  insurance_claim: 'insurance_claims',
  audit_log: 'history',
  permission: 'roles',
  expense: 'expenses',
  supplier: 'suppliers',
  purchase_order: 'purchase',
  service_package: 'health_checkup',
  user: 'users',
  role: 'roles',
  notification: 'notifications',
  announcement: 'support',
  ticket: 'inbox_requests',
};

/** Resolves the `@elovira/ui/icons` key for a Global Search entity type cleanly. */
function resolveSearchEntityIconKey(entityType: GlobalSearchEntityType): EloviraIconKey {
  return ENTITY_ICON_KEY_MAP[entityType] ?? 'medical_records';
}

/** Renders the domain animated icon corresponding to a Global Search entity type. */
export function EntityTypeIcon({
  entityType,
  className,
  size = 18,
}: {
  entityType: GlobalSearchEntityType;
  className?: string;
  size?: number;
}) {
  return (
    <AnimatedIcon
      name={resolveSearchEntityIconKey(entityType)}
      size={size}
      className={className}
    />
  );
}
