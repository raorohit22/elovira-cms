/**
 * @file use-custom-table.ts
 * @description Central React hook providing a 100% custom headless data table instance.
 */

import { useState, useMemo, useCallback, useEffect, useRef } from "react"
import type {
  CustomColumnDef,
  CustomTableInstance,
  CustomTableState,
  CustomColumn,
  CustomRow,
  SortingState,
  ColumnFiltersState,
} from "./custom-table-types"
import {
  getColumnId,
  orderColumnDefs,
  applyGlobalFilter,
  applyColumnFilters,
  applySorting,
  applyPagination,
} from "./custom-table-core"
import {
  createColumnControllers,
  createHeaderGroups,
  createRowInstance,
} from "./custom-table-helpers"

export interface UseCustomTableOptions<TData> {
  data: TData[]
  columns: CustomColumnDef<TData, unknown>[]
  initialPageSize?: number
  state?: Partial<CustomTableState>
  onSortingChange?: (updater: any) => void
  onColumnFiltersChange?: (updater: any) => void
  onGlobalFilterChange?: (updater: any) => void
}

export function useCustomTable<TData>(
  options: UseCustomTableOptions<TData>
): CustomTableInstance<TData> {
  const {
    data,
    columns,
    initialPageSize = 10,
    state: controlledState,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
  } = options

  const [internalSorting, setInternalSorting] = useState<SortingState>([])
  const [internalColumnFilters, setInternalColumnFilters] = useState<ColumnFiltersState>([])
  const [internalGlobalFilter, setInternalGlobalFilter] = useState("")
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: initialPageSize })
  const hasExplicitPageSizeRef = useRef(false)
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({})
  const [columnPinning, setColumnPinning] = useState<Record<string, "left" | "right" | false>>({})
  const [columnOrder, setColumnOrder] = useState<string[]>([])
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!hasExplicitPageSizeRef.current) {
      setPagination((prev) => ({ ...prev, pageSize: initialPageSize, pageIndex: 0 }))
    }
  }, [initialPageSize])

  const orderedColumns = useMemo(
    () => orderColumnDefs(columns, columnOrder),
    [columns, columnOrder]
  )

  const sorting = controlledState?.sorting ?? internalSorting
  const columnFilters = controlledState?.columnFilters ?? internalColumnFilters
  const globalFilter = controlledState?.globalFilter ?? internalGlobalFilter

  const setSorting = useCallback(
    (updater: any) => {
      const next = typeof updater === "function" ? updater(sorting) : updater
      if (onSortingChange) onSortingChange(next)
      else setInternalSorting(next)
    },
    [sorting, onSortingChange]
  )

  const setColumnFilters = useCallback(
    (updater: any) => {
      const next = typeof updater === "function" ? updater(columnFilters) : updater
      if (onColumnFiltersChange) onColumnFiltersChange(next)
      else setInternalColumnFilters(next)
    },
    [columnFilters, onColumnFiltersChange]
  )

  const setGlobalFilter = useCallback(
    (updater: any) => {
      const next = typeof updater === "function" ? updater(globalFilter) : updater
      if (onGlobalFilterChange) onGlobalFilterChange(next)
      else setInternalGlobalFilter(next)
    },
    [globalFilter, onGlobalFilterChange]
  )

  const filteredData = useMemo(() => {
    const globallyFiltered = applyGlobalFilter(data, columns, globalFilter)
    return applyColumnFilters(globallyFiltered, columns, columnFilters)
  }, [data, columns, globalFilter, columnFilters])

  const sortedData = useMemo(
    () => applySorting(filteredData, columns, sorting),
    [filteredData, columns, sorting]
  )

  const paginatedData = useMemo(
    () => applyPagination(sortedData, pagination.pageIndex, pagination.pageSize),
    [sortedData, pagination.pageIndex, pagination.pageSize]
  )

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pagination.pageSize))

  const columnControllers = useMemo(
    () =>
      createColumnControllers({
        orderedColumns,
        sorting,
        columnVisibility,
        columnFilters,
        columnPinning,
        setSorting,
        setColumnVisibility,
        setColumnFilters,
        setColumnPinning,
      }),
    [orderedColumns, sorting, columnVisibility, columnFilters, columnPinning, setSorting, setColumnFilters]
  )

  const columnMap = useMemo(() => {
    const map = new Map<string, CustomColumn<TData, unknown>>()
    columnControllers.forEach((c) => map.set(c.id, c))
    return map
  }, [columnControllers])

  const tableState = useMemo<CustomTableState>(
    () => ({
      sorting,
      columnFilters,
      globalFilter,
      pagination,
      rowSelection,
      columnVisibility,
      columnPinning,
      columnOrder,
      expanded,
    }),
    [sorting, columnFilters, globalFilter, pagination, rowSelection, columnVisibility, columnPinning, columnOrder, expanded]
  )

  const tableAccessor = useMemo<{ instance?: CustomTableInstance<TData> }>(() => ({}), [])
  const getTableInstance = useCallback(
    () => tableAccessor.instance as CustomTableInstance<TData>,
    [tableAccessor]
  )

  const createRow = useCallback(
    (record: TData, index: number): CustomRow<TData> =>
      createRowInstance({
        record,
        index,
        columnControllers,
        rowSelection,
        expanded,
        getTable: getTableInstance,
        setRowSelection,
        setExpanded,
      }),
    [columnControllers, rowSelection, expanded, getTableInstance]
  )

  const rows = useMemo(
    () => paginatedData.map((r, i) => createRow(r, pagination.pageIndex * pagination.pageSize + i)),
    [paginatedData, createRow, pagination.pageIndex, pagination.pageSize]
  )

  const allFilteredRows = useMemo(
    () => sortedData.map((r, i) => createRow(r, i)),
    [sortedData, createRow]
  )

  const selectedRows = useMemo(() => allFilteredRows.filter((r) => r.getIsSelected()), [allFilteredRows])

  const moveColumn = useCallback(
    (columnId: string, direction: "up" | "down") => {
      const ids = orderedColumns.map((c, idx) => getColumnId(c, idx))
      const idx = ids.indexOf(columnId)
      if (idx === -1) return
      const targetIdx = direction === "up" ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= ids.length) return
      const next = [...ids]
      ;[next[idx], next[targetIdx]] = [next[targetIdx], next[idx]]
      setColumnOrder(next)
    },
    [orderedColumns]
  )

  const headerGroups = useMemo(
    () => createHeaderGroups(columnControllers, getTableInstance),
    [columnControllers, getTableInstance]
  )

  const table: CustomTableInstance<TData> = useMemo(
    () => {
      const instance: CustomTableInstance<TData> = {
        state: tableState,
        getState: () => tableState,
        getHeaderGroups: () => headerGroups,
        getAllColumns: () => columnControllers,
        getColumn: (id) => columnMap.get(id),
        getRowModel: () => ({ rows }),
        getFilteredRowModel: () => ({ rows: allFilteredRows }),
        getFilteredSelectedRowModel: () => ({ rows: selectedRows }),
        getIsAllPageRowsSelected: () => rows.length > 0 && rows.every((r) => r.getIsSelected()),
        getIsSomePageRowsSelected: () =>
          rows.some((r) => r.getIsSelected()) && !rows.every((r) => r.getIsSelected()),
        toggleAllPageRowsSelected: (val) => {
          setRowSelection((prev) => {
            const next = { ...prev }
            const target = val !== undefined ? val : !rows.every((r) => r.getIsSelected())
            rows.forEach((r) => {
              next[r.id] = target
            })
            return next
          })
        },
        clearRowSelection: () => setRowSelection({}),
        setColumnOrder,
        moveColumn,
        resetColumnOrder: () => setColumnOrder([]),
        setColumnVisibility,
        resetColumnVisibility: () => setColumnVisibility({}),
        setColumnPinning,
        setSorting,
        setColumnFilters,
        resetColumnFilters: () => setColumnFilters([]),
        setGlobalFilter,
        toggleRowExpanded: (rowId, val) =>
          setExpanded((prev) => ({ ...prev, [rowId]: val !== undefined ? val : !prev[rowId] })),
        collapseAllRows: () => setExpanded({}),
        setPageSize: (size) => {
          hasExplicitPageSizeRef.current = true
          setPagination((prev) => ({ ...prev, pageSize: size, pageIndex: 0 }))
        },
        setPageIndex: (index) =>
          setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, Math.min(index, pageCount - 1)) })),
        getPageCount: () => pageCount,
        previousPage: () => setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, prev.pageIndex - 1) })),
        nextPage: () =>
          setPagination((prev) => ({ ...prev, pageIndex: Math.min(pageCount - 1, prev.pageIndex + 1) })),
        getCanPreviousPage: () => pagination.pageIndex > 0,
        getCanNextPage: () => pagination.pageIndex < pageCount - 1,
      }
      tableAccessor.instance = instance
      return instance
    },
    [
      tableState, headerGroups, columnControllers, columnMap, rows, allFilteredRows,
      selectedRows, pageCount, pagination.pageIndex, setSorting, setColumnFilters,
      setGlobalFilter, moveColumn, tableAccessor,
    ]
  )

  return table
}
