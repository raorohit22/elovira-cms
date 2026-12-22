/**
 * @file custom-table-helpers.ts
 * @description Factory builders keeping `use-custom-table.ts` focused and under line limits.
 */

import { useCallback, useEffect, useMemo, useState } from "react"
import type {
  CustomColumn,
  CustomColumnDef,
  CustomHeaderGroup,
  CustomRow,
  CustomTableInstance,
  SortingState,
  ColumnFiltersState,
} from "./custom-table-types"
import type { CellValue, CellValueChangedEvent } from "./grid-types"
import { getColumnId, getRecordValue } from "./custom-table-core"
import { toggleColumnSort } from "./grid-sorting"

export function createColumnControllers<TData>(params: {
  orderedColumns: CustomColumnDef<TData, unknown>[]
  sorting: SortingState
  columnVisibility: Record<string, boolean>
  columnFilters: ColumnFiltersState
  columnPinning: Record<string, "left" | "right" | false>
  setSorting: (updater: any) => void
  setColumnVisibility: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  setColumnFilters: (updater: any) => void
  setColumnPinning: React.Dispatch<React.SetStateAction<Record<string, "left" | "right" | false>>>
}): CustomColumn<TData, unknown>[] {
  const {
    orderedColumns,
    sorting,
    columnVisibility,
    columnFilters,
    columnPinning,
    setSorting,
    setColumnVisibility,
    setColumnFilters,
    setColumnPinning,
  } = params

  return orderedColumns.map((colDef, colIndex) => {
    const id = getColumnId(colDef, colIndex)
    return {
      id,
      columnDef: colDef,
      accessorFn: colDef.accessorFn,
      getCanSort: () => colDef.enableSorting !== false && id !== "select" && id !== "actions",
      getIsSorted: () => {
        const item = sorting.find((s) => s.id === id)
        if (!item) return false
        return item.desc ? "desc" : "asc"
      },
      toggleSorting: (desc, multi = false) => {
        setSorting((prev: SortingState) => {
          if (desc !== undefined) {
            const filtered = prev.filter((s) => s.id !== id)
            return [...filtered, { id, desc }]
          }
          return toggleColumnSort(prev, id, multi)
        })
      },
      getCanHide: () => colDef.enableHiding !== false && id !== "select" && id !== "actions",
      getIsVisible: () => columnVisibility[id] !== false,
      toggleVisibility: (visible) => {
        setColumnVisibility((prev) => ({
          ...prev,
          [id]: visible !== undefined ? visible : !(prev[id] !== false),
        }))
      },
      getCanFilter: () => colDef.enableFiltering !== false && id !== "select" && id !== "actions",
      getFilterValue: () => columnFilters.find((f) => f.id === id)?.value,
      setFilterValue: (val) => {
        setColumnFilters((prev: ColumnFiltersState) => {
          const filtered = prev.filter((f) => f.id !== id)
          if (val === undefined || val === null || val === "") return filtered
          return [...filtered, { id, value: val }]
        })
      },
      getIsPinned: () => columnPinning[id] ?? false,
      pin: (pos) => setColumnPinning((prev) => ({ ...prev, [id]: pos })),
    }
  })
}

export function createRowInstance<TData>(params: {
  record: TData
  index: number
  columnControllers: CustomColumn<TData, unknown>[]
  rowSelection: Record<string, boolean>
  expanded: Record<string, boolean>
  getTable: () => CustomTableInstance<TData>
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  setExpanded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
}): CustomRow<TData> {
  const {
    record,
    index,
    columnControllers,
    rowSelection,
    expanded,
    getTable,
    setRowSelection,
    setExpanded,
  } = params
  const rowId = String(index)
  const isSelected = Boolean(rowSelection[rowId])
  const isExpanded = Boolean(expanded[rowId])

  const rowInstance: CustomRow<TData> = {
    id: rowId,
    index,
    original: record,
    getIsSelected: () => isSelected,
    toggleSelected: (val) => {
      setRowSelection((prev) => ({ ...prev, [rowId]: val !== undefined ? val : !isSelected }))
    },
    getIsExpanded: () => isExpanded,
    toggleExpanded: (val) => {
      setExpanded((prev) => ({ ...prev, [rowId]: val !== undefined ? val : !isExpanded }))
    },
    getVisibleCells: () => {
      return columnControllers
        .filter((c) => c.getIsVisible())
        .map((col) => {
          const cellId = `${rowId}_${col.id}`
          const valueGetter = () => getRecordValue(record, col.columnDef)
          const cell: any = {
            id: cellId,
            column: col,
            row: rowInstance,
            get table() {
              return getTable()
            },
            getValue: valueGetter,
            renderValue: valueGetter,
            getContext: () => ({
              cell,
              column: col,
              row: rowInstance,
              table: getTable(),
              getValue: valueGetter,
              renderValue: valueGetter,
            }),
          }
          return cell
        })
    },
  }
  return rowInstance
}

export function createHeaderGroups<TData>(
  columnControllers: CustomColumn<TData, unknown>[],
  getTable: () => CustomTableInstance<TData>
): CustomHeaderGroup<TData>[] {
  const visibleColumns = columnControllers.filter((c) => c.getIsVisible())
  const headers = visibleColumns.map((col) => {
    const header: any = {
      id: col.id,
      column: col,
      isPlaceholder: false,
      getContext: () => ({ header, column: col, table: getTable() }),
    }
    return header
  })
  return [{ id: "header_group_0", headers }]
}

/** Coordinates local inline-edit grid data synchronization with parent callbacks. */
export function useEditableGridData<TData>(params: {
  data: TData[]
  columns: any[]
  onCellValueChanged?: (event: CellValueChangedEvent<TData>) => void
  onDataChange?: (newData: TData[]) => void
}) {
  const { data, columns, onCellValueChanged, onDataChange } = params
  const [localData, setLocalData] = useState<TData[]>(data)

  useEffect(() => {
    setLocalData(data)
  }, [data])

  const visibleColumnIds = useMemo(
    () => columns.map((col, idx) => col.id ?? col.accessorKey ?? `col_${idx}`),
    [columns]
  )

  const getColumnIdFn = useCallback(
    (colIndex: number) => visibleColumnIds[colIndex] ?? `col_${colIndex}`,
    [visibleColumnIds]
  )

  const getCellValue = useCallback(
    (row: number, col: number): CellValue => {
      const record = localData[row] as Record<string, unknown> | undefined
      return (record?.[getColumnIdFn(col)] ?? null) as CellValue
    },
    [localData, getColumnIdFn]
  )

  const setCellValue = useCallback(
    (row: number, col: number, value: CellValue) => {
      setLocalData((prev) => {
        if (!prev[row]) return prev
        const updated = [...prev]
        const colId = getColumnIdFn(col)
        const oldRecord = updated[row] as Record<string, unknown>
        const newRecord = { ...oldRecord, [colId]: value } as TData
        updated[row] = newRecord
        onCellValueChanged?.({
          rowIndex: row,
          columnIndex: col,
          columnId: colId,
          oldValue: oldRecord[colId] as CellValue,
          newValue: value,
          rowData: newRecord,
        })
        onDataChange?.(updated)
        return updated
      })
    },
    [getColumnIdFn, onCellValueChanged, onDataChange]
  )

  return { localData, colCount: visibleColumnIds.length, getColumnId: getColumnIdFn, getCellValue, setCellValue }
}
