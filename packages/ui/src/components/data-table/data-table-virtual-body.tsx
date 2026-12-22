/**
 * @file data-table-virtual-body.tsx
 * @description Windowed virtual table body supporting loading skeletons, empty states, and expandable sub-rows.
 */

import React from "react"
import { EmptyState } from "../empty-state/empty-state"
import { Skeleton } from "../skeleton/skeleton"
import { TableBody, TableCell, TableRow } from "../table/table"
import { DataTableRow } from "./data-table-row"
import { useCustomVirtualizer } from "./use-custom-virtualizer"
import type { CustomRow } from "./custom-table-types"

export interface DataTableVirtualBodyProps<TData> {
  rows: CustomRow<TData>[]
  columnCount: number
  parentRef: React.RefObject<HTMLDivElement | null>
  rowHeight?: number
  overscan?: number
  loading?: boolean
  emptyState?: React.ReactNode
  renderSubComponent?: (row: CustomRow<TData>) => React.ReactNode
}

export function DataTableVirtualBody<TData>({
  rows,
  columnCount,
  parentRef,
  rowHeight = 38,
  overscan = 8,
  loading = false,
  emptyState,
  renderSubComponent,
}: DataTableVirtualBodyProps<TData>) {
  const effectiveColSpan = columnCount + (renderSubComponent ? 1 : 0)
  const hasAnyExpanded = Boolean(renderSubComponent && rows.some((r) => r.getIsExpanded()))

  const rowVirtualizer = useCustomVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan,
  })

  if (loading) {
    return (
      <TableBody>
        {Array.from({ length: 6 }).map((_, rIdx) => (
          <TableRow key={`skeleton_${rIdx}`} className="h-[var(--density-table-row-h,38px)]">
            <TableCell colSpan={effectiveColSpan} className="px-[var(--density-table-cell-px,10px)] py-1.5">
              <Skeleton className="h-4 w-full opacity-60" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    )
  }

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={effectiveColSpan} className="p-0">
            {emptyState ?? <EmptyState title="No matching records" description="Try clearing active filters or expanding your search criteria." className="py-8" />}
          </TableCell>
        </TableRow>
      </TableBody>
    )
  }

  if (hasAnyExpanded) {
    return (
      <TableBody>
        {rows.map((row, idx) => (
          <DataTableRow
            key={row.id}
            row={row}
            rowIndex={idx}
            renderSubComponent={renderSubComponent}
          />
        ))}
      </TableBody>
    )
  }

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0
  const paddingBottom =
    virtualItems.length > 0 ? totalSize - virtualItems[virtualItems.length - 1].end : 0

  return (
    <TableBody>
      {paddingTop > 0 && (
        <TableRow>
          <TableCell colSpan={effectiveColSpan} style={{ height: `${paddingTop}px` }} className="p-0 border-0" />
        </TableRow>
      )}

      {virtualItems.map((virtualRow) => {
        const row = rows[virtualRow.index]
        return (
          <DataTableRow
            key={row.id}
            row={row}
            rowIndex={virtualRow.index}
            renderSubComponent={renderSubComponent}
          />
        )
      })}

      {paddingBottom > 0 && (
        <TableRow>
          <TableCell colSpan={effectiveColSpan} style={{ height: `${paddingBottom}px` }} className="p-0 border-0" />
        </TableRow>
      )}
    </TableBody>
  )
}
