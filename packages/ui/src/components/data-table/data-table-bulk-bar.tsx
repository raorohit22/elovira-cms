/**
 * @file data-table-bulk-bar.tsx
 * @description Contextual multi-row bulk action bar rendered above selected table rows.
 */

import React from "react"
import { X } from "lucide-react"
import { Button } from "../button/button"

export interface DataTableBulkBarProps<TData> {
  selectedRows: TData[]
  onClearSelection: () => void
  children?: React.ReactNode
}

export function DataTableBulkBar<TData>({
  selectedRows,
  onClearSelection,
  children,
}: DataTableBulkBarProps<TData>) {
  if (selectedRows.length === 0) return null

  return (
    <div
      data-slot="data-table-bulk-bar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/20 bg-primary/8 px-[var(--density-toolbar-px,0.75rem)] py-[var(--density-toolbar-py,0.5rem)]"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-primary">
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
          {selectedRows.length}
        </span>
        <span>
          {selectedRows.length} {selectedRows.length === 1 ? "record" : "records"} selected
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {children}
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onClearSelection}
          className="text-muted-foreground hover:text-foreground gap-1"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>
    </div>
  )
}
