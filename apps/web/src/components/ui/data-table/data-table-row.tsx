/**
 * @file data-table-row.tsx
 * @description Standardized interactive table row renderer.
 *
 * Maps custom table row visible cells to interactive DataTableCell components,
 * providing row-level selection state styling and zebra/hover accents.
 *
 * Architecture Notes:
 * - Clean presentation row container (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - 100% standalone and decoupled from third-party table packages.
 */

import { TableRow } from "@/components/ui/table"
import { DataTableCell } from "./data-table-cell"
import type { CustomRow } from "./custom-table-types"
import { cn } from "@/lib/utils"

export interface DataTableRowProps<TData> {
  row: CustomRow<TData>
  rowIndex: number
  className?: string
}

export function DataTableRow<TData>({
  row,
  rowIndex,
  className,
}: DataTableRowProps<TData>) {
  const isSelected = row.getIsSelected()

  return (
    <TableRow
      data-state={isSelected ? "selected" : undefined}
      className={cn(
        "border-slate-200 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group",
        isSelected && "bg-slate-50 dark:bg-slate-800/60",
        className
      )}
    >
      {row.getVisibleCells().map((cell, colIndex) => (
        <DataTableCell
          key={cell.id}
          cell={cell}
          rowIndex={rowIndex}
          colIndex={colIndex}
        />
      ))}
    </TableRow>
  )
}
