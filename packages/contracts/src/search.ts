/**
 * @fileoverview Shared Contracts for Enterprise Global Search & Command Center
 * @module @elovira/contracts/search
 */

export type GlobalSearchCategory =
  | 'all'
  | 'patients'
  | 'appointments'
  | 'clinical'
  | 'staff'
  | 'finance'
  | 'administration'
  | 'other';

export type GlobalSearchEntityType =
  | 'patient'
  | 'appointment'
  | 'queue_token'
  | 'encounter'
  | 'assessment'
  | 'diagnosis'
  | 'vital'
  | 'allergy'
  | 'referral'
  | 'medical_record'
  | 'prescription'
  | 'lab_order'
  | 'lab_test'
  | 'radiology_order'
  | 'medicine'
  | 'document'
  | 'practitioner'
  | 'staff'
  | 'department'
  | 'branch'
  | 'tariff'
  | 'invoice'
  | 'payment'
  | 'transaction'
  | 'refund'
  | 'insurance_claim'
  | 'expense'
  | 'supplier'
  | 'purchase_order'
  | 'medical_camp'
  | 'service_package'
  | 'user'
  | 'role'
  | 'team'
  | 'permission'
  | 'audit_log'
  | 'notification'
  | 'announcement'
  | 'ticket';

export type CommandCenterMode = 'all' | 'search' | 'commands' | 'lookup';
export type SearchIntentType = 'id_lookup' | 'command' | 'search';
export type CommandGroup = 'navigation' | 'creation' | 'management' | 'workspace' | 'contextual';
export type CommandExecutionKind = 'navigate' | 'client_action' | 'server_action';

export type SearchMatchTier =
  | 'exact_id'
  | 'exact_name'
  | 'prefix'
  | 'partial'
  | 'fuzzy';

export type SearchDateRangePreset = 'all' | 'today' | 'week' | 'month';

export type SearchOperatorKey =
  | 'patient'
  | 'appointment'
  | 'invoice'
  | 'doctor'
  | 'status'
  | 'branch'
  | 'type'
  | 'date'
  | 'dept';

export interface ParsedSearchQuery {
  rawQuery: string;
  freeQuery: string;
  freeTerms: string[];
  operators: Partial<Record<SearchOperatorKey, string>>;
}

export interface SearchResultMetadata {
  label: string;
  value: string;
}

export interface SearchResultAction {
  id: string;
  label: string;
  href: string;
  intent?: 'primary' | 'secondary';
  requiredPermissions?: string[];
}

export interface SearchResultItem {
  id: string;
  entityType: GlobalSearchEntityType;
  category: Exclude<GlobalSearchCategory, 'all'>;
  title: string;
  subtitle?: string;
  code?: string;
  status?: string;
  branchId?: string;
  branchName?: string;
  metadata: SearchResultMetadata[];
  matchedFields: string[];
  score: number;
  matchTier: SearchMatchTier;
  href: string;
  actions: SearchResultAction[];
  updatedAt?: string;
}

export interface GlobalSearchQueryPayload {
  q: string;
  category?: GlobalSearchCategory;
  entityTypes?: GlobalSearchEntityType[];
  statuses?: string[];
  branchId?: string;
  departmentId?: string;
  practitionerId?: string;
  dateRange?: SearchDateRangePreset;
  from?: string;
  to?: string;
  fuzzy?: boolean;
  limitPerCategory?: number;
  limit?: number;
}

export interface GlobalSearchResponse {
  query: string;
  intent?: SearchIntentType;
  parsed: ParsedSearchQuery;
  total: number;
  timingMs: number;
  truncated: boolean;
  partialFailures: string[];
  categoryCounts: Record<GlobalSearchCategory, number>;
  entityCounts: Partial<Record<GlobalSearchEntityType, number>>;
  results: SearchResultItem[];
}

export interface UniversalLookupResponse {
  identifier: string;
  detectedEntityTypes: GlobalSearchEntityType[];
  exactMatch: SearchResultItem | null;
  candidates: SearchResultItem[];
  timingMs: number;
}

export interface CommandDefinition {
  id: string;
  title: string;
  subtitle: string;
  group: CommandGroup;
  category: Exclude<GlobalSearchCategory, 'all'>;
  executionKind: CommandExecutionKind;
  actionKey: string;
  path?: string;
  keywords: string;
  requiredPermissions: string[];
  requiresConfirmation?: boolean;
  confirmationText?: string;
}

export interface CommandCatalogResponse {
  commands: CommandDefinition[];
}

export interface ExecuteCommandPayload {
  commandId: string;
  confirmed?: boolean;
  context?: Record<string, string>;
}

export interface ExecuteCommandResponse {
  executed: boolean;
  commandId: string;
  message: string;
  redirectPath?: string;
  auditId?: string;
}

export interface SavedSearchPreset {
  id: string;
  label: string;
  queryText: string;
  category: GlobalSearchCategory;
  filters: Record<string, string>;
  createdAt: string;
}

export interface RecentCommandEntry {
  commandId: string;
  title: string;
  group: CommandGroup;
  actionKey: string;
  path?: string;
  executedAt: string;
}

export interface CommandCenterPreferences {
  pinnedCommandIds: string[];
  recentCommands: RecentCommandEntry[];
  savedSearches: SavedSearchPreset[];
  preferredCategories: Exclude<GlobalSearchCategory, 'all'>[];
  shortcutKey: string;
}

export interface SearchSuggestionItem {
  id: string;
  kind: 'operator' | 'filter_value';
  token: string;
  label: string;
  description: string;
  category?: GlobalSearchCategory;
}

export interface SearchSuggestionsResponse {
  suggestions: SearchSuggestionItem[];
}

export interface RecentSearchEntry {
  id: string;
  queryText: string;
  category: GlobalSearchCategory;
  filters: Record<string, string>;
  resultCount: number;
  searchedAt: string;
}

export interface RecentViewedRecord {
  id: string;
  entityType: GlobalSearchEntityType;
  entityId: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  title: string;
  subtitle?: string;
  code?: string;
  status?: string;
  href: string;
  viewedAt: string;
}

export interface RecentSearchContextResponse {
  recentSearches: RecentSearchEntry[];
  recentlyViewed: RecentViewedRecord[];
}

export interface RecordSearchVisitPayload {
  entityType: GlobalSearchEntityType;
  entityId: string;
  category: Exclude<GlobalSearchCategory, 'all'>;
  title: string;
  subtitle?: string;
  code?: string;
  status?: string;
  href: string;
  requiredPermissions?: string[];
}

export interface SaveRecentSearchPayload {
  queryText: string;
  category?: GlobalSearchCategory;
  filters?: Record<string, string>;
  resultCount?: number;
}
