/**
 * @file data-table.tsx
 * @description Enterprise custom data table supporting density metrics, saved views,
 * column reordering/resizing/pinning, bulk actions, expandable master-detail rows, and virtualization.
 */

import React, { useState, useRef, useMemo } from "react"
import { Table, TableHead, TableHeader, TableRow } from "../table/table"
import { DataTableBulkBar } from "./data-table-bulk-bar"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableToolbar } from "./data-table-toolbar"
import { DataTableHeaderCell } from "./data-table-header-cell"
import {
  DataTableViewsBar,
  applySavedViewToTable,
  type DataTableSavedViewItem,
  type DataTableViewStateSnapshot,
} from "./data-table-views-bar"
import { DataTableVirtualBody } from "./data-table-virtual-body"
import { useEditableGridData } from "./custom-table-helpers"
import { GridProvider, useGridContext } from "./grid-context"
import { getColumnSortPriority } from "./grid-sorting"
import { extractDistinctEntries } from "./grid-filters"
import { useCustomTable } from "./use-custom-table"
import { useTableDensityMetrics } from "./use-table-density-metrics"
import type {
  CustomColumnDef,
  CustomRow,
  SortingState,
  ColumnFiltersState,
} from "./custom-table-types"
import type { CellValue, CellValueChangedEvent, ColumnSortItem } from "./grid-types"
import { cn } from "../../utils/cn"

export interface DataTableProps<TData> {
  columns: CustomColumnDef<TData, any>[] | any[]
  data: TData[]
  tableName?: React.ReactNode
  tableId?: string
  globalFilter?: string
  setGlobalFilter?: (value: string) => void
  columnFilters?: ColumnFiltersState
  setColumnFilters?: React.Dispatch<React.SetStateAction<ColumnFiltersState>>
  sorting?: SortingState
  setSorting?: React.Dispatch<React.SetStateAction<SortingState>>
  tableClassName?: string
  dateRangeFilter?: {
    date?: { from?: Date; to?: Date }
    setDate?: (range?: { from?: Date; to?: Date }) => void
  }
  extraActions?: React.ReactNode
  bulkActions?: (selectedRows: TData[], clearSelection: () => void) => React.ReactNode
  renderSubComponent?: (row: CustomRow<TData>) => React.ReactNode
  savedViews?: DataTableSavedViewItem[]
  activeViewId?: string | null
  onSelectSavedView?: (view: DataTableSavedViewItem | null) => void
  onSaveCurrentView?: (payload: {
    name: string
    scope: "personal" | "organization"
    isDefault: boolean
    state: DataTableViewStateSnapshot
  }) => void
  onDeleteSavedView?: (viewId: string) => void
  canShareOrgViews?: boolean
  loading?: boolean
  emptyState?: React.ReactNode
  defaultPageSize?: number
  onImport?: () => void
  onExport?: (format: "csv" | "xlsx" | "pdf" | "print") => void
  hideDefaultExport?: boolean
  virtualized?: boolean
  rowHeight?: number
  onCellValueChanged?: (event: CellValueChangedEvent<TData>) => void
  onDataChange?: (newData: TData[]) => void
}

function DataTableInner<TData>({
  columns,
  data,
  tableName,
  globalFilter,
  setGlobalFilter,
  columnFilters,
  setColumnFilters,
  sorting,
  setSorting,
  tableClassName,
  dateRangeFilter,
  extraActions,
  bulkActions,
  renderSubComponent,
  savedViews = [],
  activeViewId,
  onSelectSavedView,
  onSaveCurrentView,
  onDeleteSavedView,
  canShareOrgViews,
  loading,
  emptyState,
  defaultPageSize,
  onImport,
  onExport,
  hideDefaultExport,
  rowHeight,
}: DataTableProps<TData>) {
  const tableContainerRef = useRef<HTMLDivElement>(null)
  const [isExpandedHeight, setIsExpandedHeight] = useState(false)
  const { handleKeyDown, columnWidths, columnPins, replaceColumnWidths, replaceColumnPins } = useGridContext()
  const density = useTableDensityMetrics()
  const effectiveRowHeight = rowHeight ?? density.rowHeightPx
  const effectivePageSize = defaultPageSize ?? density.defaultPageSize

  const table = useCustomTable({
    data,
    columns: columns as CustomColumnDef<TData, unknown>[],
    initialPageSize: effectivePageSize,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
  })

  const handleSelectView = (view: DataTableSavedViewItem | null) => {
    applySavedViewToTable({
      table,
      snap: view?.state ?? null,
      defaultPageSize: effectivePageSize,
      replaceColumnWidths,
      replaceColumnPins,
    })
    onSelectSavedView?.(view)
  }

  const handleSaveView = (meta: { name: string; scope: "personal" | "organization"; isDefault: boolean }) => {
    onSaveCurrentView?.({
      ...meta,
      state: {
        columnOrder: table.state.columnOrder,
        columnVisibility: table.state.columnVisibility,
        columnPinning: { ...table.state.columnPinning, ...columnPins },
        columnWidths,
        sorting: table.state.sorting,
        columnFilters: table.state.columnFilters,
        globalFilter: table.state.globalFilter,
        pageSize: table.state.pagination.pageSize,
      },
    })
  }

  const activeSortItems = useMemo<ColumnSortItem[]>(
    () => (table.state.sorting ?? []).map((item) => ({ id: item.id, desc: item.desc })),
    [table.state.sorting]
  )

  const distinctValuesMap = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const col of table.getAllColumns()) {
      if (col.getCanFilter()) {
        const entries = extractDistinctEntries(data, (row) => (row as Record<string, unknown>)[col.id] as CellValue)
        map.set(col.id, entries.map((e) => e.value))
      }
    }
    return map
  }, [data, table])

  const rows = table.getRowModel().rows
  const headerGroups = table.getHeaderGroups()
  const selectedRowsData = useMemo(
    () => table.getFilteredSelectedRowModel().rows.map((r) => r.original),
    [table]
  )

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-table-density={density.uiDensity}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs overflow-hidden focus:outline-none"
    >
      <DataTableToolbar
        table={table}
        tableName={tableName}
        globalFilter={globalFilter ?? table.state.globalFilter}
        setGlobalFilter={setGlobalFilter ?? table.setGlobalFilter}
        dateRangeFilter={dateRangeFilter}
        extraActions={extraActions}
        onImport={onImport}
        onExport={onExport}
        hideDefaultExport={hideDefaultExport}
        isExpandedHeight={isExpandedHeight}
        onToggleExpandHeight={() => setIsExpandedHeight((prev) => !prev)}
        isCompactToolbar={density.toolbarMode === "compact"}
      />

      {(savedViews.length > 0 || onSaveCurrentView) && (
        <DataTableViewsBar
          views={savedViews}
          activeViewId={activeViewId}
          onSelectView={handleSelectView}
          onSaveView={onSaveCurrentView ? handleSaveView : undefined}
          onDeleteView={onDeleteSavedView}
          canShareOrgViews={canShareOrgViews}
        />
      )}

      {bulkActions && (
        <DataTableBulkBar
          selectedRows={selectedRowsData}
          onClearSelection={table.clearRowSelection}
        >
          {bulkActions(selectedRowsData, table.clearRowSelection)}
        </DataTableBulkBar>
      )}

      <div
        ref={tableContainerRef}
        className={cn(
          "overflow-auto relative border-b border-slate-200 dark:border-slate-800",
          isExpandedHeight ? "max-h-[calc(100dvh-140px)]" : "max-h-[calc(100dvh-260px)] min-h-[280px]"
        )}
      >
        <Table className={cn("w-full border-collapse", tableClassName)}>
          <TableHeader className="sticky top-0 z-30 bg-slate-50 dark:bg-slate-900 shadow-[0_1px_0_0_#e2e8f0] dark:shadow-[0_1px_0_0_#1e293b]">
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-slate-200 dark:border-slate-800">
                {renderSubComponent && <TableHead className="w-8 px-1.5" />}
                {headerGroup.headers.map((header, colIndex) => (
                  <DataTableHeaderCell
                    key={header.id}
                    header={header}
                    colIndex={colIndex}
                    sortPriority={getColumnSortPriority(activeSortItems, header.column.id)}
                    distinctValues={distinctValuesMap.get(header.column.id) ?? []}
                  />
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <DataTableVirtualBody
            rows={rows}
            columnCount={headerGroups[0]?.headers.length ?? columns.length}
            parentRef={tableContainerRef}
            rowHeight={effectiveRowHeight}
            loading={loading}
            emptyState={emptyState}
            renderSubComponent={renderSubComponent}
          />
        </Table>
      </div>

      <DataTablePagination table={table} />
    </div>
  )
}

/** Enterprise Custom DataTable Component */
export function DataTable<TData>(props: DataTableProps<TData>) {
  const { data, columns, onCellValueChanged, onDataChange } = props
  const { localData, colCount, getColumnId, getCellValue, setCellValue } = useEditableGridData({
    data,
    columns,
    onCellValueChanged,
    onDataChange,
  })

  return (
    <GridProvider
      rowCount={localData.length}
      colCount={colCount}
      getColumnId={getColumnId}
      getCellValue={getCellValue}
      setCellValue={setCellValue}
    >
      <DataTableInner {...props} data={localData} />
    </GridProvider>
  )
}
