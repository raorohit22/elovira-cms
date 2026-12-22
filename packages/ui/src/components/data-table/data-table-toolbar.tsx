/**
 * @file data-table-toolbar.tsx
 * @description Standardized action toolbar rendered above the enterprise data table grid.
 *
 * Provides:
 * - Table name/title display.
 * - Collapsible animated global search input with automatic focus acquisition on toggle.
 * - Date range filter popover.
 * - Advanced multi-condition filter modal launcher.
 * - Column visibility toggle menu.
 * - Export (CSV download) and Import action buttons.
 *
 * Architecture Notes:
 * - Implements smooth CSS transition animation for search bar expansion without causing layout shifts.
 * - Integrates directly with custom table instance and CSV export utility (Rule 2).
 * - Zero external table library dependencies.
 */

import React, { useCallback } from "react"
import { Download, Search, Calendar as CalendarIcon, Upload, FileSpreadsheet, Printer, Maximize2, Minimize2 } from "lucide-react"
import { format } from "date-fns"

import { Button } from "../button/button"
import { Input } from "../input/input"
import { Calendar } from "../calendar/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../popover/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/dropdown-menu"
import { cn } from "../../utils/cn"
import { DataTableViewOptions } from "./data-table-view-options"
import { DataTableFilterModal } from "./data-table-filter-modal"
import { downloadCSV, type CSVColumn } from "./grid-export"
import type { CustomTableInstance } from "./custom-table-types"

export interface DataTableToolbarProps<TData = any> {
  table: CustomTableInstance<TData>
  tableName?: React.ReactNode
  globalFilter?: string
  setGlobalFilter?: (value: string) => void
  dateRangeFilter?: {
    date?: { from?: Date; to?: Date }
    setDate?: (range?: { from?: Date; to?: Date }) => void
  }
  extraActions?: React.ReactNode
  onImport?: () => void
  onExport?: (format: "csv" | "xlsx" | "pdf" | "print") => void
  hideDefaultExport?: boolean
  isExpandedHeight?: boolean
  onToggleExpandHeight?: () => void
  isCompactToolbar?: boolean
}

export function DataTableToolbar<TData = any>({
  table,
  tableName,
  globalFilter,
  setGlobalFilter,
  dateRangeFilter,
  extraActions,
  onImport,
  onExport,
  hideDefaultExport = false,
  isExpandedHeight = false,
  onToggleExpandHeight,
  isCompactToolbar = true,
}: DataTableToolbarProps<TData>) {
  const [isSearchExpanded, setIsSearchExpanded] = React.useState(false)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (isSearchExpanded) {
      searchInputRef.current?.focus()
    }
  }, [isSearchExpanded])

  const handleExportCSV = useCallback(() => {
    const columns: CSVColumn[] = table
      .getAllColumns()
      .filter((col) => col.getIsVisible())
      .map((col) => {
        const header = col.columnDef.header
        const label = typeof header === "string" ? header : col.id
        return {
          id: col.id,
          label,
          accessorKey: col.columnDef.accessorKey,
          accessorFn: col.accessorFn as CSVColumn["accessorFn"],
        }
      })

    const rows = table.getFilteredRowModel().rows.map((r) => r.original as Record<string, unknown>)
    downloadCSV(columns, rows)
  }, [table])

  return (
    <div
      data-slot="data-table-toolbar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-[var(--density-toolbar-px,0.75rem)]",
        isCompactToolbar ? "py-[var(--density-toolbar-py,0.5rem)]" : "py-3"
      )}
    >
      {/* Left side: Table Name */}
      <div className="flex flex-1 items-center gap-2 min-w-0">
        {tableName && (
          typeof tableName === "string" ? (
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-800 dark:text-slate-200 truncate">
              {tableName}
            </h2>
          ) : (
            tableName
          )
        )}
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-2">
        {/* Expandable Search */}
        <div className="flex items-center relative">
          <div
            className={cn(
              "relative flex items-center transition-all duration-300 ease-in-out overflow-hidden",
              isSearchExpanded ? "w-[150px] lg:w-[250px] opacity-100" : "w-0 opacity-0"
            )}
          >
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-3.5 h-3.5 text-slate-400" />
            </span>
            <Input
              ref={searchInputRef}
              placeholder="Search..."
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter?.(String(e.target.value))}
              className="h-8 w-full pl-8 pr-3 text-xs bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus-visible:ring-0 focus-visible:ring-primary shadow-none transition-colors"
              onBlur={() => {
                if (!globalFilter) setIsSearchExpanded(false)
              }}
            />
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(
              "absolute right-0 h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-opacity duration-200",
              isSearchExpanded ? "invisible opacity-0" : "visible opacity-100"
            )}
            onClick={() => setIsSearchExpanded(true)}
            data-title="Search"
          >
            <Search className="h-4 w-4 shrink-0" />
          </Button>
        </div>

        <div className="h-4 w-px bg-slate-200 dark:border-slate-800 mx-1" />

        {/* Date Range Calendar Filter Popover */}
        {dateRangeFilter && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn(
                  "h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 relative",
                  dateRangeFilter.date?.from && "text-primary dark:text-primary bg-primary/10"
                )}
                title={
                  dateRangeFilter.date?.from
                    ? `Date: ${format(dateRangeFilter.date.from, "dd MMM yy")}${dateRangeFilter.date.to ? ` - ${format(dateRangeFilter.date.to, "dd MMM yy")}` : ""}`
                    : "Filter by Date Range"
                }
              >
                <CalendarIcon className="h-4 w-4" />
                {dateRangeFilter.date?.from && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 z-[1100]" align="end">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Filter by Date Range
                </span>
                {dateRangeFilter.date?.from && (
                  <button
                    type="button"
                    onClick={() => dateRangeFilter.setDate?.(undefined)}
                    className="text-[11px] text-rose-500 hover:underline font-medium cursor-pointer"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
              <div className="p-1">
                <Calendar
                  mode="range"
                  defaultMonth={dateRangeFilter.date?.from || new Date()}
                  selected={dateRangeFilter.date as any}
                  onSelect={dateRangeFilter.setDate as any}
                  numberOfMonths={2}
                />
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* Advanced Filters Modal */}
        <DataTableFilterModal table={table} />

        {/* Column Visibility & Reorder Options */}
        <DataTableViewOptions table={table} />

        {onToggleExpandHeight && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleExpandHeight}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            title={isExpandedHeight ? "Restore table height" : "Expand table viewport"}
          >
            {isExpandedHeight ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        )}

        {extraActions}

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* Import / Export */}
        {onImport && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onImport}
            className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            title="Import"
          >
            <Upload className="h-4 w-4" />
          </Button>
        )}
        {!hideDefaultExport && (
          onExport ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  title="Export & Print"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => onExport("csv")}>
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-2" /> Export CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport("xlsx")}>
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-2" /> Export Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport("pdf")}>
                  <Download className="w-3.5 h-3.5 mr-2" /> Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport("print")}>
                  <Printer className="w-3.5 h-3.5 mr-2" /> Print Preview
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleExportCSV}
              className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              title="Export CSV"
            >
              <Download className="h-4 w-4" />
            </Button>
          )
        )}
      </div>
    </div>
  )
}
