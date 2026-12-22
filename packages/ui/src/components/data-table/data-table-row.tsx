/**
 * @file data-table-row.tsx
 * @description Interactive table row renderer supporting density row sizing and expandable detail sub-components.
 */

import React from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { TableCell, TableRow } from "../table/table"
import { DataTableCell } from "./data-table-cell"
import type { CustomRow } from "./custom-table-types"
import { cn } from "../../utils/cn"

export interface DataTableRowProps<TData> {
  row: CustomRow<TData>
  rowIndex: number
  className?: string
  renderSubComponent?: (row: CustomRow<TData>) => React.ReactNode
}

export function DataTableRow<TData>({
  row,
  rowIndex,
  className,
  renderSubComponent,
}: DataTableRowProps<TData>) {
  const isSelected = row.getIsSelected()
  const isExpanded = row.getIsExpanded()
  const visibleCells = row.getVisibleCells()

  return (
    <>
      <TableRow
        data-state={isSelected ? "selected" : undefined}
        aria-expanded={renderSubComponent ? isExpanded : undefined}
        className={cn(
          "border-slate-200 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group h-[var(--density-table-row-h,38px)]",
          isSelected && "bg-slate-50 dark:bg-slate-800/60",
          className
        )}
      >
        {renderSubComponent && (
          <TableCell className="w-8 px-1.5 text-center">
            <button
              type="button"
              aria-label={isExpanded ? "Collapse row details" : "Expand row details"}
              onClick={(e) => {
                e.stopPropagation()
                row.toggleExpanded()
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-xs text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          </TableCell>
        )}
        {visibleCells.map((cell, colIndex) => (
          <DataTableCell
            key={cell.id}
            cell={cell}
            rowIndex={rowIndex}
            colIndex={colIndex}
          />
        ))}
      </TableRow>

      {renderSubComponent && isExpanded && (
        <TableRow className="bg-muted/25 hover:bg-muted/25 border-slate-200 dark:border-slate-800">
          <TableCell
            colSpan={visibleCells.length + 1}
            className="p-[var(--density-card-p,0.875rem)] whitespace-normal"
          >
            {renderSubComponent(row)}
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
