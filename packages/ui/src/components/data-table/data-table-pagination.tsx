/**
 * @file data-table-pagination.tsx
 * @description Compact density-responsive enterprise pagination bar with standard `[10, 25, 50, 100]` page sizes.
 */

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "../button/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select/select"
import type { CustomTableInstance } from "./custom-table-types"

export interface DataTablePaginationProps<TData = any> {
  table: CustomTableInstance<TData>
}

const STANDARD_PAGE_SIZES = [10, 25, 50, 100]

export function DataTablePagination<TData = any>({
  table,
}: DataTablePaginationProps<TData>) {
  const selectedCount = table.getFilteredSelectedRowModel().rows.length
  const totalCount = table.getFilteredRowModel().rows.length
  const currentSize = table.state.pagination.pageSize
  const sizeOptions = STANDARD_PAGE_SIZES.includes(currentSize)
    ? STANDARD_PAGE_SIZES
    : [...STANDARD_PAGE_SIZES, currentSize].sort((a, b) => a - b)

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-[var(--density-toolbar-px,0.75rem)] py-[var(--density-toolbar-py,0.5rem)] text-[length:var(--density-text-label,0.75rem)] text-muted-foreground">
      <div className="flex-1 min-w-[140px]">
        {selectedCount > 0
          ? `${selectedCount} of ${totalCount} selected`
          : `${totalCount} ${totalCount === 1 ? "record" : "records"}`}
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <div className="flex items-center gap-1.5">
          <span className="font-medium">Rows</span>
          <Select
            value={`${currentSize}`}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger size="sm" className="w-[68px] bg-transparent">
              <SelectValue placeholder={currentSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {sizeOptions.map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-[84px] text-center font-medium">
          Page {table.state.pagination.pageIndex + 1} / {table.getPageCount()}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden lg:inline-flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="hidden lg:inline-flex"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
