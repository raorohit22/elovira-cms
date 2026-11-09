/**
 * @file grid-selection.ts
 * @description Pure selection calculation and geometry engine for the custom data grid.
 *
 * Implements range normalization, boundary checks, directional navigation steps,
 * and selection clamping logic adapted from Excel and gp-grid selection paradigms.
 *
 * Architecture Notes:
 * - Pure, deterministic helper functions with zero side-effects (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Fully typed coordinate arithmetic with bounds protection.
 */

import type { CellPosition, CellRange, NormalizedRange, CellValue } from './grid-types';

/**
 * Normalizes an arbitrary start/end cell range into sorted minimum and maximum coordinates.
 *
 * @param range - Active selection range with start and end points
 * @returns Normalized range where min coordinates are <= max coordinates
 */
export function normalizeRange(range: CellRange): NormalizedRange {
  return {
    minRow: Math.min(range.startRow, range.endRow),
    maxRow: Math.max(range.startRow, range.endRow),
    minCol: Math.min(range.startCol, range.endCol),
    maxCol: Math.max(range.startCol, range.endCol),
  };
}

/**
 * Checks whether a given cell coordinate falls inside a selection range.
 *
 * @param row - Target row index
 * @param col - Target column index
 * @param range - Selection range or null
 * @returns True if the cell is strictly bounded by the range
 */
export function isCellInRange(row: number, col: number, range: CellRange | null): boolean {
  if (!range) return false;
  const { minRow, maxRow, minCol, maxCol } = normalizeRange(range);
  return row >= minRow && row <= maxRow && col >= minCol && col <= maxCol;
}

/**
 * Checks whether a cell coordinate is the currently active/focused cell.
 *
 * @param row - Target row index
 * @param col - Target column index
 * @param activeCell - Currently focused active cell coordinate or null
 * @returns True if cell matches activeCell exactly
 */
export function isCellActive(row: number, col: number, activeCell: CellPosition | null): boolean {
  if (!activeCell) return false;
  return activeCell.row === row && activeCell.col === col;
}

/**
 * Checks whether a cell coordinate lies on the bottom-right corner of a selection range.
 * This coordinate serves as the anchor point for the Excel-like fill handle.
 *
 * @param row - Target row index
 * @param col - Target column index
 * @param range - Selection range
 * @param activeCell - Fallback active cell if no range exists
 * @returns True if this cell should host the fill handle
 */
export function isFillHandleCorner(
  row: number,
  col: number,
  range: CellRange | null,
  activeCell: CellPosition | null,
): boolean {
  if (range) {
    const { maxRow, maxCol } = normalizeRange(range);
    return row === maxRow && col === maxCol;
  }
  if (activeCell) {
    return row === activeCell.row && col === activeCell.col;
  }
  return false;
}

/**
 * Clamps a cell position strictly within the valid dimensions of the table grid.
 *
 * @param pos - Desired cell coordinate
 * @param rowCount - Total number of available rows
 * @param colCount - Total number of available columns
 * @returns Clamped coordinate within [0, count - 1]
 */
export function clampCellPosition(
  pos: CellPosition,
  rowCount: number,
  colCount: number,
): CellPosition {
  if (rowCount <= 0 || colCount <= 0) {
    return { row: 0, col: 0 };
  }
  return {
    row: Math.max(0, Math.min(pos.row, rowCount - 1)),
    col: Math.max(0, Math.min(pos.col, colCount - 1)),
  };
}

/**
 * Expands an existing anchor to a new target cell to create or update a range selection.
 *
 * @param anchor - The originating cell coordinate where selection started
 * @param target - The newly hovered or clicked target cell
 * @returns New selection range spanning from anchor to target
 */
export function createRangeFromAnchor(anchor: CellPosition, target: CellPosition): CellRange {
  return {
    startRow: anchor.row,
    startCol: anchor.col,
    endRow: target.row,
    endCol: target.col,
  };
}

/**
 * Calculates a new cell position stepped in a cardinal direction.
 *
 * @param current - Starting cell coordinate
 * @param direction - Direction to step ('up' | 'down' | 'left' | 'right')
 * @param rowCount - Total available rows
 * @param colCount - Total available columns
 * @param step - Number of cells to jump (defaults to 1)
 * @returns Clamped resulting cell position
 */
export function stepCellPosition(
  current: CellPosition,
  direction: 'up' | 'down' | 'left' | 'right',
  rowCount: number,
  colCount: number,
  step = 1,
): CellPosition {
  let targetRow = current.row;
  let targetCol = current.col;

  switch (direction) {
    case 'up':
      targetRow = Math.max(0, current.row - step);
      break;
    case 'down':
      targetRow = Math.min(rowCount - 1, current.row + step);
      break;
    case 'left':
      targetCol = Math.max(0, current.col - step);
      break;
    case 'right':
      targetCol = Math.min(colCount - 1, current.col + step);
      break;
  }

  return { row: targetRow, col: targetCol };
}

/**
 * Clears cell values within a rectangular range and returns the mutation history diff.
 */
export function executeClearRange(
  range: CellRange,
  getCellValue: (row: number, col: number) => CellValue,
  setCellValue: (row: number, col: number, value: CellValue) => void,
): Array<{ row: number; col: number; oldValue: CellValue; newValue: CellValue }> {
  const { minRow, maxRow, minCol, maxCol } = normalizeRange(range);
  const changes: Array<{ row: number; col: number; oldValue: CellValue; newValue: CellValue }> = [];
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      changes.push({ row: r, col: c, oldValue: getCellValue(r, c), newValue: '' });
      setCellValue(r, c, '');
    }
  }
  return changes;
}
