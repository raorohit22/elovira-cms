/**
 * @file grid-filters.ts
 * @description Advanced type-aware column filtering engine adapted from gp-grid.
 *
 * Implements relational text, numeric, and date filter evaluation algorithms,
 * along with unique value extraction for Excel-style checkbox filter popups.
 *
 * Architecture Notes:
 * - Pure evaluation functions with no external state mutation (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Safe null/undefined guards across all comparison operations.
 */

import type {
  CellValue,
  ColumnFilterRule,
  DateFilterOperator,
  NumberFilterOperator,
  TextFilterOperator,
} from './grid-types';

/** Checks whether a value represents an empty/blank cell */
export function isBlankValue(val: CellValue): boolean {
  return val === null || val === undefined || val === '';
}

/** Evaluates a text filter condition against a cell value */
export function evaluateTextFilter(
  cellValue: CellValue,
  operator: TextFilterOperator,
  filterValue: string,
): boolean {
  const isBlank = isBlankValue(cellValue);
  if (operator === 'blank') return isBlank;
  if (operator === 'notBlank') return !isBlank;
  if (isBlank) return false;

  const str = String(cellValue).toLowerCase();
  const filter = String(filterValue ?? '').toLowerCase();

  switch (operator) {
    case 'contains':
      return str.includes(filter);
    case 'notContains':
      return !str.includes(filter);
    case 'equals':
      return str === filter;
    case 'notEquals':
      return str !== filter;
    case 'startsWith':
      return str.startsWith(filter);
    case 'endsWith':
      return str.endsWith(filter);
    default:
      return true;
  }
}

/** Evaluates a numeric filter condition against a cell value */
export function evaluateNumberFilter(
  cellValue: CellValue,
  operator: NumberFilterOperator,
  filterValue?: number,
  filterValueTo?: number,
): boolean {
  const isBlank = isBlankValue(cellValue);
  if (operator === 'blank') return isBlank;
  if (operator === 'notBlank') return !isBlank;
  if (isBlank) return false;

  const num = typeof cellValue === 'number' ? cellValue : Number(cellValue);
  if (Number.isNaN(num)) return false;

  const fVal = filterValue ?? 0;
  const fTo = filterValueTo ?? 0;

  switch (operator) {
    case '=':
      return num === fVal;
    case '!=':
      return num !== fVal;
    case '>':
      return num > fVal;
    case '<':
      return num < fVal;
    case '>=':
      return num >= fVal;
    case '<=':
      return num <= fVal;
    case 'between':
      return num >= fVal && num <= fTo;
    default:
      return true;
  }
}

/** Evaluates a date filter condition against a cell value */
export function evaluateDateFilter(
  cellValue: CellValue,
  operator: DateFilterOperator,
  filterDate?: Date | string,
  filterDateTo?: Date | string,
): boolean {
  const isBlank = isBlankValue(cellValue);
  if (operator === 'blank') return isBlank;
  if (operator === 'notBlank') return !isBlank;
  if (isBlank) return false;

  const d = cellValue instanceof Date ? cellValue : new Date(String(cellValue));
  if (Number.isNaN(d.getTime())) return false;

  const fD = filterDate instanceof Date ? filterDate : new Date(String(filterDate ?? ''));
  const fDTo = filterDateTo instanceof Date ? filterDateTo : new Date(String(filterDateTo ?? ''));

  // Normalize day boundaries for clean comparison
  const dTime = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const fTime = new Date(fD.getFullYear(), fD.getMonth(), fD.getDate()).getTime();

  switch (operator) {
    case '=':
      return dTime === fTime;
    case '!=':
      return dTime !== fTime;
    case 'before':
      return dTime < fTime;
    case 'after':
      return dTime > fTime;
    case 'between': {
      const fToTime = new Date(fDTo.getFullYear(), fDTo.getMonth(), fDTo.getDate()).getTime();
      return dTime >= fTime && dTime <= fToTime;
    }
    default:
      return true;
  }
}

/** Evaluates whether a cell value satisfies a complete ColumnFilterRule */
export function rowPassesFilterRule(cellValue: CellValue, rule: ColumnFilterRule): boolean {
  // If distinct values mode is active
  if (rule.selectedValues && rule.selectedValues.size > 0) {
    const key = isBlankValue(cellValue) ? '(Blanks)' : String(cellValue);
    return rule.selectedValues.has(key);
  }

  switch (rule.filterType) {
    case 'text':
      return evaluateTextFilter(
        cellValue,
        rule.operator as TextFilterOperator,
        String(rule.value ?? ''),
      );
    case 'number':
      return evaluateNumberFilter(
        cellValue,
        rule.operator as NumberFilterOperator,
        typeof rule.value === 'number' ? rule.value : Number(rule.value),
        typeof rule.valueTo === 'number' ? rule.valueTo : Number(rule.valueTo),
      );
    case 'date':
      return evaluateDateFilter(
        cellValue,
        rule.operator as DateFilterOperator,
        rule.value as Date | string,
        rule.valueTo as Date | string,
      );
    default:
      return true;
  }
}

/** Distinct value bucket entry for Excel-style checkbox filter dropdown */
export interface DistinctEntry {
  value: string;
  label: string;
  count: number;
}

/** Extracts all unique values from a dataset column with frequency counts */
export function extractDistinctEntries<TData>(
  data: TData[],
  accessor: (row: TData) => CellValue,
): DistinctEntry[] {
  const counts = new Map<string, number>();

  for (const row of data) {
    const val = accessor(row);
    const key = isBlankValue(val) ? '(Blanks)' : String(val);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const entries: DistinctEntry[] = [];
  for (const [key, count] of counts.entries()) {
    entries.push({ value: key, label: key, count });
  }

  // Sort alphabetically, placing (Blanks) at bottom
  entries.sort((a, b) => {
    if (a.value === '(Blanks)') return 1;
    if (b.value === '(Blanks)') return -1;
    return a.value.localeCompare(b.value, undefined, { numeric: true });
  });

  return entries;
}
