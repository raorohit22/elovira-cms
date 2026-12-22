/**
 * @fileoverview Shared Contracts for Enterprise Saved Table Views & Filter Presets
 * @module @elovira/contracts/preferences
 */

export type SavedViewScope = 'personal' | 'organization';
export type SavedViewKind = 'table' | 'filter';

export interface SavedSortRule {
  id: string;
  desc: boolean;
}

export type SavedFilterOperator =
  | 'contains'
  | 'not_contains'
  | 'equals'
  | 'not_equals'
  | 'starts_with'
  | 'ends_with'
  | 'is_empty'
  | 'not_empty'
  | 'any_of';

export interface SavedColumnFilterRule {
  id: string;
  value: unknown;
  operator?: SavedFilterOperator;
}

export interface TableViewState {
  columnOrder?: string[];
  columnVisibility?: Record<string, boolean>;
  columnPinning?: Record<string, 'left' | 'right' | false>;
  columnWidths?: Record<string, number>;
  sorting?: SavedSortRule[];
  columnFilters?: SavedColumnFilterRule[];
  globalFilter?: string;
  pageSize?: number;
  filterValues?: Record<string, unknown>;
}

export interface SavedTableView {
  id: string;
  tenantId: string;
  userId: string;
  moduleKey: string;
  kind: SavedViewKind;
  scope: SavedViewScope;
  name: string;
  state: TableViewState;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSavedViewPayload {
  moduleKey: string;
  kind?: SavedViewKind;
  scope?: SavedViewScope;
  name: string;
  state: TableViewState;
  isDefault?: boolean;
}

export interface UpdateSavedViewPayload {
  name?: string;
  state?: TableViewState;
  isDefault?: boolean;
  scope?: SavedViewScope;
}
