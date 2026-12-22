/**
 * @file grid-types.ts
 * @description Standalone type definitions for the enterprise custom data grid engine.
 *
 * Implements models for cell coordinates, selection ranges, drag-to-fill operations,
 * inline cell editing, multi-column sorting, type-aware filtering, and clipboard operations.
 *
 * Architecture Notes:
 * - Standalone TypeScript interfaces with zero external library dependencies (Rule 19).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Full type safety and strict parameterization.
 */

/** Zero-based 2D coordinate inside the data table grid */
export interface CellPosition {
  /** 0-based row index in current view model */
  row: number
  /** 0-based column index among visible columns */
  col: number
}

/** 2D rectangular cell selection boundary */
export interface CellRange {
  startRow: number
  startCol: number
  endRow: number
  endCol: number
}

/** Normalized rectangular boundary where min <= max */
export interface NormalizedRange {
  minRow: number
  maxRow: number
  minCol: number
  maxCol: number
}

/** Primitive cell data representation */
export type CellValue = string | number | boolean | Date | null | undefined

/** Supported sort directions for multi-column sorting */
export type GridSortDirection = "asc" | "desc" | false

/** Individual column sort descriptor in multi-sort hierarchy */
export interface ColumnSortItem {
  id: string
  desc: boolean
}

/** Text filter comparison operators */
export type TextFilterOperator =
  | "contains"
  | "notContains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "blank"
  | "notBlank"

/** Numeric filter comparison operators */
export type NumberFilterOperator =
  | "="
  | "!="
  | ">"
  | "<"
  | ">="
  | "<="
  | "between"
  | "blank"
  | "notBlank"

/** Date filter comparison operators */
export type DateFilterOperator =
  | "="
  | "!="
  | "before"
  | "after"
  | "between"
  | "blank"
  | "notBlank"

/** Universal column filter rule structure */
export interface ColumnFilterRule {
  columnId: string
  filterType: "text" | "number" | "date"
  operator: string
  value?: string | number | Date
  valueTo?: string | number | Date
  selectedValues?: Set<string>
}

/** State descriptor for an active inline cell editing session */
export interface EditSession {
  row: number
  col: number
  columnId: string
  initialValue: CellValue
  currentValue: CellValue
}

/** Drag-to-fill operation state */
export interface FillHandleState {
  sourceRange: CellRange
  targetRow: number
  targetCol: number
  direction: "down" | "up" | "right" | "left"
}

/** Event payload emitted when a cell edit is committed */
export interface CellValueChangedEvent<TData = unknown> {
  rowIndex: number
  columnIndex: number
  columnId: string
  oldValue: CellValue
  newValue: CellValue
  rowData: TData
}

/** Pin position for column freezing */
export type ColumnPinPosition = "left" | "right" | false

/** Metadata extensions attached to column definitions */
export interface GridColumnMeta {
  className?: string
  label?: string
  truncate?: boolean
  editable?: boolean
  filterType?: "text" | "number" | "date"
  minWidth?: number
  maxWidth?: number
  defaultWidth?: number
  pinned?: ColumnPinPosition
}

/** Public GridContext contract controlling selection, editing, fill, pinning, and widths */
export interface GridContextValue {
  activeCell: CellPosition | null
  selectionRange: CellRange | null
  startSelection: (pos: CellPosition, shift?: boolean) => void
  extendSelection: (pos: CellPosition) => void
  clearSelection: () => void
  selectAll: () => void
  fillState: FillHandleState | null
  isDraggingFill: boolean
  startFillDrag: (sourceRange: CellRange) => void
  updateFillDrag: (targetRow: number, targetCol: number) => void
  commitFillDrag: () => void
  cancelFillDrag: () => void
  editingSession: EditSession | null
  startEditing: (row: number, col: number, columnId: string, value: CellValue) => void
  updateEditValue: (value: CellValue) => void
  commitEdit: () => void
  cancelEdit: () => void
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
  clearSelectionValues: () => void
  pasteClipboard: () => Promise<void>
  columnWidths: Record<string, number>
  setColumnWidth: (colId: string, width: number) => void
  replaceColumnWidths: (widths: Record<string, number>) => void
  resetColumnWidths: () => void
  columnPins: Record<string, ColumnPinPosition>
  setColumnPin: (colId: string, pin: ColumnPinPosition) => void
  replaceColumnPins: (pins: Record<string, ColumnPinPosition>) => void
  filterRules: Record<string, ColumnFilterRule>
  setFilterRule: (colId: string, rule: ColumnFilterRule | null) => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  copySelection: () => Promise<void>
}
