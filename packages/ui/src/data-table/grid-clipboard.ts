/**
 * @file grid-clipboard.ts
 * @description Clipboard integration utilities for tabular data (TSV format).
 *
 * Provides Excel and Google Sheets interoperability via Tab-Separated Values (TSV),
 * enabling seamless Copy (Ctrl+C) and Paste (Ctrl+V) across tabular ranges.
 *
 * Architecture Notes:
 * - Decoupled pure conversion logic from browser Clipboard API (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Graceful fallback handling for non-browser environments and restricted permissions.
 */

import type { CellPosition, CellRange, CellValue } from './grid-types';
import { normalizeRange } from './grid-selection';

/**
 * Formats an arbitrary cell value into a displayable string suitable for TSV export.
 *
 * @param value - Raw cell value
 * @returns Clean string representation
 */
export function formatCellValueForClipboard(value: CellValue): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (value instanceof Date) {
    return value.toISOString().split('T')[0];
  }
  return String(value).replace(/[\r\n\t]/g, ' ');
}

/**
 * Serializes a rectangular range of cells into a standard TSV string.
 *
 * @param range - Active selection range
 * @param getValue - Accessor function returning cell values
 * @returns Formatted TSV string
 */
export function serializeCellsToTSV(
  range: CellRange,
  getValue: (row: number, col: number) => CellValue,
): string {
  const { minRow, maxRow, minCol, maxCol } = normalizeRange(range);
  const rows: string[] = [];

  for (let r = minRow; r <= maxRow; r++) {
    const cells: string[] = [];
    for (let c = minCol; c <= maxCol; c++) {
      const val = getValue(r, c);
      cells.push(formatCellValueForClipboard(val));
    }
    rows.push(cells.join('\t'));
  }

  return rows.join('\n');
}

/**
 * Parses raw text from the clipboard into a 2D matrix of strings.
 *
 * @param text - Raw clipboard string
 * @returns 2D array of parsed cell tokens
 */
export function parseTSV(text: string): string[][] {
  if (!text) return [];
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');

  // Remove trailing blank line if present
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }

  return lines.map((line) => line.split('\t'));
}

/**
 * Writes text to the system clipboard via navigator.clipboard.
 *
 * @param text - String content to write
 * @returns Promise resolving to true if write was successful
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Applies a parsed TSV matrix starting at an anchor cell into the data store.
 *
 * @param matrix - 2D matrix of strings parsed from clipboard
 * @param anchor - Starting cell position (top-left)
 * @param setCell - Mutator callback writing to data model
 * @param rowCount - Grid row count limit
 * @param colCount - Grid column count limit
 * @returns Total count of cells successfully modified
 */
export function applyTSVMatrix(
  matrix: string[][],
  anchor: CellPosition,
  setCell: (row: number, col: number, value: string) => boolean | void,
  rowCount: number,
  colCount: number,
): number {
  if (matrix.length === 0 || rowCount <= 0 || colCount <= 0) {
    return 0;
  }

  let count = 0;
  for (let r = 0; r < matrix.length; r++) {
    const targetRow = anchor.row + r;
    if (targetRow >= rowCount) break;

    const rowTokens = matrix[r];
    for (let c = 0; c < rowTokens.length; c++) {
      const targetCol = anchor.col + c;
      if (targetCol >= colCount) break;

      const result = setCell(targetRow, targetCol, rowTokens[c]);
      if (result !== false) {
        count++;
      }
    }
  }

  return count;
}

/**
 * Reads text from system clipboard via navigator.clipboard.readText.
 *
 * @returns Promise resolving to clipboard text, or empty string on failure
 */
export async function readTextFromClipboard(): Promise<string> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) {
    return '';
  }
  try {
    return await navigator.clipboard.readText();
  } catch {
    return '';
  }
}

/**
 * Applies a TSV matrix and returns the diff record for undo/redo history.
 */
export function executePasteMatrix(
  anchor: CellPosition,
  matrix: string[][],
  rowCount: number,
  colCount: number,
  getCellValue: (row: number, col: number) => CellValue,
  setCellValue: (row: number, col: number, value: CellValue) => void,
): Array<{ row: number; col: number; oldValue: CellValue; newValue: CellValue }> {
  const changes: Array<{ row: number; col: number; oldValue: CellValue; newValue: CellValue }> = [];
  for (let r = 0; r < matrix.length; r++) {
    const targetRow = anchor.row + r;
    if (targetRow >= rowCount) break;
    for (let c = 0; c < matrix[r].length; c++) {
      const targetCol = anchor.col + c;
      if (targetCol >= colCount) break;
      const val = matrix[r][c];
      changes.push({
        row: targetRow,
        col: targetCol,
        oldValue: getCellValue(targetRow, targetCol),
        newValue: val,
      });
      setCellValue(targetRow, targetCol, val);
    }
  }
  return changes;
}
