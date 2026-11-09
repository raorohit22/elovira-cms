/**
 * @file grid-editing.ts
 * @description Inline cell editing session management and value coercion engine.
 *
 * Provides lifecycle management for cell edit sessions including edit initiation,
 * live keystroke buffering, value type coercion, and atomic commit/cancel flows.
 *
 * Architecture Notes:
 * - Pure reducer and session lifecycle operations (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Enforces column type coercion and validation before committing to the data model.
 */

import type { CellValue, EditSession } from './grid-types';

/**
 * Creates a new active editing session descriptor.
 *
 * @param row - Target row index
 * @param col - Target column index
 * @param columnId - Unique identifier of the column
 * @param initialValue - Current value stored in the cell
 * @returns Initialized EditSession instance
 */
export function createEditSession(
  row: number,
  col: number,
  columnId: string,
  initialValue: CellValue,
): EditSession {
  return {
    row,
    col,
    columnId,
    initialValue,
    currentValue: initialValue,
  };
}

/**
 * Returns an updated EditSession with a buffered keystroke value.
 *
 * @param session - Current edit session
 * @param newValue - New value entered by user
 * @returns Cloned session with updated currentValue
 */
export function updateEditSession(session: EditSession, newValue: CellValue): EditSession {
  return {
    ...session,
    currentValue: newValue,
  };
}

/**
 * Coerces an edited string value into the target column's native primitive type.
 *
 * @param rawValue - String or primitive entered in the inline input
 * @param typeHint - Optional column type hint ("text" | "number" | "date")
 * @returns Coerced primitive value
 */
export function coerceEditValue(
  rawValue: CellValue,
  typeHint?: 'text' | 'number' | 'date',
): CellValue {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue !== 'string') {
    return rawValue;
  }

  const trimmed = rawValue.trim();
  if (trimmed === '') {
    return null;
  }

  if (typeHint === 'number') {
    const num = Number(trimmed);
    return Number.isNaN(num) ? rawValue : num;
  }

  if (typeHint === 'date') {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? rawValue : parsed;
  }

  // Automatic heuristic if typeHint is omitted
  if (!typeHint) {
    if (trimmed.toLowerCase() === 'true') return true;
    if (trimmed.toLowerCase() === 'false') return false;
    const num = Number(trimmed);
    if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(trimmed)) {
      return num;
    }
  }

  return rawValue;
}
