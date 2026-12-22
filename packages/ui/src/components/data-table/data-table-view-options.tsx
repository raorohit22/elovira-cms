/**
 * @file data-table-view-options.tsx
 * @description Enterprise column manager popover (search, show/hide, reorder, and reset).
 */

import { useMemo, useState } from "react"
import { ArrowDown, ArrowUp, RotateCcw, Settings2 } from "lucide-react"
import { Button } from "../button/button"
import { Checkbox } from "../checkbox/checkbox"
import { Input } from "../input/input"
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover"
import { getColumnDisplayLabel } from "./custom-table-core"
import type { CustomTableInstance } from "./custom-table-types"
import { useGridContext } from "./grid-context"

export interface DataTableViewOptionsProps<TData = any> {
  table: CustomTableInstance<TData>
}

export function DataTableViewOptions<TData = any>({
  table,
}: DataTableViewOptionsProps<TData>) {
  const [search, setSearch] = useState("")
  const { resetColumnWidths, replaceColumnPins } = useGridContext()

  const manageableColumns = useMemo(
    () => table.getAllColumns().filter((col) => col.getCanHide()),
    [table]
  )

  const filteredColumns = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return manageableColumns
    return manageableColumns.filter((col, idx) =>
      getColumnDisplayLabel(col.columnDef, idx).toLowerCase().includes(q)
    )
  }, [manageableColumns, search])

  const handleResetColumns = () => {
    table.resetColumnVisibility()
    table.resetColumnOrder()
    table.setColumnPinning({})
    resetColumnWidths()
    replaceColumnPins({})
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground"
          title="Manage Columns"
          data-title="Columns"
        >
          <Settings2 className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[270px] p-2 z-[1100]">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
          <span className="text-xs font-semibold text-foreground">Columns &amp; Order</span>
          <button
            type="button"
            onClick={handleResetColumns}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>

        <div className="py-2">
          <Input
            placeholder="Find column..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-7 text-xs"
          />
        </div>

        <div className="max-h-60 overflow-y-auto space-y-0.5 pr-0.5">
          {filteredColumns.map((column, idx) => {
            const label = getColumnDisplayLabel(column.columnDef, idx)
            return (
              <div
                key={column.id}
                className="flex items-center justify-between gap-1 rounded-sm px-1.5 py-1 hover:bg-muted/60"
              >
                <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer text-xs text-foreground">
                  <Checkbox
                    checked={column.getIsVisible()}
                    onCheckedChange={(v) => column.toggleVisibility(Boolean(v))}
                  />
                  <span className="truncate">{label}</span>
                </label>
                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${label} up`}
                    onClick={() => table.moveColumn(column.id, "up")}
                    className="p-0.5 text-muted-foreground hover:text-foreground rounded-xs"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${label} down`}
                    onClick={() => table.moveColumn(column.id, "down")}
                    className="p-0.5 text-muted-foreground hover:text-foreground rounded-xs"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
