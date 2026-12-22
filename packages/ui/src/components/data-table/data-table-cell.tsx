/**
 * @file data-table-cell.tsx
 * @description Interactive data grid cell component supporting selection, editing, and fill handle.
 *
 * Coordinates Excel-style range highlights, active cell focus rings, double-click inline
 * text editing, and drag-to-fill corner handle positioning while delegating custom column
 * renderers via standalone flexRender.
 *
 * Architecture Notes:
 * - Decouples editing and selection state from table container (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Zero external library dependencies.
 */

import React, { useRef, useEffect } from "react"
import { TableCell } from "../table/table"
import { Input } from "../input/input"
import { DataTableFillHandle } from "./data-table-fill-handle"
import { useGridContext } from "./grid-context"
import { isCellActive, isCellInRange, isFillHandleCorner } from "./grid-selection"
import { flexRender } from "./custom-flex-render"
import type { CustomCell } from "./custom-table-types"
import type { CellValue, GridColumnMeta } from "./grid-types"
import { cn } from "../../utils/cn"

export interface DataTableCellProps<TData> {
  cell: CustomCell<TData, unknown>
  rowIndex: number
  colIndex: number
  className?: string
}

export function DataTableCell<TData>({
  cell,
  rowIndex,
  colIndex,
  className,
}: DataTableCellProps<TData>) {
  const {
    activeCell,
    selectionRange,
    startSelection,
    extendSelection,
    isDraggingFill,
    updateFillDrag,
    editingSession,
    startEditing,
    updateEditValue,
    commitEdit,
    cancelEdit,
    columnWidths,
    columnPins,
  } = useGridContext()

  const column = cell.column
  const columnId = column.id
  const meta = column.columnDef.meta as GridColumnMeta | undefined
  const isEditable = meta?.editable !== false && column.id !== "actions" && column.id !== "select"

  const active = isCellActive(rowIndex, colIndex, activeCell)
  const selected = isCellInRange(rowIndex, colIndex, selectionRange)
  const hasFillHandle = isFillHandleCorner(rowIndex, colIndex, selectionRange, activeCell)

  const isEditing =
    editingSession !== null &&
    editingSession.row === rowIndex &&
    editingSession.col === colIndex

  const inputRef = useRef<HTMLInputElement>(null)

  const cellTextRef = useRef<HTMLDivElement>(null)
  const [overflowTitle, setOverflowTitle] = React.useState<string | undefined>(undefined)

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  const handleCellMouseEnter = () => {
    if (meta?.truncate === false || isEditing) return
    const el = cellTextRef.current
    if (!el) return
    if (el.scrollWidth > el.clientWidth + 1) {
      const txt = el.textContent?.trim()
      if (txt) setOverflowTitle(txt)
    } else if (overflowTitle !== undefined) {
      setOverflowTitle(undefined)
    }
  }

  const currentPin = columnPins[columnId] ?? meta?.pinned ?? false
  const customWidth = columnWidths[columnId] ?? meta?.defaultWidth

  const style: React.CSSProperties = {
    ...(customWidth ? { width: `${customWidth}px`, minWidth: `${customWidth}px`, maxWidth: `${customWidth}px` } : {}),
    ...(currentPin === "left" ? { position: "sticky", left: 0, zIndex: 15 } : {}),
    ...(currentPin === "right" ? { position: "sticky", right: 0, zIndex: 15 } : {}),
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    startSelection({ row: rowIndex, col: colIndex }, e.shiftKey)
  }

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.buttons === 1) {
      if (isDraggingFill) {
        updateFillDrag(rowIndex, colIndex)
      } else {
        extendSelection({ row: rowIndex, col: colIndex })
      }
    }
  }

  const handleDoubleClick = () => {
    if (!isEditable) return
    const rawVal = cell.getValue() as CellValue
    startEditing(rowIndex, colIndex, columnId, rawVal)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      commitEdit()
    } else if (e.key === "Escape") {
      e.preventDefault()
      cancelEdit()
    }
  }

  return (
    <TableCell
      style={style}
      onPointerDown={handlePointerDown}
      onPointerEnter={handlePointerEnter}
      onMouseEnter={handleCellMouseEnter}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "relative text-[length:var(--density-text-table,0.78125rem)] px-[var(--density-table-cell-px,10px)] py-[var(--density-table-cell-py,0.375rem)] transition-colors select-none",
        currentPin && "bg-white dark:bg-slate-900",
        selected && "bg-blue-50/70 dark:bg-blue-950/40",
        active && "ring-2 ring-blue-500 dark:ring-blue-400 ring-inset z-20",
        meta?.className,
        className
      )}
    >
      {isEditing ? (
        <Input
          ref={inputRef}
          value={String(editingSession.currentValue ?? "")}
          onChange={(e) => updateEditValue(e.target.value)}
          onKeyDown={handleInputKeyDown}
          onBlur={commitEdit}
          className="h-7 w-full text-xs px-1.5 py-0 bg-white dark:bg-slate-800 border-primary focus-visible:ring-1 focus-visible:ring-primary shadow-xs"
        />
      ) : (
        <div
          ref={cellTextRef}
          title={overflowTitle}
          className={meta?.truncate === false ? undefined : "truncate"}
        >
          {column.columnDef.cell !== undefined
            ? flexRender(column.columnDef.cell, cell.getContext())
            : (cell.renderValue() as React.ReactNode)}
        </div>
      )}

      {/* Excel-like corner drag-to-fill handle */}
      {hasFillHandle && !isEditing && <DataTableFillHandle />}
    </TableCell>
  )
}
