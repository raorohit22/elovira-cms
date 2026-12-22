/**
 * @file custom-table-types.ts
 * @description Standalone type contracts for the 100% custom data table engine.
 *
 * Implements complete headless table primitives (columns, rows, cells, headers, table instance)
 * without any external library dependencies (@tanstack/react-table or @tanstack/react-virtual).
 *
 * Architecture Notes:
 * - Pure standalone TypeScript interfaces parameterized by domain model TData (Rule 19).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - 100% drop-in compatible with existing application column definitions and views.
 */

import React from "react"
import type { GridColumnMeta } from "./grid-types"

/** Sorting item descriptor */
export interface ColumnSortState {
  id: string
  desc: boolean
}
export type SortingState = ColumnSortState[]

/** Column filter descriptor */
export interface ColumnFilterState {
  id: string
  value: unknown
  operator?:
    | "contains"
    | "not_contains"
    | "equals"
    | "not_equals"
    | "starts_with"
    | "ends_with"
    | "is_empty"
    | "not_empty"
    | "any_of"
}
export type ColumnFiltersState = ColumnFilterState[]

/** Pagination descriptor */
export interface PaginationState {
  pageIndex: number
  pageSize: number
}

/** Complete custom table reactive state */
export interface CustomTableState {
  sorting: SortingState
  columnFilters: ColumnFiltersState
  globalFilter: string
  pagination: PaginationState
  rowSelection: Record<string, boolean>
  columnVisibility: Record<string, boolean>
  columnPinning: Record<string, "left" | "right" | false>
  columnOrder: string[]
  expanded: Record<string, boolean>
}

/** Context provided to custom cell renderers */
export interface CellContext<TData, TValue = unknown> {
  cell: CustomCell<TData, TValue>
  column: CustomColumn<TData, TValue>
  row: CustomRow<TData>
  table: CustomTableInstance<TData>
  getValue: () => TValue
  renderValue: () => TValue
}

/** Context provided to custom header renderers */
export interface HeaderContext<TData, TValue = unknown> {
  header: CustomHeader<TData, TValue>
  column: CustomColumn<TData, TValue>
  table: CustomTableInstance<TData>
}

/** Custom column definition schema */
export interface CustomColumnDef<TData, TValue = unknown> {
  id?: string
  accessorKey?: string
  accessorFn?: (row: TData) => TValue
  header?: React.ReactNode | ((context: HeaderContext<TData, TValue>) => React.ReactNode)
  cell?: React.ReactNode | ((context: CellContext<TData, TValue>) => React.ReactNode)
  enableSorting?: boolean
  enableHiding?: boolean
  enableFiltering?: boolean
  meta?: GridColumnMeta
}

/** Header representation in a header group */
export interface CustomHeader<TData, TValue = unknown> {
  id: string
  column: CustomColumn<TData, TValue>
  isPlaceholder: boolean
  getContext: () => HeaderContext<TData, TValue>
}

/** Header group representing a row of table headers */
export interface CustomHeaderGroup<TData> {
  id: string
  headers: CustomHeader<TData, unknown>[]
}

/** Interactive column controller */
export interface CustomColumn<TData, TValue = unknown> {
  id: string
  columnDef: CustomColumnDef<TData, TValue>
  accessorFn?: (row: TData) => TValue
  getCanSort: () => boolean
  getIsSorted: () => "asc" | "desc" | false
  toggleSorting: (desc?: boolean, multi?: boolean) => void
  getCanHide: () => boolean
  getIsVisible: () => boolean
  toggleVisibility: (visible?: boolean) => void
  getCanFilter: () => boolean
  getFilterValue: () => unknown
  setFilterValue: (value: unknown) => void
  getIsPinned: () => "left" | "right" | false
  pin: (position: "left" | "right" | false) => void
}

/** Interactive cell instance */
export interface CustomCell<TData, TValue = unknown> {
  id: string
  column: CustomColumn<TData, TValue>
  row: CustomRow<TData>
  table?: CustomTableInstance<TData>
  getValue: () => TValue
  renderValue: () => TValue
  getContext: () => CellContext<TData, TValue>
}

/** Interactive row instance */
export interface CustomRow<TData> {
  id: string
  index: number
  original: TData
  getIsSelected: () => boolean
  toggleSelected: (selected?: boolean) => void
  getIsExpanded: () => boolean
  toggleExpanded: (expanded?: boolean) => void
  getVisibleCells: () => CustomCell<TData, unknown>[]
}

/** Table instance controlling entire grid lifecycle */
export interface CustomTableInstance<TData> {
  state: CustomTableState
  getState: () => CustomTableState
  getHeaderGroups: () => CustomHeaderGroup<TData>[]
  getAllColumns: () => CustomColumn<TData, unknown>[]
  getColumn: (columnId: string) => CustomColumn<TData, unknown> | undefined
  getRowModel: () => { rows: CustomRow<TData>[] }
  getFilteredRowModel: () => { rows: CustomRow<TData>[] }
  getFilteredSelectedRowModel: () => { rows: CustomRow<TData>[] }
  getIsAllPageRowsSelected: () => boolean
  getIsSomePageRowsSelected: () => boolean
  toggleAllPageRowsSelected: (selected?: boolean) => void
  clearRowSelection: () => void
  setColumnOrder: (order: string[]) => void
  moveColumn: (columnId: string, direction: "up" | "down") => void
  resetColumnOrder: () => void
  setColumnVisibility: (visibility: Record<string, boolean>) => void
  resetColumnVisibility: () => void
  setColumnPinning: (pinning: Record<string, "left" | "right" | false>) => void
  setSorting?: (sorting: SortingState) => void
  setColumnFilters?: (filters: ColumnFiltersState) => void
  setGlobalFilter?: (query: string) => void
  resetColumnFilters: () => void
  toggleRowExpanded: (rowId: string, expanded?: boolean) => void
  collapseAllRows: () => void
  setPageSize: (size: number) => void
  setPageIndex: (index: number) => void
  getPageCount: () => number
  previousPage: () => void
  nextPage: () => void
  getCanPreviousPage: () => boolean
  getCanNextPage: () => boolean
}

// Type aliases for drop-in compatibility with existing view imports
export type ColumnDef<TData, TValue = unknown> = CustomColumnDef<TData, TValue>
export type Column<TData = any, TValue = any> = CustomColumn<TData, TValue>
export type Row<TData = any> = CustomRow<TData>
export type Cell<TData = any, TValue = any> = CustomCell<TData, TValue>
export type Header<TData = any, TValue = any> = CustomHeader<TData, TValue>
export type Table<TData = any> = CustomTableInstance<TData>
export type GridTable<TData = any> = CustomTableInstance<TData>
export type TableFeatures = Record<string, unknown>
export type RowData = Record<string, unknown>

/** Drop-in stock features object for column helper instantiation */
export const stockFeatures = {}
export type StockFeatures = typeof stockFeatures

/** Fluent column helper factory interface */
export interface ColumnHelper<TData> {
  accessor: {
    <TAccessorKey extends keyof TData>(
      accessorKey: TAccessorKey,
      column?: Partial<CustomColumnDef<TData, TData[TAccessorKey]>> & { id?: string; meta?: Record<string, unknown> }
    ): CustomColumnDef<TData, TData[TAccessorKey]>
    <TValue = any>(
      accessorFn: (row: TData) => TValue,
      column?: Partial<CustomColumnDef<TData, TValue>> & { id?: string; meta?: Record<string, unknown> }
    ): CustomColumnDef<TData, TValue>
    <TValue = any>(
      accessor: string,
      column?: Partial<CustomColumnDef<TData, TValue>> & { id?: string; meta?: Record<string, unknown> }
    ): CustomColumnDef<TData, TValue>
  }
  display: (
    column: Partial<CustomColumnDef<TData, any>> & { id: string; meta?: Record<string, unknown> }
  ) => CustomColumnDef<TData, any>
  group: (
    column: Partial<CustomColumnDef<TData, any>> & { id?: string; columns?: CustomColumnDef<TData, any>[] }
  ) => CustomColumnDef<TData, any>
}

/** Factory creating a fluent column helper bound to model TData */
export function createColumnHelper<T1 = any, T2 = void>(): ColumnHelper<
  [T2] extends [void] ? T1 : T2
> {
  return {
    accessor: (accessor: any, column: any = {}) => {
      const isString = typeof accessor === "string"
      const isFunc = typeof accessor === "function"
      return {
        id: column.id ?? (isString ? accessor : undefined) ?? "col",
        accessorKey: isString ? accessor : undefined,
        accessorFn: isFunc ? accessor : undefined,
        header: column.header,
        cell: column.cell,
        enableSorting: column.enableSorting ?? true,
        enableHiding: column.enableHiding ?? true,
        enablePinning: column.enablePinning ?? true,
        meta: column.meta,
        size: column.size,
        minSize: column.minSize,
        maxSize: column.maxSize,
        ...column,
      } as any
    },
    display: (column: any) => ({
      id: column.id ?? "display_col",
      enableSorting: false,
      enableHiding: column?.enableHiding ?? true,
      meta: column?.meta,
      ...column,
    } as any),
    group: (column: any) => ({
      id: column.id ?? "group_col",
      columns: column?.columns,
      meta: column?.meta,
      ...column,
    } as any),
  }
}
