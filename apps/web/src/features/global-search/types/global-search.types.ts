/**
 * @fileoverview Frontend Global Search Types & Category Presentation Registry
 * @module features/global-search/types/global-search.types
 */

import type {
  CommandCatalogResponse,
  CommandCenterMode,
  CommandCenterPreferences,
  CommandDefinition,
  ExecuteCommandPayload,
  ExecuteCommandResponse,
  GlobalSearchCategory,
  GlobalSearchEntityType,
  GlobalSearchQueryPayload,
  GlobalSearchResponse,
  RecentCommandEntry,
  RecentSearchContextResponse,
  RecentSearchEntry,
  RecentViewedRecord,
  RecordSearchVisitPayload,
  SavedSearchPreset,
  SearchDateRangePreset,
  SearchIntentType,
  SearchResultAction,
  SearchResultItem,
  SearchSuggestionItem,
  SearchSuggestionsResponse,
  UniversalLookupResponse,
} from '@elovira/contracts';

export type {
  CommandCatalogResponse,
  CommandCenterMode,
  CommandCenterPreferences,
  CommandDefinition,
  ExecuteCommandPayload,
  ExecuteCommandResponse,
  GlobalSearchCategory,
  GlobalSearchEntityType,
  GlobalSearchQueryPayload,
  GlobalSearchResponse,
  RecentCommandEntry,
  RecentSearchContextResponse,
  RecentSearchEntry,
  RecentViewedRecord,
  RecordSearchVisitPayload,
  SavedSearchPreset,
  SearchDateRangePreset,
  SearchIntentType,
  SearchResultAction,
  SearchResultItem,
  SearchSuggestionItem,
  SearchSuggestionsResponse,
  UniversalLookupResponse,
};

export interface NavigationSearchEntry {
  id: string;
  kind: 'route' | 'quick_action';
  title: string;
  subtitle: string;
  sectionTitle: string;
  path: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  keywords: string;
}

export interface CategoryMeta {
  id: GlobalSearchCategory;
  label: string;
  requiredAnyPermissions?: readonly string[];
}

export const GLOBAL_SEARCH_CATEGORIES: readonly CategoryMeta[] = [
  { id: 'all', label: 'All' },
  {
    id: 'patients',
    label: 'Patients',
    requiredAnyPermissions: ['clinic:patients:read'],
  },
  {
    id: 'appointments',
    label: 'Appointments',
    requiredAnyPermissions: ['clinic:appointments:read', 'own:appointments:read', 'clinic:doctor-portal:read', 'clinic:queue:read'],
  },
  {
    id: 'clinical',
    label: 'Clinical',
    requiredAnyPermissions: [
      'clinic:encounters:read',
      'clinic:prescriptions:read',
      'clinic:doctor-portal:read',
      'clinic:lab:read',
      'clinic:radiology:read',
      'clinic:pharmacy:read',
      'clinic:documents:read',
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    requiredAnyPermissions: ['clinic:practitioners:read', 'clinic:appointments:read', 'clinic:encounters:read', 'clinic:staff:read'],
  },
  {
    id: 'finance',
    label: 'Finance',
    requiredAnyPermissions: ['clinic:invoices:read', 'clinic:finance:read', 'clinic:staff:read', 'clinic:pharmacy:read'],
  },
  {
    id: 'administration',
    label: 'Administration',
    requiredAnyPermissions: ['users:read', 'iam:roles:read', 'audit:read', 'security:read', 'clinic:branches:read', 'settings:read'],
  },
  { id: 'other', label: 'Other' },
];

export const ENTITY_TYPE_LABELS: Readonly<Record<GlobalSearchEntityType, string>> = {
  patient: 'Patient',
  appointment: 'Appointment',
  queue_token: 'Queue Token',
  encounter: 'Encounter',
  assessment: 'Assessment',
  diagnosis: 'Diagnosis',
  vital: 'Vitals',
  allergy: 'Allergy',
  referral: 'Referral',
  medical_record: 'Clinical Note',
  prescription: 'Prescription',
  lab_order: 'Lab Order',
  lab_test: 'Lab Test',
  radiology_order: 'Radiology',
  medicine: 'Medicine',
  document: 'Document',
  practitioner: 'Doctor',
  staff: 'Staff',
  department: 'Department',
  branch: 'Branch',
  tariff: 'Service / Tariff',
  invoice: 'Invoice',
  payment: 'Payment',
  transaction: 'Transaction',
  refund: 'Refund',
  insurance_claim: 'Claim',
  expense: 'Expense',
  supplier: 'Supplier',
  purchase_order: 'Purchase Order',
  medical_camp: 'Medical Camp',
  service_package: 'Package',
  user: 'User',
  role: 'Role',
  team: 'Team',
  permission: 'Permission',
  audit_log: 'Audit Log',
  notification: 'Notification',
  announcement: 'Announcement',
  ticket: 'Ticket',
};
