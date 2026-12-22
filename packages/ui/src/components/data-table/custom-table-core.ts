/**
 * @file custom-table-core.ts
 * @description Core pure computational algorithms for the custom data table engine.
 *
 * Implements column schema resolution, nested field value extraction, multi-column sorting,
 * global search filtering, and pagination slicing without external libraries.
 *
 * Architecture Notes:
 * - Pure deterministic functions with no side effects (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Type-safe accessor resolution handling nested object paths.
 */

import type {
  CustomColumnDef,
  ColumnSortState,
  ColumnFilterState,
} from "./custom-table-types"
import { compareCellValues } from "./grid-sorting"
import type { CellValue } from "./grid-types"

/**
 * Resolves a unique column identifier from a column definition schema.
 */
export function getColumnId<TData>(col: CustomColumnDef<TData, unknown>, index: number): string {
  if (col.id) return col.id
  if (col.accessorKey) return col.accessorKey
  return `col_${index}`
}

/**
 * Reads a cell value from a domain record using an accessorFn or accessorKey.
 * Supports dot-notation paths (e.g. "doctor.profile.fullName").
 */
export function getRecordValue<TData>(
  record: TData,
  colDef: CustomColumnDef<TData, unknown>
): unknown {
  if (colDef.accessorFn) {
    return colDef.accessorFn(record)
  }
  if (!colDef.accessorKey) {
    return undefined
  }

  const key = colDef.accessorKey
  if (!key.includes(".")) {
    return (record as Record<string, unknown>)[key]
  }

  // Nested path traversal
  const parts = key.split(".")
  let current: unknown = record
  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current
}

/**
 * Filters rows using a global text search query across all searchable columns.
 */
export function applyGlobalFilter<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  query: string
): TData[] {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return data

  return data.filter((row) => {
    return columns.some((col) => {
      if (col.id === "select" || col.id === "actions") return false
      const val = getRecordValue(row, col)
      if (val === null || val === undefined) return false
      return String(val).toLowerCase().includes(trimmed)
    })
  })
}

/**
 * Resolves a human-readable column label from column metadata, string header, or formatted ID.
 */
export function getColumnDisplayLabel<TData>(col: CustomColumnDef<TData, unknown>, index: number): string {
  if (col.meta?.label) return col.meta.label
  if (typeof col.header === "string" && col.header.trim()) return col.header
  const id = getColumnId(col, index)
  return id
    .replace(/([A-Z])/g, " $1")
    .replace(/[_.-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

/**
 * Resolves ordered column definitions while keeping `select` first and `actions` last if unpinned in order.
 */
export function orderColumnDefs<TData>(
  columns: CustomColumnDef<TData, unknown>[],
  columnOrder: string[]
): CustomColumnDef<TData, unknown>[] {
  if (!columnOrder || columnOrder.length === 0) return columns
  const byId = new Map<string, CustomColumnDef<TData, unknown>>()
  const fallbackIds: string[] = []
  columns.forEach((c, idx) => {
    const id = getColumnId(c, idx)
    byId.set(id, c)
    fallbackIds.push(id)
  })
  const ordered: CustomColumnDef<TData, unknown>[] = []
  const seen = new Set<string>()
  for (const id of columnOrder) {
    const col = byId.get(id)
    if (col && !seen.has(id)) {
      ordered.push(col)
      seen.add(id)
    }
  }
  for (const id of fallbackIds) {
    if (!seen.has(id)) {
      const col = byId.get(id)
      if (col) ordered.push(col)
    }
  }
  return ordered
}

function matchesColumnOperator(cellVal: unknown, filter: ColumnFilterState): boolean {
  const op = filter.operator ?? "contains"
  const rawStr = cellVal === null || cellVal === undefined ? "" : String(cellVal)
  const lowerVal = rawStr.toLowerCase()
  const lowerTarget = filter.value === undefined || filter.value === null ? "" : String(filter.value).toLowerCase()

  switch (op) {
    case "is_empty":
      return rawStr.trim() === ""
    case "not_empty":
      return rawStr.trim() !== ""
    case "not_contains":
      return !lowerVal.includes(lowerTarget)
    case "equals":
      return typeof filter.value === "string" ? lowerVal === lowerTarget : cellVal === filter.value
    case "not_equals":
      return typeof filter.value === "string" ? lowerVal !== lowerTarget : cellVal !== filter.value
    case "starts_with":
      return lowerVal.startsWith(lowerTarget)
    case "ends_with":
      return lowerVal.endsWith(lowerTarget)
    case "any_of": {
      const list = Array.isArray(filter.value)
        ? filter.value.map((v) => String(v).trim().toLowerCase())
        : lowerTarget.split(",").map((v) => v.trim()).filter(Boolean)
      return list.length === 0 || list.includes(lowerVal)
    }
    case "contains":
    default:
      if (filter.value === undefined || filter.value === "") return true
      return typeof filter.value === "string" ? lowerVal.includes(lowerTarget) : cellVal === filter.value
  }
}

/**
 * Filters rows using column-specific filter state criteria and optional rule operators.
 */
export function applyColumnFilters<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  filters: ColumnFilterState[]
): TData[] {
  if (filters.length === 0) return data

  const colMap = new Map<string, CustomColumnDef<TData, unknown>>()
  columns.forEach((c, idx) => colMap.set(getColumnId(c, idx), c))

  return data.filter((row) => {
    return filters.every((filter) => {
      const colDef = colMap.get(filter.id)
      if (!colDef) return true
      const cellVal = getRecordValue(row, colDef)
      return matchesColumnOperator(cellVal, filter)
    })
  })
}

/**
 * Sorts rows using multi-column sort descriptors in hierarchical priority order.
 */
export function applySorting<TData>(
  data: TData[],
  columns: CustomColumnDef<TData, unknown>[],
  sorting: ColumnSortState[]
): TData[] {
  if (sorting.length === 0 || data.length <= 1) return data

  const colMap = new Map<string, CustomColumnDef<TData, unknown>>()
  columns.forEach((c, idx) => colMap.set(getColumnId(c, idx), c))

  return [...data].sort((rowA, rowB) => {
    for (const sortItem of sorting) {
      const colDef = colMap.get(sortItem.id)
      if (!colDef) continue
      const valA = getRecordValue(rowA, colDef) as CellValue
      const valB = getRecordValue(rowB, colDef) as CellValue
      const cmp = compareCellValues(valA, valB, sortItem.desc)
      if (cmp !== 0) return cmp
    }
    return 0
  })
}

/**
 * Slices a dataset according to active 0-based pagination index and page size.
 */
export function applyPagination<T>(
  data: T[],
  pageIndex: number,
  pageSize: number
): T[] {
  if (pageSize <= 0) return data
  const start = pageIndex * pageSize
  return data.slice(start, start + pageSize)
}
