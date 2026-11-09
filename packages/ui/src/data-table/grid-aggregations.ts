/**
 * @file grid-aggregations.ts
 * @description Statistical aggregation functions for grid columns and groups mirroring gp-grid.
 *
 * Implements pure functional aggregators (sum, avg, count, min, max) that can fold across
 * arbitrary arrays of column values, ignoring non-finite numbers and null values.
 *
 * Architecture Notes:
 * - Pure mathematical functions without side effects (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Safe numeric guards and null handling (Rule 19).
 */

import type { CellValue } from './grid-types';

export type AggregateFunction = 'sum' | 'avg' | 'count' | 'min' | 'max';

/**
 * Checks if a value is a valid finite numeric value.
 */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Sums all finite numbers in the provided array.
 */
export function aggregateSum(values: CellValue[]): number | null {
  let sum = 0;
  let count = 0;
  for (const v of values) {
    if (isFiniteNumber(v)) {
      sum += v;
      count++;
    }
  }
  return count > 0 ? sum : null;
}

/**
 * Computes the arithmetic mean of all finite numbers in the array.
 */
export function aggregateAvg(values: CellValue[]): number | null {
  let sum = 0;
  let count = 0;
  for (const v of values) {
    if (isFiniteNumber(v)) {
      sum += v;
      count++;
    }
  }
  return count > 0 ? sum / count : null;
}

/**
 * Counts all non-null and non-undefined values.
 */
export function aggregateCount(values: CellValue[]): number {
  let count = 0;
  for (const v of values) {
    if (v !== null && v !== undefined && v !== '') {
      count++;
    }
  }
  return count;
}

/**
 * Finds the minimum value using standard comparison, skipping empty and null values.
 */
export function aggregateMin(values: CellValue[]): CellValue {
  let min: CellValue = null;
  for (const v of values) {
    if (v === null || v === undefined || v === '') continue;
    if (min === null || v < min) {
      min = v;
    }
  }
  return min;
}

/**
 * Finds the maximum value using standard comparison, skipping empty and null values.
 */
export function aggregateMax(values: CellValue[]): CellValue {
  let max: CellValue = null;
  for (const v of values) {
    if (v === null || v === undefined || v === '') continue;
    if (max === null || v > max) {
      max = v;
    }
  }
  return max;
}

/**
 * Dispatches an aggregation function name to its corresponding calculator.
 *
 * @param values - Array of cell values
 * @param func - Aggregation function name
 * @returns Computed aggregate result
 */
export function calculateAggregate(values: CellValue[], func: AggregateFunction): CellValue {
  switch (func) {
    case 'sum':
      return aggregateSum(values);
    case 'avg':
      return aggregateAvg(values);
    case 'count':
      return aggregateCount(values);
    case 'min':
      return aggregateMin(values);
    case 'max':
      return aggregateMax(values);
    default:
      return null;
  }
}
