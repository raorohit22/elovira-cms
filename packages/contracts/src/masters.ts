/**
 * @fileoverview Shared Contracts for Enterprise Master Data Management (MDM) Center
 * @module @elovira/contracts/masters
 */

export type MasterCategoryKey =
  | 'geographic'
  | 'healthcare'
  | 'clinical'
  | 'medical-catalog'
  | 'laboratory'
  | 'financial'
  | 'services';

export type MasterLifecycleStatus = 'Active' | 'Inactive' | 'Archived';

export type MasterTenantScope = 'PLATFORM_SHARED' | 'TENANT_SCOPED' | 'DOMAIN_LINK';

export type MasterBackingKind = 'domain-table' | 'reference-table' | 'external-link';

export type MasterOperation =
  | 'list'
  | 'view'
  | 'create'
  | 'update'
  | 'status'
  | 'archive'
  | 'delete'
  | 'bulkStatus'
  | 'import'
  | 'export';

export interface MasterPermissionSpec {
  readonly read: readonly string[];
  readonly create: readonly string[];
  readonly update: readonly string[];
  readonly archive: readonly string[];
  readonly delete: readonly string[];
  readonly importExport: readonly string[];
}

export interface MasterRegistryEntry {
  key: string;
  name: string;
  singularName: string;
  category: MasterCategoryKey;
  categoryLabel: string;
  description: string;
  icon: string;
  route: string;
  legacyRoutes?: readonly string[];
  backingKind: MasterBackingKind;
  tableCode?: string;
  apiEndpoint: string;
  tenantScope: MasterTenantScope;
  parentMasterKey?: string;
  parentLabel?: string;
  searchFields: readonly string[];
  permissions: MasterPermissionSpec;
  operations: readonly MasterOperation[];
  itemCount: number;
  allowBulkStatus: boolean;
  isEnabled: boolean;
  isDomainLinkOnly?: boolean;
}

export interface MasterRegistryCategoryGroup {
  category: MasterCategoryKey;
  label: string;
  description: string;
  icon: string;
  items: MasterRegistryEntry[];
}

export interface MasterRegistryResponse {
  totalMasters: number;
  totalCategories: number;
  categories: MasterRegistryCategoryGroup[];
}

export interface MasterLookupOption {
  id: string;
  code: string;
  label: string;
  description?: string;
  parentCode?: string;
  sortOrder: number;
  isActive: boolean;
  status: MasterLifecycleStatus;
  isGlobalShared?: boolean;
  isSystemShared?: boolean;
  tenantId?: string;
  metadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface MasterBulkStatusRequest {
  idsOrCodes: string[];
  status: MasterLifecycleStatus;
}

export interface MasterBulkStatusResult {
  updatedCount: number;
  status: MasterLifecycleStatus;
  masterKey: string;
}

export interface MasterCsvImportResult {
  masterKey: string;
  dryRun: boolean;
  totalRows: number;
  validRows: number;
  importedCount: number;
  skippedCount: number;
  errors: Array<{ row: number; code?: string; message: string }>;
}

export interface PincodeMasterItem {
  id: string;
  code: string;
  areaName: string;
  districtName?: string;
  cityId?: string;
  cityName: string;
  stateName?: string;
  countryCode: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
}

export interface ProcedureCatalogItem {
  id: string;
  code: string;
  name: string;
  category: string;
  snomedCptCode?: string;
  specialtyName?: string;
  defaultDurationMinutes: number;
  basePrice: number;
  description?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LabTestCatalogItem {
  id: string;
  testCode: string;
  name: string;
  testName: string;
  category: string;
  testCategoryCode?: string;
  specimenType: string;
  specimenTypeCode?: string;
  normalRangeMin?: number | null;
  normalRangeMax?: number | null;
  normalRangeText?: string | null;
  units?: string | null;
  uomCode?: string | null;
  price: number;
  turnaroundHours: number;
  description?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
}

export interface LabReferenceRangeItem {
  id: string;
  labTestId: string;
  testName?: string;
  testCode?: string;
  ageGroup: string;
  sex: 'ANY' | 'MALE' | 'FEMALE';
  minAgeYears?: number | null;
  maxAgeYears?: number | null;
  minValue?: number | null;
  maxValue?: number | null;
  criticalLow?: number | null;
  criticalHigh?: number | null;
  unit?: string | null;
  referenceText?: string | null;
  status: MasterLifecycleStatus;
  isActive: boolean;
}

export interface UomMasterItem {
  id: string;
  uomCode: string;
  uomName: string;
  isInteger: boolean;
  description?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
  isGlobalShared?: boolean;
}

export interface PaymentMethodMasterItem {
  id: string;
  code: string;
  name: string;
  methodType: string;
  requiresReference: boolean;
  isSystem: boolean;
  description?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
  createdOn?: string;
}

export interface ExpenseCategoryMasterItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  glAccountCode?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
}

export interface InsuranceProviderItem {
  id: string;
  code: string;
  name: string;
  payerType: string;
  phone?: string;
  email?: string;
  portalUrl?: string;
  claimTurnaroundDays: number;
  coverageNotes?: string;
  status: MasterLifecycleStatus;
  isActive: boolean;
}

export interface CancellationReasonMasterItem {
  id: string;
  code: string;
  reason: string;
  appliesTo: string;
  isRequired: boolean;
  status: MasterLifecycleStatus;
  isActive: boolean;
  createdOn?: string;
}
