/**
 * @file grid-sorting.ts
 * @description Multi-column sorting engine supporting hierarchical priority badges.
 *
 * Implements multi-column comparator resolution, Shift+Click multi-sort toggling,
 * and sort priority order index retrieval.
 *
 * Architecture Notes:
 * - Pure sorting and array transformation helpers (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Handles numeric, date, string, and null/undefined values consistently.
 */

import type { CellValue, ColumnSortItem } from './grid-types';

/**
 * Toggles sort state for a given column with optional multi-sort support.
 *
 * @param current - Current array of active sort items
 * @param columnId - ID of column being toggled
 * @param isMulti - Whether Shift key was held for multi-column sorting
 * @returns Updated array of ColumnSortItem
 */
export function toggleColumnSort(
  current: ColumnSortItem[],
  columnId: string,
  isMulti: boolean,
): ColumnSortItem[] {
  const existingIndex = current.findIndex((item) => item.id === columnId);

  if (!isMulti) {
    // Single column sorting mode
    if (existingIndex === -1) {
      return [{ id: columnId, desc: false }];
    }
    const currentItem = current[existingIndex];
    if (!currentItem.desc) {
      return [{ id: columnId, desc: true }];
    }
    // Already desc, cycle to clear
    return [];
  }

  // Multi-column sorting mode (Shift held)
  const next = [...current];
  if (existingIndex === -1) {
    next.push({ id: columnId, desc: false });
    return next;
  }

  const existingItem = next[existingIndex];
  if (!existingItem.desc) {
    next[existingIndex] = { id: columnId, desc: true };
    return next;
  }

  // Cycle past desc -> remove from multi-sort list
  next.splice(existingIndex, 1);
  return next;
}

/**
 * Retrieves the 1-based priority position of a column in the active sort order.
 *
 * @param current - Active sorting array
 * @param columnId - Target column ID
 * @returns 1-based index if multi-sorted, or null if column is not sorted or is only sorted column
 */
export function getColumnSortPriority(current: ColumnSortItem[], columnId: string): number | null {
  if (current.length <= 1) return null;
  const idx = current.findIndex((item) => item.id === columnId);
  return idx === -1 ? null : idx + 1;
}

/**
 * Compares two arbitrary cell values for sorting order.
 */
export function compareCellValues(a: CellValue, b: CellValue, desc: boolean): number {
  if (a === b) return 0;
  if (a === null || a === undefined || a === '') return 1;
  if (b === null || b === undefined || b === '') return -1;

  let result = 0;
  if (typeof a === 'number' && typeof b === 'number') {
    result = a - b;
  } else if (a instanceof Date && b instanceof Date) {
    result = a.getTime() - b.getTime();
  } else {
    result = String(a).localeCompare(String(b), undefined, { numeric: true });
  }

  return desc ? -result : result;
}

/**
 * Sorts an array of domain records by multiple column criteria in priority order.
 *
 * @param data - Array of records
 * @param sorting - Active multi-column sort criteria
 * @param accessors - Map of column ID to value accessor
 * @returns Sorted copy of data
 */
export function sortDataRecords<TData>(
  data: TData[],
  sorting: ColumnSortItem[],
  accessors: Record<string, (row: TData) => CellValue>,
): TData[] {
  if (sorting.length === 0 || data.length <= 1) {
    return data;
  }

  return [...data].sort((rowA, rowB) => {
    for (const sortItem of sorting) {
      const accessor = accessors[sortItem.id];
      if (!accessor) continue;

      const valA = accessor(rowA);
      const valB = accessor(rowB);
      const cmp = compareCellValues(valA, valB, sortItem.desc);
      if (cmp !== 0) return cmp;
    }
    return 0;
  });
}
