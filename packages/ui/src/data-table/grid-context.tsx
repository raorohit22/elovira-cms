/**
 * @file grid-context.tsx
 * @description Centralized React Context coordinating cell selection, editing, fill, and resizing.
 *
 * Exposes unified state and actions across the grid tree, decoupling presentation
 * cells and headers from low-level coordinate mathematics and event listeners.
 *
 * Architecture Notes:
 * - Single source of truth for interactive spreadsheet state (Rule 13).
 * - Strictly under 300 lines (Rule 22).
 * - Comprehensive documentation and typed interfaces (Rule 19, Rule 33).
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type {
  CellPosition,
  CellRange,
  CellValue,
  ColumnFilterRule,
  ColumnPinPosition,
  EditSession,
  FillHandleState,
} from './grid-types';
import { clampCellPosition, createRangeFromAnchor, executeClearRange } from './grid-selection';
import { calculateFilledCells } from './grid-fill';
import { createEditSession, coerceEditValue } from './grid-editing';
import {
  copyTextToClipboard,
  serializeCellsToTSV,
  readTextFromClipboard,
  parseTSV,
  executePasteMatrix,
} from './grid-clipboard';
import { handleGridKeyboardEvent } from './grid-keyboard';
import { GridHistoryManager, type CellChange } from './grid-history';

export interface GridContextValue {
  activeCell: CellPosition | null;
  selectionRange: CellRange | null;
  startSelection: (pos: CellPosition, shift?: boolean) => void;
  extendSelection: (pos: CellPosition) => void;
  clearSelection: () => void;
  selectAll: () => void;
  fillState: FillHandleState | null;
  isDraggingFill: boolean;
  startFillDrag: (sourceRange: CellRange) => void;
  updateFillDrag: (targetRow: number, targetCol: number) => void;
  commitFillDrag: () => void;
  cancelFillDrag: () => void;
  editingSession: EditSession | null;
  startEditing: (row: number, col: number, columnId: string, value: CellValue) => void;
  updateEditValue: (value: CellValue) => void;
  commitEdit: () => void;
  cancelEdit: () => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  clearSelectionValues: () => void;
  pasteClipboard: () => Promise<void>;
  columnWidths: Record<string, number>;
  setColumnWidth: (colId: string, width: number) => void;
  columnPins: Record<string, ColumnPinPosition>;
  setColumnPin: (colId: string, pin: ColumnPinPosition) => void;
  filterRules: Record<string, ColumnFilterRule>;
  setFilterRule: (colId: string, rule: ColumnFilterRule | null) => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  copySelection: () => Promise<void>;
}

const GridContext = createContext<GridContextValue | null>(null);

export interface GridProviderProps {
  children: React.ReactNode;
  rowCount: number;
  colCount: number;
  getColumnId: (colIndex: number) => string;
  getCellValue: (row: number, col: number) => CellValue;
  setCellValue: (row: number, col: number, value: CellValue) => void;
  onCommitEdit?: (row: number, col: number, columnId: string, value: CellValue) => void;
}

export function GridProvider({
  children,
  rowCount,
  colCount,
  getColumnId,
  getCellValue,
  setCellValue,
  onCommitEdit,
}: GridProviderProps) {
  const [activeCell, setActiveCell] = useState<CellPosition | null>(null);
  const [selectionRange, setSelectionRange] = useState<CellRange | null>(null);
  const [anchor, setAnchor] = useState<CellPosition | null>(null);
  const [fillState, setFillState] = useState<FillHandleState | null>(null);
  const [editingSession, setEditingSession] = useState<EditSession | null>(null);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [columnPins, setColumnPins] = useState<Record<string, ColumnPinPosition>>({});
  const [filterRules, setFilterRules] = useState<Record<string, ColumnFilterRule>>({});
  const history = useMemo(() => new GridHistoryManager(), []);
  const [, setHistoryTick] = useState(0);

  const undo = useCallback(() => {
    history.undo((changes) => {
      changes.forEach((c) => setCellValue(c.row, c.col, c.oldValue));
      setHistoryTick((t) => t + 1);
    });
  }, [history, setCellValue]);

  const redo = useCallback(() => {
    history.redo((changes) => {
      changes.forEach((c) => setCellValue(c.row, c.col, c.newValue));
      setHistoryTick((t) => t + 1);
    });
  }, [history, setCellValue]);

  const startSelection = useCallback(
    (pos: CellPosition, shift = false) => {
      const clamped = clampCellPosition(pos, rowCount, colCount);
      if (shift && anchor) {
        setSelectionRange(createRangeFromAnchor(anchor, clamped));
        setActiveCell(clamped);
      } else {
        setActiveCell(clamped);
        setAnchor(clamped);
        setSelectionRange(null);
      }
    },
    [rowCount, colCount, anchor],
  );

  const extendSelection = useCallback(
    (pos: CellPosition) => {
      if (!anchor) return;
      const clamped = clampCellPosition(pos, rowCount, colCount);
      setSelectionRange(createRangeFromAnchor(anchor, clamped));
      setActiveCell(clamped);
    },
    [anchor, rowCount, colCount],
  );

  const clearSelection = useCallback(() => {
    setActiveCell(null);
    setSelectionRange(null);
    setAnchor(null);
  }, []);

  const selectAll = useCallback(() => {
    if (rowCount <= 0 || colCount <= 0) return;
    setActiveCell({ row: 0, col: 0 });
    setAnchor({ row: 0, col: 0 });
    setSelectionRange({ startRow: 0, startCol: 0, endRow: rowCount - 1, endCol: colCount - 1 });
  }, [rowCount, colCount]);

  const startFillDrag = useCallback((sourceRange: CellRange) => {
    setFillState({
      sourceRange,
      targetRow: sourceRange.endRow,
      targetCol: sourceRange.endCol,
      direction: 'down',
    });
  }, []);

  const updateFillDrag = useCallback((targetRow: number, targetCol: number) => {
    setFillState((prev) => (prev ? { ...prev, targetRow, targetCol } : null));
  }, []);

  const cancelFillDrag = useCallback(() => setFillState(null), []);
  const cancelEdit = useCallback(() => setEditingSession(null), []);

  const commitFillDrag = useCallback(() => {
    if (!fillState) return;
    const filled = calculateFilledCells(
      fillState.sourceRange,
      fillState.targetRow,
      fillState.targetCol,
      getCellValue,
    );
    const changes: CellChange[] = [];
    for (const cell of filled) {
      changes.push({
        row: cell.row,
        col: cell.col,
        oldValue: getCellValue(cell.row, cell.col),
        newValue: cell.value,
      });
      setCellValue(cell.row, cell.col, cell.value);
    }
    history.record({ description: 'Fill Drag', changes });
    setHistoryTick((t) => t + 1);
    setFillState(null);
  }, [fillState, getCellValue, setCellValue, history]);

  const startEditing = useCallback(
    (row: number, col: number, columnId: string, value: CellValue) => {
      setEditingSession(createEditSession(row, col, columnId, value));
    },
    [],
  );

  const updateEditValue = useCallback((value: CellValue) => {
    setEditingSession((prev) => (prev ? { ...prev, currentValue: value } : null));
  }, []);

  const commitEdit = useCallback(() => {
    if (!editingSession) return;
    const coerced = coerceEditValue(editingSession.currentValue);
    const prev = getCellValue(editingSession.row, editingSession.col);
    setCellValue(editingSession.row, editingSession.col, coerced);
    onCommitEdit?.(editingSession.row, editingSession.col, editingSession.columnId, coerced);
    history.record({
      description: 'Edit Cell',
      changes: [
        { row: editingSession.row, col: editingSession.col, oldValue: prev, newValue: coerced },
      ],
    });
    setHistoryTick((t) => t + 1);
    setEditingSession(null);
  }, [editingSession, getCellValue, setCellValue, onCommitEdit, history]);

  const clearSelectionValues = useCallback(() => {
    const range =
      selectionRange ??
      (activeCell
        ? {
            startRow: activeCell.row,
            startCol: activeCell.col,
            endRow: activeCell.row,
            endCol: activeCell.col,
          }
        : null);
    if (!range) return;
    const changes = executeClearRange(range, getCellValue, setCellValue);
    history.record({ description: 'Clear Selection', changes });
    setHistoryTick((t) => t + 1);
  }, [selectionRange, activeCell, getCellValue, setCellValue, history]);

  const pasteClipboard = useCallback(async () => {
    const anchor =
      activeCell ??
      (selectionRange ? { row: selectionRange.startRow, col: selectionRange.startCol } : null);
    if (!anchor) return;
    const text = await readTextFromClipboard();
    if (!text) return;
    const matrix = parseTSV(text);
    if (matrix.length === 0) return;
    const changes = executePasteMatrix(
      anchor,
      matrix,
      rowCount,
      colCount,
      getCellValue,
      setCellValue,
    );
    history.record({ description: 'Paste TSV', changes });
    setHistoryTick((t) => t + 1);
  }, [activeCell, selectionRange, rowCount, colCount, getCellValue, setCellValue, history]);

  const setColumnWidth = useCallback((colId: string, width: number) => {
    setColumnWidths((prev) => ({ ...prev, [colId]: width }));
  }, []);

  const setColumnPin = useCallback((colId: string, pin: ColumnPinPosition) => {
    setColumnPins((prev) => ({ ...prev, [colId]: pin }));
  }, []);

  const setFilterRule = useCallback((colId: string, rule: ColumnFilterRule | null) => {
    setFilterRules((prev) => {
      const copy = { ...prev };
      if (!rule) delete copy[colId];
      else copy[colId] = rule;
      return copy;
    });
  }, []);

  const copySelection = useCallback(async () => {
    const range =
      selectionRange ??
      (activeCell
        ? {
            startRow: activeCell.row,
            startCol: activeCell.col,
            endRow: activeCell.row,
            endCol: activeCell.col,
          }
        : null);
    if (!range) return;
    const tsv = serializeCellsToTSV(range, getCellValue);
    await copyTextToClipboard(tsv);
  }, [selectionRange, activeCell, getCellValue]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      handleGridKeyboardEvent(e, {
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
      });
    },
    [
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
    ],
  );

  const value = useMemo<GridContextValue>(
    () => ({
      activeCell,
      selectionRange,
      startSelection,
      extendSelection,
      clearSelection,
      selectAll,
      fillState,
      isDraggingFill: fillState !== null,
      startFillDrag,
      updateFillDrag,
      commitFillDrag,
      cancelFillDrag,
      editingSession,
      startEditing,
      updateEditValue,
      commitEdit,
      cancelEdit,
      canUndo: history.canUndo(),
      canRedo: history.canRedo(),
      undo,
      redo,
      clearSelectionValues,
      pasteClipboard,
      columnWidths,
      setColumnWidth,
      columnPins,
      setColumnPin,
      filterRules,
      setFilterRule,
      handleKeyDown,
      copySelection,
    }),
    [
      activeCell,
      selectionRange,
      startSelection,
      extendSelection,
      clearSelection,
      selectAll,
      fillState,
      startFillDrag,
      updateFillDrag,
      commitFillDrag,
      cancelFillDrag,
      editingSession,
      startEditing,
      updateEditValue,
      commitEdit,
      cancelEdit,
      history,
      undo,
      redo,
      clearSelectionValues,
      pasteClipboard,
      columnWidths,
      setColumnWidth,
      columnPins,
      setColumnPin,
      filterRules,
      setFilterRule,
      handleKeyDown,
      copySelection,
    ],
  );

  return <GridContext.Provider value={value}>{children}</GridContext.Provider>;
}

export function useGridContext(): GridContextValue {
  const ctx = useContext(GridContext);
  if (!ctx) throw new Error('useGridContext must be used within a GridProvider');
  return ctx;
}
