/**
 * @fileoverview Shared Internal Types for Modular Global Search Providers
 * @module modules/search/global-search.types
 */

import type {
  GlobalSearchCategory,
  GlobalSearchEntityType,
  ParsedSearchQuery,
  SearchDateRangePreset,
  SearchResultItem,
} from '@elovira/contracts';
import type { AuthenticatedUser } from '../../common/types/auth.types';

export interface SearchDateBounds {
  from?: Date;
  to?: Date;
}

export interface SearchExecutionContext {
  tenantId: string;
  user: AuthenticatedUser;
  userPermissions: ReadonlySet<string>;
  deniedPermissions: ReadonlySet<string>;
  isSuperAdmin: boolean;
  isPatientOnly: boolean;
  hasPgTrgm: boolean;
  linkedPractitionerId?: string;
  allowedBranches: string[];
  activeBranchId?: string;
  category: GlobalSearchCategory;
  entityTypes?: Set<GlobalSearchEntityType>;
  statuses: string[];
  departmentId?: string;
  practitionerId?: string;
  dateBounds: SearchDateBounds;
  datePreset: SearchDateRangePreset;
  fuzzy: boolean;
  limitPerEntity: number;
  parsed: ParsedSearchQuery;
}

export interface GlobalSearchProvider {
  readonly providerKey: string;
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>>;
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType>;
  search(ctx: SearchExecutionContext): Promise<SearchResultItem[]>;
}
