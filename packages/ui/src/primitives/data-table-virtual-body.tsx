/**
 * @file data-table-virtual-body.tsx
 * @description High-performance windowed virtual table body powered by custom virtual scroller.
 *
 * Renders only visible rows in the viewport buffer plus an overscan margin,
 * supporting tens of thousands of records at locked 60 FPS scrolling speeds.
 *
 * Architecture Notes:
 * - Employs pure custom virtualizer with no external dependencies (Rule 25).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - 100% standalone and decoupled from third-party table packages.
 */

import React from "react"
import { TableBody, TableCell, TableRow } from "@/components/ui/table"
import { DataTableRow } from "./data-table-row"
import { useCustomVirtualizer } from "./use-custom-virtualizer"
import type { CustomRow } from "./custom-table-types"

export interface DataTableVirtualBodyProps<TData> {
  rows: CustomRow<TData>[]
  columnCount: number
  parentRef: React.RefObject<HTMLDivElement | null>
  rowHeight?: number
  overscan?: number
}

export function DataTableVirtualBody<TData>({
  rows,
  columnCount,
  parentRef,
  rowHeight = 44,
  overscan = 8,
}: DataTableVirtualBodyProps<TData>) {
  const rowVirtualizer = useCustomVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()
  const totalSize = rowVirtualizer.getTotalSize()

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell
            colSpan={columnCount}
            className="h-32 text-center text-slate-500 text-xs"
          >
            No results found.
          </TableCell>
        </TableRow>
      </TableBody>
    )
  }

  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0
  const paddingBottom =
    virtualItems.length > 0
      ? totalSize - virtualItems[virtualItems.length - 1].end
      : 0

  return (
    <TableBody>
      {paddingTop > 0 && (
        <TableRow>
          <TableCell
            colSpan={columnCount}
            style={{ height: `${paddingTop}px` }}
            className="p-0 border-0"
          />
        </TableRow>
      )}

      {virtualItems.map((virtualRow) => {
        const row = rows[virtualRow.index]
        return (
          <DataTableRow
            key={row.id}
            row={row}
            rowIndex={virtualRow.index}
          />
        )
      })}

      {paddingBottom > 0 && (
        <TableRow>
          <TableCell
            colSpan={columnCount}
            style={{ height: `${paddingBottom}px` }}
            className="p-0 border-0"
          />
        </TableRow>
      )}
    </TableBody>
  )
}
