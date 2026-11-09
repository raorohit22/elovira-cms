/**
 * @file custom-table-core.ts
 * @description Core pure computational algorithms for the custom data table engine.
 *
 * Implements column schema resolution, nested field value extraction, multi-column sorting,
 * global search filtering, and pagination slicing without external libraries.
 *
 * Architecture Notes:
 * - Pure deterministic functions with no side effects (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Type-safe accessor resolution handling nested object paths.
 */

import type { CustomColumnDef, ColumnSortState, ColumnFilterState } from './custom-table-types';
import { compareCellValues } from './grid-sorting';
import type { CellValue } from './grid-types';

/**
 * Resolves a unique column identifier from a column definition schema.
 */
export function getColumnId<TData>(col: CustomColumnDef<TData, unknown>, index: number): string {
  if (col.id) return col.id;
  if (col.accessorKey) return col.accessorKey;
  return `col_${index}`;
}

/**
 * Reads a cell value from a domain record using an accessorFn or accessorKey.
 * Supports dot-notation paths (e.g. "doctor.profile.fullName").
 */
export function getRecordValue<TData>(
  record: TData,
  colDef: CustomColumnDef<TData, unknown>,
): unknown {
  if (colDef.accessorFn) {
    return colDef.accessorFn(record);
  }
  if (!colDef.accessorKey) {
    return undefined;
  }

  const key = colDef.accessorKey;
  if (!key.includes('.')) {
    return (record as Record<string, unknown>)[key];
  }

  // Nested path traversal
  const parts = key.split('.');
  let current: unknown = record;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Filters rows using a global text search query across all searchable columns.
 */
export function applyGlobalFilter<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  query: string,
): TData[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return data;

  return data.filter((row) => {
    return columns.some((col) => {
      if (col.id === 'select' || col.id === 'actions') return false;
      const val = getRecordValue(row, col);
      if (val === null || val === undefined) return false;
      return String(val).toLowerCase().includes(trimmed);
    });
  });
}

/**
 * Filters rows using column-specific filter state criteria.
 */
export function applyColumnFilters<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  filters: ColumnFilterState[],
): TData[] {
  if (filters.length === 0) return data;

  const colMap = new Map<string, CustomColumnDef<TData, unknown>>();
  columns.forEach((c, idx) => colMap.set(getColumnId(c, idx), c));

  return data.filter((row) => {
    return filters.every((filter) => {
      const colDef = colMap.get(filter.id);
      if (!colDef) return true;
      const cellVal = getRecordValue(row, colDef);
      if (filter.value === undefined || filter.value === '') return true;

      if (typeof filter.value === 'string') {
        const strVal = String(cellVal ?? '').toLowerCase();
        return strVal.includes(filter.value.toLowerCase());
      }
      return cellVal === filter.value;
    });
  });
}

/**
 * Sorts rows using multi-column sort descriptors in hierarchical priority order.
 */
export function applySorting<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  sorting: ColumnSortState[],
): TData[] {
  if (sorting.length === 0 || data.length <= 1) return data;

  const colMap = new Map<string, CustomColumnDef<TData, unknown>>();
  columns.forEach((c, idx) => colMap.set(getColumnId(c, idx), c));

  return [...data].sort((rowA, rowB) => {
    for (const sortItem of sorting) {
      const colDef = colMap.get(sortItem.id);
      if (!colDef) continue;
      const valA = getRecordValue(rowA, colDef) as CellValue;
      const valB = getRecordValue(rowB, colDef) as CellValue;
      const cmp = compareCellValues(valA, valB, sortItem.desc);
      if (cmp !== 0) return cmp;
    }
    return 0;
  });
}

/**
 * Slices a dataset according to active 0-based pagination index and page size.
 */
export function applyPagination<T>(data: T[], pageIndex: number, pageSize: number): T[] {
  if (pageSize <= 0) return data;
  const start = pageIndex * pageSize;
  return data.slice(start, start + pageSize);
}
