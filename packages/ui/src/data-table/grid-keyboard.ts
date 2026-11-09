/**
 * @file grid-keyboard.ts
 * @description Keyboard navigation and shortcut delegation engine.
 *
 * Coordinates arrow navigation, range expansion (Shift+Arrow), horizontal cell tab-jumping,
 * edit mode triggers (Enter, F2), edit cancellations (Escape), and clipboard actions (Ctrl+C, Ctrl+A).
 *
 * Architecture Notes:
 * - Pure event dispatcher decoupled from React state internals (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Fully accessible keyboard controls compliant with WAI-ARIA grid design pattern (Rule 27).
 */

import React from 'react';
import type { CellPosition, CellValue, EditSession } from './grid-types';
import { stepCellPosition } from './grid-selection';

export interface GridKeyboardHandlers {
  editingSession: EditSession | null;
  activeCell: CellPosition | null;
  rowCount: number;
  colCount: number;
  commitEdit: () => void;
  cancelEdit: () => void;
  selectAll: () => void;
  copySelection: () => Promise<void>;
  pasteClipboard?: () => Promise<void>;
  undo?: () => void;
  redo?: () => void;
  clearSelectionValues?: () => void;
  startSelection: (pos: CellPosition, shift?: boolean) => void;
  extendSelection: (pos: CellPosition) => void;
  clearSelection: () => void;
  getColumnId: (colIndex: number) => string;
  getCellValue: (row: number, col: number) => CellValue;
  startEditing: (row: number, col: number, columnId: string, value: CellValue) => void;
}

/**
 * Handles all keyboard shortcuts and navigation for the data table grid.
 */
export function handleGridKeyboardEvent(
  e: React.KeyboardEvent,
  handlers: GridKeyboardHandlers,
): void {
  const {
    editingSession,
    activeCell,
    rowCount,
    colCount,
    commitEdit,
    cancelEdit,
    selectAll,
    copySelection,
    pasteClipboard,
    undo,
    redo,
    clearSelectionValues,
    startSelection,
    extendSelection,
    clearSelection,
    getColumnId,
    getCellValue,
    startEditing,
  } = handlers;

  // Keyboard behavior while actively editing
  if (editingSession) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit();
      if (activeCell) {
        startSelection(stepCellPosition(activeCell, 'down', rowCount, colCount));
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      commitEdit();
      if (activeCell) {
        const dir = e.shiftKey ? 'left' : 'right';
        startSelection(stepCellPosition(activeCell, dir, rowCount, colCount));
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
    return;
  }

  // Global grid shortcuts
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      selectAll();
      return;
    }
    if (e.key === 'c' || e.key === 'C') {
      e.preventDefault();
      void copySelection();
      return;
    }
    if (e.key === 'v' || e.key === 'V') {
      e.preventDefault();
      void pasteClipboard?.();
      return;
    }
    if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      if (e.shiftKey) redo?.();
      else undo?.();
      return;
    }
    if (e.key === 'y' || e.key === 'Y') {
      e.preventDefault();
      redo?.();
      return;
    }
  }

  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    clearSelectionValues?.();
    return;
  }

  if (!activeCell) return;

  // Navigation arrows
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    const dir = e.key.replace('Arrow', '').toLowerCase() as 'up' | 'down' | 'left' | 'right';

    if (e.shiftKey) {
      const next = stepCellPosition(activeCell, dir, rowCount, colCount);
      extendSelection(next);
    } else {
      startSelection(stepCellPosition(activeCell, dir, rowCount, colCount));
    }
  } else if (e.key === 'Tab') {
    e.preventDefault();
    const dir = e.shiftKey ? 'left' : 'right';
    startSelection(stepCellPosition(activeCell, dir, rowCount, colCount));
  } else if (e.key === 'Enter' || e.key === 'F2') {
    e.preventDefault();
    const colId = getColumnId(activeCell.col);
    const val = getCellValue(activeCell.row, activeCell.col);
    startEditing(activeCell.row, activeCell.col, colId, val);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    clearSelection();
  }
}
