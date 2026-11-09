/**
 * @file grid-fill.ts
 * @description Drag-to-fill pattern detection and sequence interpolation engine.
 *
 * Implements Excel-style drag-to-fill capabilities including arithmetic progressions,
 * repeating cycles, and constant replication across both horizontal and vertical axes.
 *
 * Architecture Notes:
 * - Pure algorithmic calculation decoupled from React component lifecycle (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Handles numeric series, string patterns, and null/undefined values safely.
 */

import type { CellRange, CellValue } from './grid-types';
import { normalizeRange } from './grid-selection';

/** Internal pattern descriptor */
export type FillPattern =
  | { type: 'arithmetic'; start: number; step: number }
  | { type: 'repeat'; values: CellValue[] }
  | { type: 'constant'; value: CellValue };

/** Single cell calculation target resulting from a fill operation */
export interface FilledCellResult {
  row: number;
  col: number;
  value: CellValue;
}

/**
 * Detects the progression pattern from an ordered series of source cell values.
 *
 * @param values - Array of cell values from the selection seed
 * @returns Inferred pattern model
 */
export function detectFillPattern(values: CellValue[]): FillPattern {
  if (values.length === 0) {
    return { type: 'constant', value: null };
  }

  if (values.length === 1) {
    const val = values[0];
    // If single value is a number, we replicate it as constant
    return { type: 'constant', value: val };
  }

  // Check if all values are valid numbers for arithmetic progression
  const parsedNumbers = values.map((v) => {
    if (typeof v === 'number') return v;
    if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) {
      return Number(v);
    }
    return null;
  });

  const allNumbers = parsedNumbers.every((n): n is number => n !== null);
  if (allNumbers && parsedNumbers.length >= 2) {
    const diffs: number[] = [];
    for (let i = 1; i < parsedNumbers.length; i++) {
      diffs.push(parsedNumbers[i] - parsedNumbers[i - 1]);
    }

    const firstDiff = diffs[0];
    const isConsistentDiff = diffs.every((d) => Math.abs(d - firstDiff) < 0.0000001);

    if (isConsistentDiff) {
      return {
        type: 'arithmetic',
        start: parsedNumbers[0],
        step: firstDiff,
      };
    }
  }

  // Fallback to repeating cyclical sequence
  return { type: 'repeat', values };
}

/**
 * Computes an interpolated value given a detected pattern and relative distance.
 *
 * @param pattern - Inferred pattern
 * @param sourceValues - Original array of seed values
 * @param fillIndex - 0-based distance away from the source seed boundary
 * @param reverse - Whether interpolating backwards/upwards
 * @returns Resulting cell value
 */
export function applyFillPattern(
  pattern: FillPattern,
  sourceValues: CellValue[],
  fillIndex: number,
  reverse = false,
): CellValue {
  switch (pattern.type) {
    case 'constant':
      return pattern.value;

    case 'arithmetic': {
      const multiplier = reverse ? -(fillIndex + 1) : fillIndex + 1;
      const seedEnd = reverse
        ? pattern.start
        : pattern.start + pattern.step * (sourceValues.length - 1);
      const calculated = seedEnd + pattern.step * multiplier;
      // Round to 4 decimal places to prevent floating point inaccuracies
      return Math.round(calculated * 10000) / 10000;
    }

    case 'repeat': {
      const len = pattern.values.length;
      if (len === 0) return null;
      if (reverse) {
        const idx = (len - 1 - (fillIndex % len) + len) % len;
        return pattern.values[idx] ?? null;
      }
      return pattern.values[fillIndex % len] ?? null;
    }
  }
}

/**
 * Calculates all cells and their values to populate when dragging a fill handle.
 *
 * @param sourceRange - Originating selection range containing the seed data
 * @param targetRow - Row index where drag stopped
 * @param targetCol - Column index where drag stopped
 * @param getValue - Cell value reader accessor
 * @returns Array of target coordinates and computed values
 */
export function calculateFilledCells(
  sourceRange: CellRange,
  targetRow: number,
  targetCol: number,
  getValue: (row: number, col: number) => CellValue,
): FilledCellResult[] {
  const result: FilledCellResult[] = [];
  const { minRow, maxRow, minCol, maxCol } = normalizeRange(sourceRange);

  const isVerticalFill = targetRow > maxRow || targetRow < minRow;
  const isHorizontalFill = targetCol > maxCol || targetCol < minCol;

  // Vertical fill has primary precedence if dragged past row boundaries
  if (isVerticalFill) {
    const fillDown = targetRow > maxRow;
    for (let c = minCol; c <= maxCol; c++) {
      const sourceColValues: CellValue[] = [];
      for (let r = minRow; r <= maxRow; r++) {
        sourceColValues.push(getValue(r, c));
      }

      const pattern = detectFillPattern(sourceColValues);

      if (fillDown) {
        for (let r = maxRow + 1; r <= targetRow; r++) {
          const fillIndex = r - maxRow - 1;
          const val = applyFillPattern(pattern, sourceColValues, fillIndex, false);
          result.push({ row: r, col: c, value: val });
        }
      } else {
        for (let r = minRow - 1; r >= targetRow; r--) {
          const fillIndex = minRow - r - 1;
          const val = applyFillPattern(pattern, sourceColValues, fillIndex, true);
          result.push({ row: r, col: c, value: val });
        }
      }
    }
  } else if (isHorizontalFill) {
    // Horizontal fill
    const fillRight = targetCol > maxCol;
    for (let r = minRow; r <= maxRow; r++) {
      const sourceRowValues: CellValue[] = [];
      for (let c = minCol; c <= maxCol; c++) {
        sourceRowValues.push(getValue(r, c));
      }

      const pattern = detectFillPattern(sourceRowValues);

      if (fillRight) {
        for (let c = maxCol + 1; c <= targetCol; c++) {
          const fillIndex = c - maxCol - 1;
          const val = applyFillPattern(pattern, sourceRowValues, fillIndex, false);
          result.push({ row: r, col: c, value: val });
        }
      } else {
        for (let c = minCol - 1; c >= targetCol; c--) {
          const fillIndex = minCol - c - 1;
          const val = applyFillPattern(pattern, sourceRowValues, fillIndex, true);
          result.push({ row: r, col: c, value: val });
        }
      }
    }
  }

  return result;
}
